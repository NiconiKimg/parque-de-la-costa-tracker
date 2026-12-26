import type { TripState } from '../types';
import { LocalTripRepository } from './localTripRepository';
import type { TripRepository, TripStateListener } from './tripRepository';
import {
  createInitialTripState,
  DEFAULT_TRIP_ID,
  parseTripState,
} from './tripStateGuard';

interface SupabaseRow {
  readonly trip_id: string;
  readonly payload: unknown;
  readonly updated_at: number;
}

function isSupabaseRow(value: unknown): value is SupabaseRow {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record['trip_id'] === 'string' &&
    typeof record['updated_at'] === 'number' &&
    'payload' in record
  );
}

const POLL_INTERVAL_MS = 12_000;

export class SupabaseTripRepository implements TripRepository {
  public readonly mode = 'supabase' as const;
  private readonly url: string;
  private readonly anonKey: string;
  private readonly tripId: string;
  private readonly localFallback = new LocalTripRepository();
  private lastUpdatedAt = 0;

  constructor(url: string, anonKey: string, tripId: string = DEFAULT_TRIP_ID) {
    this.url = url.replace(/\/+$/, '');
    this.anonKey = anonKey;
    this.tripId = tripId;
  }

  private get headers(): Record<string, string> {
    return {
      apikey: this.anonKey,
      Authorization: `Bearer ${this.anonKey}`,
      'Content-Type': 'application/json',
    };
  }

  public async load(): Promise<TripState> {
    try {
      const endpoint = `${this.url}/rest/v1/trip_states?trip_id=eq.${encodeURIComponent(this.tripId)}&select=trip_id,payload,updated_at`;
      const response = await fetch(endpoint, { headers: this.headers });
      if (!response.ok) {
        return this.localFallback.load();
      }
      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        return this.localFallback.load();
      }
      const first: unknown = data[0];
      if (!isSupabaseRow(first)) {
        return this.localFallback.load();
      }
      const parsed = parseTripState(first.payload);
      if (!parsed) {
        return this.localFallback.load();
      }
      this.lastUpdatedAt = parsed.updatedAt;
      await this.localFallback.save(parsed);
      return parsed;
    } catch {
      return this.localFallback.load();
    }
  }

  public async save(state: TripState): Promise<void> {
    this.lastUpdatedAt = state.updatedAt;
    await this.localFallback.save(state);
    try {
      const endpoint = `${this.url}/rest/v1/trip_states?on_conflict=trip_id`;
      await fetch(endpoint, {
        method: 'POST',
        headers: {
          ...this.headers,
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          trip_id: this.tripId,
          payload: state,
          updated_at: state.updatedAt,
        }),
      });
    } catch (err: unknown) {
      console.warn('Sin conexion a Supabase, guardado solo local', err);
    }
  }

  public subscribe(listener: TripStateListener): () => void {
    const unsubscribeLocal = this.localFallback.subscribe(listener);
    const intervalId = window.setInterval(() => {
      void this.pollRemote(listener);
    }, POLL_INTERVAL_MS);

    return () => {
      unsubscribeLocal();
      window.clearInterval(intervalId);
    };
  }

  private async pollRemote(listener: TripStateListener): Promise<void> {
    try {
      const endpoint = `${this.url}/rest/v1/trip_states?trip_id=eq.${encodeURIComponent(this.tripId)}&select=trip_id,payload,updated_at`;
      const response = await fetch(endpoint, { headers: this.headers });
      if (!response.ok) return;
      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length === 0) return;
      const first: unknown = data[0];
      if (!isSupabaseRow(first)) return;
      if (first.updated_at <= this.lastUpdatedAt) return;
      const parsed = parseTripState(first.payload);
      if (!parsed) return;
      this.lastUpdatedAt = parsed.updatedAt;
      await this.localFallback.save(parsed);
      listener(parsed);
    } catch {
      // Fallo de red transitorio: sigue operando offline
    }
  }

  public async clear(): Promise<void> {
    await this.localFallback.clear();
    const fresh = createInitialTripState(this.tripId);
    await this.save(fresh);
  }
}
