export type ScoreValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface Member {
  readonly id: string;
  readonly name: string;
  readonly color: string;
}

export interface RideLogEntry {
  readonly id: string;
  readonly rideId: string;
  readonly memberId: string;
  readonly timestamp: number;
}

export interface RideRating {
  readonly rideId: string;
  readonly memberId: string;
  readonly score: ScoreValue;
  readonly note: string;
  readonly updatedAt: number;
}

export interface ManualRideStatus {
  readonly rideId: string;
  readonly closed: boolean;
  readonly updatedAt: number;
  readonly updatedBy: string;
}

export interface TripState {
  readonly version: 1;
  readonly tripId: string;
  readonly activeMemberId: string;
  readonly members: readonly Member[];
  readonly logs: readonly RideLogEntry[];
  readonly ratings: readonly RideRating[];
  readonly manualStatuses: Record<string, ManualRideStatus>;
  readonly wishlists: Record<string, readonly string[]>;
  readonly reportGeneratedAt: number | null;
  readonly updatedAt: number;
}

export type ViewMode = 'map' | 'list' | 'wishlist' | 'summary';
export type RideFilter = 'all' | 'adrenalina' | 'familiar' | 'pending' | 'wishlist';
export type ListSort = 'nearest' | 'pending' | 'score' | 'rides';
