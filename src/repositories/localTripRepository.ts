import type { TripState } from '../types';
import type { TripRepository, TripStateListener } from './tripRepository';
import { createInitialTripState, parseTripState } from './tripStateGuard';

const STORAGE_KEY = 'pdc_pasaporte_full_state_v1';

export class LocalTripRepository implements TripRepository {
  public readonly mode = 'local' as const;

  public async load(): Promise<TripState> {
    try {
      const serialized = window.localStorage.getItem(STORAGE_KEY);
      if (!serialized) {
        return createInitialTripState();
      }
      const parsed: unknown = JSON.parse(serialized);
      const valid = parseTripState(parsed);
      return valid ?? createInitialTripState();
    } catch {
      return createInitialTripState();
    }
  }

  public async save(state: TripState): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err: unknown) {
      console.warn('No se pudo guardar en localStorage', err);
    }
  }

  public subscribe(listener: TripStateListener): () => void {
    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        const valid = parseTripState(parsed);
        if (valid) listener(valid);
      } catch {
        // Ignora valores corruptos de otra pestana
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }

  public async clear(): Promise<void> {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
