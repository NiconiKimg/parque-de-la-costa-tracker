import { MEMBER_PALETTE } from '../data/rides';
import type {
  ManualRideStatus,
  Member,
  RideLogEntry,
  RideRating,
  ScoreValue,
  TripState,
} from '../types';

export const DEFAULT_TRIP_ID = 'pdc-pasaporte-full';

export function createInitialTripState(tripId: string = DEFAULT_TRIP_ID): TripState {
  const now = Date.now();
  const starterMembers: readonly Member[] = [
    { id: 'member-1', name: 'Vos', color: MEMBER_PALETTE[0] ?? '#F97316' },
    { id: 'member-2', name: 'Ella', color: MEMBER_PALETTE[1] ?? '#0EA5A4' },
  ];
  return {
    version: 1,
    tripId,
    activeMemberId: starterMembers[0]?.id ?? 'member-1',
    members: starterMembers,
    logs: [],
    ratings: [],
    manualStatuses: {},
    wishlists: {},
    reportGeneratedAt: null,
    updatedAt: now,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isScoreValue(value: unknown): value is ScoreValue {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 10
  );
}

function isMember(value: unknown): value is Member {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['color'] === 'string'
  );
}

function isRideLogEntry(value: unknown): value is RideLogEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'string' &&
    typeof value['rideId'] === 'string' &&
    typeof value['memberId'] === 'string' &&
    typeof value['timestamp'] === 'number'
  );
}

function isRideRating(value: unknown): value is RideRating {
  if (!isRecord(value)) return false;
  return (
    typeof value['rideId'] === 'string' &&
    typeof value['memberId'] === 'string' &&
    isScoreValue(value['score']) &&
    typeof value['note'] === 'string' &&
    typeof value['updatedAt'] === 'number'
  );
}

function isManualRideStatus(value: unknown): value is ManualRideStatus {
  if (!isRecord(value)) return false;
  return (
    typeof value['rideId'] === 'string' &&
    typeof value['closed'] === 'boolean' &&
    typeof value['updatedAt'] === 'number' &&
    typeof value['updatedBy'] === 'string'
  );
}

export function parseTripState(raw: unknown): TripState | null {
  if (!isRecord(raw)) return null;
  if (raw['version'] !== 1) return null;
  if (typeof raw['tripId'] !== 'string') return null;
  if (typeof raw['activeMemberId'] !== 'string') return null;
  if (typeof raw['updatedAt'] !== 'number') return null;

  const membersRaw = raw['members'];
  const logsRaw = raw['logs'];
  const ratingsRaw = raw['ratings'];
  const statusesRaw = raw['manualStatuses'];

  if (!Array.isArray(membersRaw) || !membersRaw.every(isMember)) return null;
  if (!Array.isArray(logsRaw) || !logsRaw.every(isRideLogEntry)) return null;
  if (!Array.isArray(ratingsRaw) || !ratingsRaw.every(isRideRating)) return null;
  if (!isRecord(statusesRaw)) return null;

  const manualStatuses: Record<string, ManualRideStatus> = {};
  for (const [key, entry] of Object.entries(statusesRaw)) {
    if (isManualRideStatus(entry)) {
      manualStatuses[key] = entry;
    }
  }

  const wishlists: Record<string, readonly string[]> = {};
  const wishlistsRaw = raw['wishlists'];
  if (isRecord(wishlistsRaw)) {
    for (const [memberId, rides] of Object.entries(wishlistsRaw)) {
      if (Array.isArray(rides) && rides.every((id) => typeof id === 'string')) {
        wishlists[memberId] = rides;
      }
    }
  }

  const reportRaw = raw['reportGeneratedAt'];
  const reportGeneratedAt = typeof reportRaw === 'number' ? reportRaw : null;

  if (membersRaw.length === 0) return null;
  const hasActive = membersRaw.some((m) => m.id === raw['activeMemberId']);
  const activeMemberId = hasActive
    ? raw['activeMemberId']
    : (membersRaw[0]?.id ?? 'member-1');

  return {
    version: 1,
    tripId: raw['tripId'],
    activeMemberId,
    members: membersRaw,
    logs: logsRaw,
    ratings: ratingsRaw,
    manualStatuses,
    wishlists,
    reportGeneratedAt,
    updatedAt: raw['updatedAt'],
  };
}
