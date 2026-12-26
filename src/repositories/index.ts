import {
  LocalAuthRepository,
  SupabaseAuthRepository,
  type AuthListener,
  type AuthRepository,
} from './authRepository';
import {
  LocalExcursionRepository,
  SupabaseExcursionRepository,
  type ExcursionRepository,
} from './excursionRepository';
import { LocalTripRepository } from './localTripRepository';
import { getSupabaseClient } from './supabaseClient';
import { SupabaseTripRepository } from './supabaseTripRepository';
import type { TripRepository } from './tripRepository';

export function createAuthRepository(): AuthRepository {
  const client = getSupabaseClient();
  if (client) {
    return new SupabaseAuthRepository(client);
  }
  return new LocalAuthRepository();
}

export function createExcursionRepository(): ExcursionRepository {
  const client = getSupabaseClient();
  if (client) {
    return new SupabaseExcursionRepository(client);
  }
  return new LocalExcursionRepository();
}

export function createTripRepository(): TripRepository {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim().length > 0 &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim().length > 0
  ) {
    return new SupabaseTripRepository(supabaseUrl.trim(), supabaseAnonKey.trim());
  }

  return new LocalTripRepository();
}

export type { AuthListener, AuthRepository, ExcursionRepository };
export type { StorageMode, TripRepository, TripStateListener } from './tripRepository';
export { createInitialTripState, DEFAULT_TRIP_ID } from './tripStateGuard';
