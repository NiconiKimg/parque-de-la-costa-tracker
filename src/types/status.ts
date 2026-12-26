export type ParkStatusSource = 'live' | 'cache' | 'fallback';

export interface ParkStatusResponse {
  readonly checkedAt: number;
  readonly maintenanceSlugs: readonly string[];
  readonly fridayRestrictedSlugs: readonly string[];
  readonly source: ParkStatusSource;
}
