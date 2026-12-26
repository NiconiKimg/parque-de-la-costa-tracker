import type { Coordinates } from './ride';

export type GeoPermissionState = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error';

export interface GeoPosition extends Coordinates {
  readonly accuracy: number;
  readonly heading: number | null;
  readonly timestamp: number;
}

export interface GeoState {
  readonly status: GeoPermissionState;
  readonly position: GeoPosition | null;
  readonly errorMessage: string | null;
}
