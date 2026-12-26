import type { Member, TripState } from './trip';

export interface ExcursionSummary {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly date: string;
  readonly createdBy: string;
  readonly members: readonly Member[];
  readonly visitedCount: number;
  readonly totalRidesCount: number;
  readonly updatedAt: number;
}

export interface Excursion {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly date: string;
  readonly createdBy: string;
  readonly state: TripState;
}

export type JoinExcursionResult =
  | { readonly ok: true; readonly excursion: Excursion }
  | { readonly ok: false; readonly error: string };
