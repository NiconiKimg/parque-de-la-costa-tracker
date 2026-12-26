import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthUser,
  Excursion,
  ExcursionSummary,
  JoinExcursionResult,
  Member,
  TripState,
} from '../types';
import type { StorageMode, TripStateListener } from './tripRepository';
import { parseTripState } from './tripStateGuard';

export interface ExcursionRepository {
  readonly mode: StorageMode;
  listForUser(userId: string): Promise<readonly ExcursionSummary[]>;
  getById(excursionId: string): Promise<Excursion | null>;
  create(name: string, date: string, creator: AuthUser): Promise<Excursion>;
  joinByCode(code: string, user: AuthUser): Promise<JoinExcursionResult>;
  saveTripState(excursionId: string, state: TripState): Promise<void>;
  remove(excursionId: string, userId: string): Promise<void>;
  subscribe(excursionId: string, listener: TripStateListener): () => void;
}

const LOCAL_EXCURSIONS_KEY = 'pdc_excursions_v1';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const POLL_INTERVAL_MS = 10_000;

function generateGroupCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const index = Math.floor(Math.random() * CODE_CHARS.length);
    code += CODE_CHARS[index] ?? 'A';
  }
  return code;
}

function createExcursionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `exc-${crypto.randomUUID()}`;
  }
  return `exc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyTripState(excursionId: string, creator: AuthUser): TripState {
  const member: Member = {
    id: creator.id,
    name: creator.name,
    color: creator.avatarColor,
  };
  return {
    version: 1,
    tripId: excursionId,
    activeMemberId: member.id,
    members: [member],
    logs: [],
    ratings: [],
    manualStatuses: {},
    wishlists: {},
    reportGeneratedAt: null,
    updatedAt: Date.now(),
  };
}

function toSummary(excursion: Excursion): ExcursionSummary {
  const uniqueVisited = new Set(excursion.state.logs.map((log) => log.rideId));
  return {
    id: excursion.id,
    name: excursion.name,
    code: excursion.code,
    date: excursion.date,
    createdBy: excursion.createdBy,
    members: excursion.state.members,
    visitedCount: uniqueVisited.size,
    totalRidesCount: excursion.state.logs.length,
    updatedAt: excursion.state.updatedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

interface StoredLocalExcursion {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly date: string;
  readonly createdBy: string;
  readonly memberIds: readonly string[];
  readonly state: TripState;
}

function parseStoredLocalExcursion(raw: unknown): StoredLocalExcursion | null {
  if (!isRecord(raw)) return null;
  if (typeof raw['id'] !== 'string') return null;
  if (typeof raw['name'] !== 'string') return null;
  if (typeof raw['code'] !== 'string') return null;
  if (typeof raw['date'] !== 'string') return null;
  if (typeof raw['createdBy'] !== 'string') return null;
  const memberIdsRaw = raw['memberIds'];
  if (!Array.isArray(memberIdsRaw) || !memberIdsRaw.every((x) => typeof x === 'string')) {
    return null;
  }
  const state = parseTripState(raw['state']);
  if (!state) return null;

  return {
    id: raw['id'],
    name: raw['name'],
    code: raw['code'],
    date: raw['date'],
    createdBy: raw['createdBy'],
    memberIds: memberIdsRaw,
    state,
  };
}

function readLocalExcursions(): StoredLocalExcursion[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_EXCURSIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: StoredLocalExcursion[] = [];
    for (const item of parsed) {
      const exc = parseStoredLocalExcursion(item);
      if (exc) valid.push(exc);
    }
    return valid;
  } catch {
    return [];
  }
}

function writeLocalExcursions(items: readonly StoredLocalExcursion[]): void {
  window.localStorage.setItem(LOCAL_EXCURSIONS_KEY, JSON.stringify(items));
}

function toExcursion(item: StoredLocalExcursion): Excursion {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    date: item.date,
    createdBy: item.createdBy,
    state: item.state,
  };
}

export class LocalExcursionRepository implements ExcursionRepository {
  public readonly mode = 'local' as const;

  public async listForUser(userId: string): Promise<readonly ExcursionSummary[]> {
    return readLocalExcursions()
      .filter((item) => item.memberIds.includes(userId))
      .sort((a, b) => b.state.updatedAt - a.state.updatedAt)
      .map((item) => toSummary(toExcursion(item)));
  }

  public async getById(excursionId: string): Promise<Excursion | null> {
    const found = readLocalExcursions().find((item) => item.id === excursionId);
    return found ? toExcursion(found) : null;
  }

  public async create(name: string, date: string, creator: AuthUser): Promise<Excursion> {
    const existing = readLocalExcursions();
    let code = generateGroupCode();
    while (existing.some((item) => item.code === code)) {
      code = generateGroupCode();
    }

    const id = createExcursionId();
    const stored: StoredLocalExcursion = {
      id,
      name: name.trim().slice(0, 40) || 'Salida al Parque',
      code,
      date,
      createdBy: creator.id,
      memberIds: [creator.id],
      state: createEmptyTripState(id, creator),
    };
    writeLocalExcursions([stored, ...existing]);
    return toExcursion(stored);
  }

  public async joinByCode(code: string, user: AuthUser): Promise<JoinExcursionResult> {
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 4) {
      return { ok: false, error: 'Ingresá un código válido.' };
    }

    const all = readLocalExcursions();
    const target = all.find((item) => item.code === normalized);
    if (!target) {
      return { ok: false, error: 'No se encontró ninguna excursión con ese código.' };
    }

    const hasMemberId = target.memberIds.includes(user.id);
    const hasMemberObj = target.state.members.some((m) => m.id === user.id);

    if (hasMemberId && hasMemberObj) {
      return { ok: true, excursion: toExcursion(target) };
    }

    const nextMemberIds = hasMemberId ? target.memberIds : [...target.memberIds, user.id];
    const nextMembers = hasMemberObj
      ? target.state.members
      : [
          ...target.state.members,
          { id: user.id, name: user.name, color: user.avatarColor },
        ];

    const updated: StoredLocalExcursion = {
      ...target,
      memberIds: nextMemberIds,
      state: {
        ...target.state,
        members: nextMembers,
        updatedAt: Date.now(),
      },
    };

    writeLocalExcursions(all.map((item) => (item.id === updated.id ? updated : item)));
    return { ok: true, excursion: toExcursion(updated) };
  }

  public async saveTripState(excursionId: string, state: TripState): Promise<void> {
    const all = readLocalExcursions();
    const updated = all.map((item) =>
      item.id === excursionId ? { ...item, state } : item,
    );
    writeLocalExcursions(updated);
  }

  public async remove(excursionId: string, userId: string): Promise<void> {
    const all = readLocalExcursions();
    const target = all.find((item) => item.id === excursionId);
    if (!target) return;
    if (target.createdBy === userId) {
      writeLocalExcursions(all.filter((item) => item.id !== excursionId));
      return;
    }
    const updated = all.map((item) => {
      if (item.id !== excursionId) return item;
      return {
        ...item,
        memberIds: item.memberIds.filter((id) => id !== userId),
        state: {
          ...item.state,
          members: item.state.members.filter((m) => m.id !== userId),
          updatedAt: Date.now(),
        },
      };
    });
    writeLocalExcursions(updated);
  }

  public subscribe(excursionId: string, listener: TripStateListener): () => void {
    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== LOCAL_EXCURSIONS_KEY || !event.newValue) return;
      const found = readLocalExcursions().find((item) => item.id === excursionId);
      if (found) listener(found.state);
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }
}

interface SupabaseExcursionRow {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly date: string;
  readonly created_by: string;
  readonly member_ids: readonly string[];
  readonly payload: unknown;
  readonly updated_at: number;
}

function parseSupabaseRow(raw: unknown): SupabaseExcursionRow | null {
  if (!isRecord(raw)) return null;
  if (typeof raw['id'] !== 'string') return null;
  if (typeof raw['name'] !== 'string') return null;
  if (typeof raw['code'] !== 'string') return null;
  if (typeof raw['date'] !== 'string') return null;
  if (typeof raw['created_by'] !== 'string') return null;
  if (typeof raw['updated_at'] !== 'number') return null;
  const memberIds = raw['member_ids'];
  if (!Array.isArray(memberIds) || !memberIds.every((x) => typeof x === 'string')) {
    return null;
  }
  if (!('payload' in raw)) return null;

  return {
    id: raw['id'],
    name: raw['name'],
    code: raw['code'],
    date: raw['date'],
    created_by: raw['created_by'],
    member_ids: memberIds,
    payload: raw['payload'],
    updated_at: raw['updated_at'],
  };
}

function rowToExcursion(row: SupabaseExcursionRow): Excursion | null {
  const state = parseTripState(row.payload);
  if (!state) return null;
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    date: row.date,
    createdBy: row.created_by,
    state,
  };
}

export class SupabaseExcursionRepository implements ExcursionRepository {
  public readonly mode = 'supabase' as const;
  private readonly client: SupabaseClient;
  private readonly lastSeenMap = new Map<string, number>();

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async listForUser(userId: string): Promise<readonly ExcursionSummary[]> {
    const { data, error } = await this.client
      .from('excursions')
      .select('id,name,code,date,created_by,member_ids,payload,updated_at')
      .contains('member_ids', [userId])
      .order('updated_at', { ascending: false });

    if (error || !Array.isArray(data)) return [];
    const results: ExcursionSummary[] = [];
    for (const raw of data) {
      const row = parseSupabaseRow(raw);
      if (!row) continue;
      const exc = rowToExcursion(row);
      if (!exc) continue;
      results.push(toSummary(exc));
    }
    return results;
  }

  public async getById(excursionId: string): Promise<Excursion | null> {
    const { data, error } = await this.client
      .from('excursions')
      .select('id,name,code,date,created_by,member_ids,payload,updated_at')
      .eq('id', excursionId)
      .maybeSingle();

    if (error || !data) return null;
    const row = parseSupabaseRow(data);
    if (!row) return null;
    return rowToExcursion(row);
  }

  public async create(name: string, date: string, creator: AuthUser): Promise<Excursion> {
    const id = createExcursionId();
    const code = generateGroupCode();
    const state = createEmptyTripState(id, creator);
    const trimmedName = name.trim().slice(0, 40) || 'Salida al Parque';

    const { error } = await this.client.from('excursions').insert({
      id,
      name: trimmedName,
      code,
      date,
      created_by: creator.id,
      member_ids: [creator.id],
      payload: state,
      updated_at: state.updatedAt,
    });

    if (error) {
      throw new Error(error.message);
    }

    this.lastSeenMap.set(id, state.updatedAt);
    return {
      id,
      name: trimmedName,
      code,
      date,
      createdBy: creator.id,
      state,
    };
  }

  public async joinByCode(code: string, user: AuthUser): Promise<JoinExcursionResult> {
    const normalized = code.trim().toUpperCase();
    const { data, error } = await this.client
      .from('excursions')
      .select('id,name,code,date,created_by,member_ids,payload,updated_at')
      .eq('code', normalized)
      .maybeSingle();

    if (error || !data) {
      return { ok: false, error: 'No se encontró ninguna excursión con ese código.' };
    }

    const row = parseSupabaseRow(data);
    if (!row) {
      return { ok: false, error: 'Datos de excursión inválidos.' };
    }
    const exc = rowToExcursion(row);
    if (!exc) {
      return { ok: false, error: 'No se pudo leer el estado de la excursión.' };
    }

    const hasMemberId = row.member_ids.includes(user.id);
    const hasMemberObj = exc.state.members.some((m) => m.id === user.id);
    if (hasMemberId && hasMemberObj) {
      return { ok: true, excursion: exc };
    }

    const nextMemberIds = hasMemberId ? row.member_ids : [...row.member_ids, user.id];
    const nextMembers = hasMemberObj
      ? exc.state.members
      : [...exc.state.members, { id: user.id, name: user.name, color: user.avatarColor }];
    const nextState: TripState = {
      ...exc.state,
      members: nextMembers,
      updatedAt: Date.now(),
    };

    const { error: updateError } = await this.client
      .from('excursions')
      .update({
        member_ids: nextMemberIds,
        payload: nextState,
        updated_at: nextState.updatedAt,
      })
      .eq('id', exc.id);

    if (updateError) {
      return { ok: false, error: updateError.message };
    }

    this.lastSeenMap.set(exc.id, nextState.updatedAt);
    return { ok: true, excursion: { ...exc, state: nextState } };
  }

  public async saveTripState(excursionId: string, state: TripState): Promise<void> {
    this.lastSeenMap.set(excursionId, state.updatedAt);
    await this.client
      .from('excursions')
      .update({
        payload: state,
        updated_at: state.updatedAt,
      })
      .eq('id', excursionId);
  }

  public async remove(excursionId: string, userId: string): Promise<void> {
    const { data, error } = await this.client
      .from('excursions')
      .select('id,name,code,date,created_by,member_ids,payload,updated_at')
      .eq('id', excursionId)
      .maybeSingle();

    if (error || !data) return;
    const row = parseSupabaseRow(data);
    if (!row) return;

    // Primero quitamos al usuario de member_ids (funciona con la politica UPDATE actual)
    const nextMemberIds = row.member_ids.filter((id) => id !== userId);
    const exc = rowToExcursion(row);
    if (exc) {
      const nextState: TripState = {
        ...exc.state,
        members: exc.state.members.filter((m) => m.id !== userId),
        updatedAt: Date.now(),
      };
      await this.client
        .from('excursions')
        .update({
          member_ids: nextMemberIds,
          payload: nextState,
          updated_at: nextState.updatedAt,
        })
        .eq('id', excursionId);
    }

    // Si es el creador, intentamos borrar el registro definitivamente
    if (row.created_by === userId) {
      await this.client.from('excursions').delete().eq('id', excursionId);
    }
    this.lastSeenMap.delete(excursionId);
  }

  public subscribe(excursionId: string, listener: TripStateListener): () => void {
    const intervalId = window.setInterval(() => {
      void this.poll(excursionId, listener);
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }

  private async poll(excursionId: string, listener: TripStateListener): Promise<void> {
    const { data, error } = await this.client
      .from('excursions')
      .select('payload,updated_at')
      .eq('id', excursionId)
      .maybeSingle();

    if (error || !data || !isRecord(data)) return;
    const updatedAt = data['updated_at'];
    if (typeof updatedAt !== 'number') return;
    const lastSeen = this.lastSeenMap.get(excursionId) ?? 0;
    if (updatedAt <= lastSeen) return;

    const parsed = parseTripState(data['payload']);
    if (!parsed) return;
    this.lastSeenMap.set(excursionId, updatedAt);
    listener(parsed);
  }
}
