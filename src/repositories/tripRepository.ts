import type { TripState } from '../types';

export type TripStateListener = (state: TripState) => void;
export type StorageMode = 'local' | 'supabase';

export interface TripRepository {
  readonly mode: StorageMode;
  load(): Promise<TripState>;
  save(state: TripState): Promise<void>;
  subscribe(listener: TripStateListener): () => void;
  clear(): Promise<void>;
}
