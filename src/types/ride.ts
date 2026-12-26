export type RideCategory = 'adrenalina' | 'familiar';

export interface Coordinates {
  readonly lat: number;
  readonly lng: number;
}

export interface RideDefinition {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly category: RideCategory;
  readonly coordinates: Coordinates;
  readonly coordsVerified: boolean;
  readonly imageUrl: string;
  readonly images: readonly string[];
  readonly keywords: readonly string[];
}

export type RideAvailability = 'open' | 'maintenance' | 'friday_closed' | 'manual_closed';
