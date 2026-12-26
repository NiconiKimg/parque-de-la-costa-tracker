import { isFridayInArgentina } from '../services/parkStatusService';
import type {
  Member,
  ParkStatusResponse,
  RideAvailability,
  RideDefinition,
  RideLogEntry,
  RideRating,
  TripState,
} from '../types';

export interface RideStats {
  readonly rideId: string;
  readonly visitCount: number;
  readonly averageScore: number | null;
  readonly ratings: readonly RideRating[];
  readonly wishlistMemberIds: readonly string[];
  readonly lastVisitAt: number | null;
  readonly availability: RideAvailability;
}

export interface RankedRide {
  readonly ride: RideDefinition;
  readonly score: number;
  readonly visitCount: number;
}

export interface TimelineEntry {
  readonly log: RideLogEntry;
  readonly ride: RideDefinition;
  readonly member: Member | undefined;
}

export interface WishlistItem {
  readonly ride: RideDefinition;
  readonly completed: boolean;
  readonly count: number;
}

export interface MemberHighlight {
  readonly label: string;
  readonly member: Member;
  readonly detail: string;
}

export interface TripSummary {
  readonly totalRidesCount: number;
  readonly uniqueVisitedCount: number;
  readonly totalCatalogCount: number;
  readonly adrenalinaVisited: number;
  readonly adrenalinaTotal: number;
  readonly familiarVisited: number;
  readonly familiarTotal: number;
  readonly overallAverage: number | null;
  readonly topRides: readonly RankedRide[];
  readonly mostRepeated: RankedRide | null;
  readonly wishlistItems: readonly WishlistItem[];
  readonly wishlistCompleted: number;
  readonly highlights: readonly MemberHighlight[];
  readonly timeline: readonly TimelineEntry[];
}

export interface PersonalSummary {
  readonly member: Member;
  readonly logsCount: number;
  readonly uniqueVisitedCount: number;
  readonly ratingsCount: number;
  readonly averageScore: number | null;
  readonly topRides: readonly RankedRide[];
  readonly wishlistItems: readonly WishlistItem[];
  readonly wishlistCompleted: number;
  readonly timeline: readonly TimelineEntry[];
}

export function resolveRideAvailability(
  rideId: string,
  state: TripState,
  parkStatus: ParkStatusResponse,
): RideAvailability {
  const manual = state.manualStatuses[rideId];
  if (manual?.closed) {
    return 'manual_closed';
  }
  if (parkStatus.maintenanceSlugs.includes(rideId)) {
    return 'maintenance';
  }
  if (
    isFridayInArgentina() &&
    parkStatus.fridayRestrictedSlugs.includes(rideId)
  ) {
    return 'friday_closed';
  }
  return 'open';
}

export function computeRideStatsMap(
  rides: readonly RideDefinition[],
  state: TripState,
  parkStatus: ParkStatusResponse,
): ReadonlyMap<string, RideStats> {
  const logsByRide = new Map<string, RideLogEntry[]>();
  for (const log of state.logs) {
    const existing = logsByRide.get(log.rideId);
    if (existing) {
      existing.push(log);
    } else {
      logsByRide.set(log.rideId, [log]);
    }
  }

  const ratingsByRide = new Map<string, RideRating[]>();
  for (const rating of state.ratings) {
    const existing = ratingsByRide.get(rating.rideId);
    if (existing) {
      existing.push(rating);
    } else {
      ratingsByRide.set(rating.rideId, [rating]);
    }
  }

  const wishlistByRide = new Map<string, string[]>();
  for (const [memberId, rideIds] of Object.entries(state.wishlists)) {
    for (const rideId of rideIds) {
      const existing = wishlistByRide.get(rideId);
      if (existing) {
        if (!existing.includes(memberId)) existing.push(memberId);
      } else {
        wishlistByRide.set(rideId, [memberId]);
      }
    }
  }

  const result = new Map<string, RideStats>();
  for (const ride of rides) {
    const rideLogs = logsByRide.get(ride.id) ?? [];
    const rideRatings = ratingsByRide.get(ride.id) ?? [];
    const lastVisitAt =
      rideLogs.length > 0
        ? Math.max(...rideLogs.map((entry) => entry.timestamp))
        : null;
    const averageScore =
      rideRatings.length > 0
        ? Number(
            (
              rideRatings.reduce((acc, item) => acc + item.score, 0) /
              rideRatings.length
            ).toFixed(1),
          )
        : null;

    result.set(ride.id, {
      rideId: ride.id,
      visitCount: rideLogs.length,
      averageScore,
      ratings: rideRatings,
      wishlistMemberIds: wishlistByRide.get(ride.id) ?? [],
      lastVisitAt,
      availability: resolveRideAvailability(ride.id, state, parkStatus),
    });
  }

  return result;
}

function computeMemberHighlights(
  state: TripState,
): readonly MemberHighlight[] {
  if (state.members.length < 2) return [];
  const highlights: MemberHighlight[] = [];

  const logsPerMember = state.members.map((member) => ({
    member,
    count: state.logs.filter((log) => log.memberId === member.id).length,
  }));
  const topLogger = [...logsPerMember].sort((a, b) => b.count - a.count)[0];
  if (topLogger && topLogger.count > 0) {
    highlights.push({
      label: 'Más subidas cargadas',
      member: topLogger.member,
      detail: `${topLogger.count}`,
    });
  }

  const averages = state.members
    .map((member) => {
      const memberRatings = state.ratings.filter((r) => r.memberId === member.id);
      if (memberRatings.length === 0) return null;
      const avg =
        memberRatings.reduce((acc, r) => acc + r.score, 0) / memberRatings.length;
      return { member, avg };
    })
    .filter((item): item is { member: Member; avg: number } => item !== null);

  if (averages.length >= 2) {
    const sorted = [...averages].sort((a, b) => b.avg - a.avg);
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];
    if (highest) {
      highlights.push({
        label: 'Más fan',
        member: highest.member,
        detail: highest.avg.toFixed(1),
      });
    }
    if (lowest && lowest.member.id !== highest?.member.id) {
      highlights.push({
        label: 'Más exigente',
        member: lowest.member,
        detail: lowest.avg.toFixed(1),
      });
    }
  }

  return highlights;
}

export function computeTripSummary(
  rides: readonly RideDefinition[],
  statsMap: ReadonlyMap<string, RideStats>,
  state: TripState,
): TripSummary {
  let adrenalinaVisited = 0;
  let adrenalinaTotal = 0;
  let familiarVisited = 0;
  let familiarTotal = 0;
  let uniqueVisitedCount = 0;
  const scoredRides: RankedRide[] = [];
  let mostRepeated: RankedRide | null = null;
  const wishlistItems: WishlistItem[] = [];

  for (const ride of rides) {
    const stats = statsMap.get(ride.id);
    const visits = stats?.visitCount ?? 0;
    const avg = stats?.averageScore ?? null;
    const wishes = stats?.wishlistMemberIds.length ?? 0;

    if (ride.category === 'adrenalina') {
      adrenalinaTotal += 1;
      if (visits > 0) adrenalinaVisited += 1;
    } else {
      familiarTotal += 1;
      if (visits > 0) familiarVisited += 1;
    }

    if (visits > 0) {
      uniqueVisitedCount += 1;
      if (!mostRepeated || visits > mostRepeated.visitCount) {
        mostRepeated = { ride, score: avg ?? 0, visitCount: visits };
      }
    }

    if (avg !== null) {
      scoredRides.push({ ride, score: avg, visitCount: visits });
    }

    if (wishes > 0) {
      wishlistItems.push({ ride, completed: visits > 0, count: wishes });
    }
  }

  wishlistItems.sort(
    (a, b) => Number(a.completed) - Number(b.completed) || b.count - a.count,
  );

  const topRides = [...scoredRides]
    .sort((a, b) => b.score - a.score || b.visitCount - a.visitCount)
    .slice(0, 3);

  const overallAverage =
    state.ratings.length > 0
      ? Number(
          (
            state.ratings.reduce((acc, item) => acc + item.score, 0) /
            state.ratings.length
          ).toFixed(1),
        )
      : null;

  const membersById = new Map(state.members.map((m) => [m.id, m]));
  const ridesById = new Map(rides.map((r) => [r.id, r]));

  const timeline: TimelineEntry[] = [];
  const sortedLogs = [...state.logs].sort((a, b) => b.timestamp - a.timestamp);
  for (const log of sortedLogs) {
    const ride = ridesById.get(log.rideId);
    if (!ride) continue;
    timeline.push({
      log,
      ride,
      member: membersById.get(log.memberId),
    });
  }

  return {
    totalRidesCount: state.logs.length,
    uniqueVisitedCount,
    totalCatalogCount: rides.length,
    adrenalinaVisited,
    adrenalinaTotal,
    familiarVisited,
    familiarTotal,
    overallAverage,
    topRides,
    mostRepeated: mostRepeated && mostRepeated.visitCount > 1 ? mostRepeated : null,
    wishlistItems,
    wishlistCompleted: wishlistItems.filter((item) => item.completed).length,
    highlights: computeMemberHighlights(state),
    timeline,
  };
}

export function computePersonalSummary(
  rides: readonly RideDefinition[],
  statsMap: ReadonlyMap<string, RideStats>,
  state: TripState,
  member: Member,
): PersonalSummary {
  const ridesById = new Map(rides.map((r) => [r.id, r]));
  const memberLogs = state.logs
    .filter((log) => log.memberId === member.id)
    .sort((a, b) => b.timestamp - a.timestamp);
  const memberRatings = state.ratings.filter((rating) => rating.memberId === member.id);
  const memberWishIds = new Set(state.wishlists[member.id] ?? []);

  const uniqueVisited = new Set(memberLogs.map((log) => log.rideId));
  const averageScore =
    memberRatings.length > 0
      ? Number(
          (
            memberRatings.reduce((acc, r) => acc + r.score, 0) / memberRatings.length
          ).toFixed(1),
        )
      : null;

  const topRides: RankedRide[] = [];
  for (const rating of memberRatings) {
    const ride = ridesById.get(rating.rideId);
    if (!ride) continue;
    const visits = memberLogs.filter((l) => l.rideId === rating.rideId).length;
    topRides.push({ ride, score: rating.score, visitCount: visits });
  }
  topRides.sort((a, b) => b.score - a.score || b.visitCount - a.visitCount);

  const wishlistItems: WishlistItem[] = [];
  for (const ride of rides) {
    if (!memberWishIds.has(ride.id)) continue;
    const completed = (statsMap.get(ride.id)?.visitCount ?? 0) > 0;
    wishlistItems.push({ ride, completed, count: 1 });
  }

  const timeline: TimelineEntry[] = [];
  for (const log of memberLogs) {
    const ride = ridesById.get(log.rideId);
    if (!ride) continue;
    timeline.push({ log, ride, member });
  }

  return {
    member,
    logsCount: memberLogs.length,
    uniqueVisitedCount: uniqueVisited.size,
    ratingsCount: memberRatings.length,
    averageScore,
    topRides: topRides.slice(0, 3),
    wishlistItems,
    wishlistCompleted: wishlistItems.filter((item) => item.completed).length,
    timeline,
  };
}

export function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(timestamp));
}

export function downloadTripBackup(state: TripState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `parque-de-la-costa-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
