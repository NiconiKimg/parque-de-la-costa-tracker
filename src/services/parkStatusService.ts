import { FRIDAY_RESTRICTED_SLUGS } from '../data/rides';
import type { ParkStatusResponse } from '../types';

const STATUS_CACHE_KEY = 'pdc_park_status_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function parseStatusResponse(raw: unknown): ParkStatusResponse | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  if (typeof record['checkedAt'] !== 'number') return null;
  if (!isStringArray(record['maintenanceSlugs'])) return null;
  if (!isStringArray(record['fridayRestrictedSlugs'])) return null;
  const source = record['source'];
  if (source !== 'live' && source !== 'cache' && source !== 'fallback') return null;

  return {
    checkedAt: record['checkedAt'],
    maintenanceSlugs: record['maintenanceSlugs'],
    fridayRestrictedSlugs: record['fridayRestrictedSlugs'],
    source,
  };
}

export function createFallbackParkStatus(): ParkStatusResponse {
  return {
    checkedAt: Date.now(),
    maintenanceSlugs: ['boomerang', 'la-cueva-de-los-dinos'],
    fridayRestrictedSlugs: FRIDAY_RESTRICTED_SLUGS,
    source: 'fallback',
  };
}

function readCachedStatus(): ParkStatusResponse | null {
  try {
    const raw = window.localStorage.getItem(STATUS_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const valid = parseStatusResponse(parsed);
    if (!valid) return null;
    if (Date.now() - valid.checkedAt > CACHE_TTL_MS) return null;
    return { ...valid, source: 'cache' };
  } catch {
    return null;
  }
}

function writeCachedStatus(status: ParkStatusResponse): void {
  try {
    window.localStorage.setItem(STATUS_CACHE_KEY, JSON.stringify(status));
  } catch {
    // Sin impacto si localStorage no esta disponible
  }
}

export async function fetchParkStatus(forceRefresh: boolean = false): Promise<ParkStatusResponse> {
  if (!forceRefresh) {
    const cached = readCachedStatus();
    if (cached) return cached;
  }

  try {
    const response = await fetch('/api/park-status', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return createFallbackParkStatus();
    }
    const json: unknown = await response.json();
    const parsed = parseStatusResponse(json);
    if (!parsed) {
      return createFallbackParkStatus();
    }
    writeCachedStatus(parsed);
    return parsed;
  } catch {
    return readCachedStatus() ?? createFallbackParkStatus();
  }
}

export function isFridayInArgentina(date: Date = new Date()): boolean {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'short',
  });
  return formatter.format(date) === 'Fri';
}
