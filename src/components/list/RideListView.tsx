import { ChevronRight, Heart } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import {
  animateStaggerRows,
  animateViewEnter,
  animateWishlistPop,
  gsap,
} from '../../animations';
import { calculateDistanceMeters, formatDistance } from '../../services/geoService';
import type { GeoPosition, ListSort, RideDefinition } from '../../types';
import type { RideStats } from '../../utils/tripAnalytics';
import { AmbientBackdrop } from '../ui/AmbientBackdrop';

interface RideListViewProps {
  readonly rides: readonly RideDefinition[];
  readonly statsMap: ReadonlyMap<string, RideStats>;
  readonly sort: ListSort;
  readonly userPosition: GeoPosition | null;
  readonly activeMemberId: string;
  readonly wishlistEnabled: boolean;
  readonly onSortChange: (next: ListSort) => void;
  readonly onToggleWishlist: (rideId: string) => void;
  readonly onSelectRide: (rideId: string) => void;
}

const SORT_OPTIONS: readonly { readonly id: ListSort; readonly label: string }[] = [
  { id: 'nearest', label: 'Más cercanos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'score', label: 'Mejor puntaje' },
  { id: 'rides', label: 'Más subidos' },
];

export function RideListView({
  rides,
  statsMap,
  sort,
  userPosition,
  activeMemberId,
  wishlistEnabled,
  onSortChange,
  onToggleWishlist,
  onSelectRide,
}: RideListViewProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const sortedRides = useMemo(() => {
    const items = rides.map((ride) => ({
      ride,
      stats: statsMap.get(ride.id),
      distance: userPosition
        ? calculateDistanceMeters(userPosition, ride.coordinates)
        : null,
    }));

    return items.sort((a, b) => {
      if (sort === 'nearest') {
        if (a.distance !== null && b.distance !== null) {
          return a.distance - b.distance;
        }
        return a.ride.name.localeCompare(b.ride.name, 'es');
      }
      if (sort === 'pending') {
        const av = a.stats?.visitCount ?? 0;
        const bv = b.stats?.visitCount ?? 0;
        if ((av === 0) !== (bv === 0)) return av === 0 ? -1 : 1;
        return a.ride.name.localeCompare(b.ride.name, 'es');
      }
      if (sort === 'score') {
        const as = a.stats?.averageScore ?? -1;
        const bs = b.stats?.averageScore ?? -1;
        return bs - as || a.ride.name.localeCompare(b.ride.name, 'es');
      }
      const av = a.stats?.visitCount ?? 0;
      const bv = b.stats?.visitCount ?? 0;
      return bv - av || a.ride.name.localeCompare(b.ride.name, 'es');
    });
  }, [rides, statsMap, sort, userPosition]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateViewEnter(containerRef.current);
      animateStaggerRows(listRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [sort]);

  return (
    <main className="relative h-full w-full overflow-y-auto bg-[#f7f9f8]">
      <AmbientBackdrop tone="slate" />

      <div
        ref={containerRef}
        className="relative z-10 mx-auto max-w-md px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="mb-4 flex items-end justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Atracciones
          </h1>
          <span className="tabular-nums-display text-xs font-semibold text-slate-500">
            {sortedRides.length} juegos
          </span>
        </div>

        <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {SORT_OPTIONS.map((option) => {
            const active = sort === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSortChange(option.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-white/80 text-slate-600 backdrop-blur-sm'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div
          ref={listRef}
          className="divide-y divide-slate-200/80 border-t border-slate-200/80"
        >
          {sortedRides.map(({ ride, stats, distance }) => {
            const visits = stats?.visitCount ?? 0;
            const visited = visits > 0;
            const closed = stats !== undefined && stats.availability !== 'open';
            const score = stats?.averageScore ?? null;
            const likedByMe =
              stats?.wishlistMemberIds.includes(activeMemberId) ?? false;

            return (
              <div
                key={ride.id}
                data-row-animate
                className="flex w-full items-center gap-2.5 py-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectRide(ride.id)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left transition active:opacity-70"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-200">
                    <img
                      src={ride.imageUrl}
                      alt={ride.name}
                      loading="lazy"
                      className={`h-full w-full object-cover ${
                        visited ? 'grayscale-0' : 'grayscale opacity-75'
                      }`}
                    />
                    {closed && (
                      <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#f7f9f8] bg-amber-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold text-slate-900">
                      {ride.name}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <span
                        className={
                          ride.category === 'adrenalina'
                            ? 'text-orange-600'
                            : 'text-teal-700'
                        }
                      >
                        {ride.category === 'adrenalina' ? 'Adrenalina' : 'Familiar'}
                      </span>
                      {distance !== null && (
                        <>
                          <span>·</span>
                          <span className="tabular-nums-display">
                            {formatDistance(distance)}
                          </span>
                        </>
                      )}
                      {closed && (
                        <>
                          <span>·</span>
                          <span className="text-amber-700">Cerrado</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {visits > 0 && (
                      <span className="tabular-nums-display rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                        x{visits}
                      </span>
                    )}
                    {score !== null && (
                      <span className="tabular-nums-display min-w-[28px] text-right text-sm font-bold text-slate-900">
                        {score.toFixed(1)}
                      </span>
                    )}
                  </div>
                </button>

                {wishlistEnabled && (
                  <button
                    type="button"
                    onClick={(event) => {
                      animateWishlistPop(event.currentTarget);
                      onToggleWishlist(ride.id);
                    }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
                      likedByMe ? 'bg-rose-500 text-white' : 'bg-white/80 text-slate-400'
                    }`}
                    aria-label={likedByMe ? 'Quitar de wishlist' : 'Agregar a wishlist'}
                  >
                    <Heart className={`h-3.5 w-3.5 ${likedByMe ? 'fill-current' : ''}`} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectRide(ride.id)}
                  className="text-slate-400"
                  aria-label={`Abrir ${ride.name}`}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
