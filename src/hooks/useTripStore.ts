import { useCallback, useEffect, useRef, useState } from 'react';
import { MEMBER_PALETTE } from '../data/rides';
import type { ExcursionRepository, StorageMode } from '../repositories';
import type {
  AuthUser,
  Excursion,
  RideLogEntry,
  RideRating,
  ScoreValue,
  TripState,
} from '../types';
import { downloadTripBackup } from '../utils/tripAnalytics';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface TripStore {
  readonly state: TripState;
  readonly storageMode: StorageMode;
  incrementRide(rideId: string): void;
  decrementRide(rideId: string): void;
  setRating(rideId: string, score: ScoreValue, note: string): void;
  toggleManualClosed(rideId: string): void;
  toggleWishlist(rideId: string): void;
  clearMyWishlist(): void;
  generateFinalReport(): void;
  setActiveMember(memberId: string): void;
  addMember(name: string): void;
  renameMember(memberId: string, name: string): void;
  removeMember(memberId: string): void;
  exportBackup(): void;
}

export function useTripStore(
  excursion: Excursion,
  currentUser: AuthUser,
  repository: ExcursionRepository,
): TripStore {
  const [state, setState] = useState<TripState>(() => {
    const hasCurrent = excursion.state.members.some((m) => m.id === currentUser.id);
    return {
      ...excursion.state,
      activeMemberId: hasCurrent ? currentUser.id : excursion.state.activeMemberId,
    };
  });
  const stateRef = useRef<TripState>(state);

  useEffect(() => {
    const hasCurrent = excursion.state.members.some((m) => m.id === currentUser.id);
    const nextState: TripState = {
      ...excursion.state,
      activeMemberId: hasCurrent ? currentUser.id : excursion.state.activeMemberId,
    };
    stateRef.current = nextState;
    setState(nextState);
  }, [excursion.id, excursion.state, currentUser.id]);

  useEffect(() => {
    const unsubscribe = repository.subscribe(excursion.id, (incoming) => {
      if (incoming.updatedAt >= stateRef.current.updatedAt) {
        const hasCurrent = incoming.members.some((m) => m.id === currentUser.id);
        const merged: TripState = {
          ...incoming,
          activeMemberId: hasCurrent
            ? stateRef.current.activeMemberId
            : incoming.activeMemberId,
        };
        stateRef.current = merged;
        setState(merged);
      }
    });
    return () => {
      unsubscribe();
    };
  }, [excursion.id, currentUser.id, repository]);

  const commit = useCallback(
    (updater: (prev: TripState) => TripState): void => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      void repository.saveTripState(excursion.id, next);
    },
    [excursion.id, repository],
  );

  const incrementRide = useCallback(
    (rideId: string): void => {
      commit((prev) => {
        const now = Date.now();
        const entry: RideLogEntry = {
          id: createId('log'),
          rideId,
          memberId: prev.activeMemberId,
          timestamp: now,
        };
        return {
          ...prev,
          logs: [...prev.logs, entry],
          updatedAt: now,
        };
      });
    },
    [commit],
  );

  const decrementRide = useCallback(
    (rideId: string): void => {
      commit((prev) => {
        const lastIndex = [...prev.logs]
          .reverse()
          .findIndex((entry) => entry.rideId === rideId);
        if (lastIndex === -1) return prev;
        const targetIndex = prev.logs.length - 1 - lastIndex;
        const nextLogs = prev.logs.filter((_, idx) => idx !== targetIndex);
        return {
          ...prev,
          logs: nextLogs,
          updatedAt: Date.now(),
        };
      });
    },
    [commit],
  );

  const setRating = useCallback(
    (rideId: string, score: ScoreValue, note: string): void => {
      commit((prev) => {
        const now = Date.now();
        const existingIdx = prev.ratings.findIndex(
          (item) => item.rideId === rideId && item.memberId === prev.activeMemberId,
        );
        const updated: RideRating = {
          rideId,
          memberId: prev.activeMemberId,
          score,
          note: note.trim(),
          updatedAt: now,
        };
        const nextRatings =
          existingIdx === -1
            ? [...prev.ratings, updated]
            : prev.ratings.map((item, idx) => (idx === existingIdx ? updated : item));

        return {
          ...prev,
          ratings: nextRatings,
          updatedAt: now,
        };
      });
    },
    [commit],
  );

  const toggleManualClosed = useCallback(
    (rideId: string): void => {
      commit((prev) => {
        const now = Date.now();
        const current = prev.manualStatuses[rideId];
        const nextClosed = !(current?.closed ?? false);
        return {
          ...prev,
          manualStatuses: {
            ...prev.manualStatuses,
            [rideId]: {
              rideId,
              closed: nextClosed,
              updatedAt: now,
              updatedBy: prev.activeMemberId,
            },
          },
          updatedAt: now,
        };
      });
    },
    [commit],
  );

  const toggleWishlist = useCallback(
    (rideId: string): void => {
      commit((prev) => {
        const memberId = prev.activeMemberId;
        const existing = prev.wishlists[memberId] ?? [];
        const hasRide = existing.includes(rideId);
        const nextList = hasRide
          ? existing.filter((id) => id !== rideId)
          : [...existing, rideId];
        return {
          ...prev,
          wishlists: {
            ...prev.wishlists,
            [memberId]: nextList,
          },
          updatedAt: Date.now(),
        };
      });
    },
    [commit],
  );

  const clearMyWishlist = useCallback((): void => {
    commit((prev) => ({
      ...prev,
      wishlists: {
        ...prev.wishlists,
        [prev.activeMemberId]: [],
      },
      updatedAt: Date.now(),
    }));
  }, [commit]);

  const generateFinalReport = useCallback((): void => {
    commit((prev) => {
      const now = Date.now();
      return {
        ...prev,
        reportGeneratedAt: now,
        updatedAt: now,
      };
    });
  }, [commit]);

  const setActiveMember = useCallback((memberId: string): void => {
    setState((prev) => {
      if (!prev.members.some((m) => m.id === memberId)) return prev;
      const next = { ...prev, activeMemberId: memberId };
      stateRef.current = next;
      return next;
    });
  }, []);

  const addMember = useCallback(
    (rawName: string): void => {
      const name = rawName.trim().slice(0, 18);
      if (!name) return;
      commit((prev) => {
        const color = MEMBER_PALETTE[prev.members.length % MEMBER_PALETTE.length] ?? '#0EA5A4';
        const id = createId('member');
        return {
          ...prev,
          activeMemberId: id,
          members: [...prev.members, { id, name, color }],
          updatedAt: Date.now(),
        };
      });
    },
    [commit],
  );

  const renameMember = useCallback(
    (memberId: string, rawName: string): void => {
      const name = rawName.trim().slice(0, 18);
      if (!name) return;
      commit((prev) => ({
        ...prev,
        members: prev.members.map((member) =>
          member.id === memberId ? { ...member, name } : member,
        ),
        updatedAt: Date.now(),
      }));
    },
    [commit],
  );

  const removeMember = useCallback(
    (memberId: string): void => {
      commit((prev) => {
        if (prev.members.length <= 1) return prev;
        const nextMembers = prev.members.filter((m) => m.id !== memberId);
        const nextActive =
          prev.activeMemberId === memberId
            ? (nextMembers[0]?.id ?? prev.activeMemberId)
            : prev.activeMemberId;
        return {
          ...prev,
          activeMemberId: nextActive,
          members: nextMembers,
          updatedAt: Date.now(),
        };
      });
    },
    [commit],
  );

  const exportBackup = useCallback((): void => {
    downloadTripBackup(stateRef.current);
  }, []);

  return {
    state,
    storageMode: repository.mode,
    incrementRide,
    decrementRide,
    setRating,
    toggleManualClosed,
    toggleWishlist,
    clearMyWishlist,
    generateFinalReport,
    setActiveMember,
    addMember,
    renameMember,
    removeMember,
    exportBackup,
  };
}
