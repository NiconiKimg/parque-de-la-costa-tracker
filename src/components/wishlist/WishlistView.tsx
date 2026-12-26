import { Check, Heart, Navigation, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  animateStaggerRows,
  animateViewEnter,
  animateWishlistPop,
  gsap,
} from '../../animations';
import type { Member, RideDefinition } from '../../types';
import type { RideStats } from '../../utils/tripAnalytics';
import { AmbientBackdrop } from '../ui/AmbientBackdrop';

interface WishlistViewProps {
  readonly rides: readonly RideDefinition[];
  readonly statsMap: ReadonlyMap<string, RideStats>;
  readonly members: readonly Member[];
  readonly activeMemberId: string;
  readonly onToggleWishlist: (rideId: string) => void;
  readonly onClearMyWishlist: () => void;
  readonly onSelectRide: (rideId: string) => void;
  readonly onNavigateToRide: (rideId: string) => void;
}

type WishlistTab = 'group' | 'personal';

export function WishlistView({
  rides,
  statsMap,
  members,
  activeMemberId,
  onToggleWishlist,
  onClearMyWishlist,
  onSelectRide,
  onNavigateToRide,
}: WishlistViewProps): React.JSX.Element {
  const [tab, setTab] = useState<WishlistTab>('group');
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const membersById = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members],
  );

  const { groupItems, personalItems, availableToAdd } = useMemo(() => {
    const group: {
      readonly ride: RideDefinition;
      readonly memberIds: readonly string[];
      readonly completed: boolean;
      readonly likedByMe: boolean;
    }[] = [];
    const personal: {
      readonly ride: RideDefinition;
      readonly memberIds: readonly string[];
      readonly completed: boolean;
      readonly likedByMe: boolean;
    }[] = [];
    const available: RideDefinition[] = [];

    for (const ride of rides) {
      const stats = statsMap.get(ride.id);
      const memberIds = stats?.wishlistMemberIds ?? [];
      const visited = (stats?.visitCount ?? 0) > 0;
      const likedByMe = memberIds.includes(activeMemberId);

      if (memberIds.length > 0) {
        group.push({ ride, memberIds, completed: visited, likedByMe });
      }
      if (likedByMe) {
        personal.push({ ride, memberIds, completed: visited, likedByMe: true });
      } else {
        available.push(ride);
      }
    }

    const byStatusAndName = (
      a: { readonly completed: boolean; readonly memberIds: readonly string[]; readonly ride: RideDefinition },
      b: { readonly completed: boolean; readonly memberIds: readonly string[]; readonly ride: RideDefinition },
    ): number =>
      Number(a.completed) - Number(b.completed) ||
      b.memberIds.length - a.memberIds.length ||
      a.ride.name.localeCompare(b.ride.name, 'es');

    group.sort(byStatusAndName);
    personal.sort(byStatusAndName);

    return {
      groupItems: group,
      personalItems: personal,
      availableToAdd: available,
    };
  }, [rides, statsMap, activeMemberId]);

  const activeItems = tab === 'group' ? groupItems : personalItems;
  const completedCount = activeItems.filter((item) => item.completed).length;

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateViewEnter(containerRef.current);
      animateStaggerRows(listRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [tab, activeItems.length, showPicker]);

  const handleHeartClick = (
    rideId: string,
    buttonEl: HTMLButtonElement | null,
  ): void => {
    animateWishlistPop(buttonEl);
    onToggleWishlist(rideId);
  };

  return (
    <main className="relative h-full w-full overflow-y-auto bg-[#f7f9f8]">
      <AmbientBackdrop tone="rose" />

      <div
        ref={containerRef}
        className="relative z-10 mx-auto max-w-md space-y-5 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
      >
        <header className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-rose-500 uppercase">
                {tab === 'group' ? 'Compartida' : 'Tu selección'}
              </p>
              <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
                {tab === 'group' ? 'Wishlist del grupo' : 'Mi wishlist'}
              </h1>
            </div>
            {activeItems.length > 0 && (
              <span className="tabular-nums-display text-xs font-bold text-slate-600">
                {completedCount}/{activeItems.length}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 rounded-full bg-white/80 p-1 shadow-xs backdrop-blur-md">
            <button
              type="button"
              onClick={() => setTab('group')}
              className={`rounded-full py-2 text-xs font-bold transition ${
                tab === 'group'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Grupo
            </button>
            <button
              type="button"
              onClick={() => setTab('personal')}
              className={`rounded-full py-2 text-xs font-bold transition ${
                tab === 'personal'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Individual
            </button>
          </div>
        </header>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowPicker((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showPicker ? 'Listo' : 'Agregar juegos'}</span>
          </button>

          {tab === 'personal' && personalItems.length > 0 && (
            <button
              type="button"
              onClick={onClearMyWishlist}
              className="text-xs font-semibold text-rose-600 transition active:opacity-70"
            >
              Limpiar la mía
            </button>
          )}
        </div>

        {showPicker && (
          <section className="divide-y divide-slate-200/70 rounded-2xl border border-white/80 bg-white/84 px-3 backdrop-blur-md">
            {availableToAdd.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                Ya agregaste todos los juegos a tu wishlist.
              </p>
            ) : (
              availableToAdd.map((ride) => (
                <div
                  key={ride.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={ride.imageUrl}
                      alt={ride.name}
                      loading="lazy"
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {ride.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => handleHeartClick(ride.id, event.currentTarget)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 transition active:scale-90"
                    aria-label={`Agregar ${ride.name}`}
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        <section ref={listRef}>
          {activeItems.length === 0 ? (
            <div className="rounded-2xl border border-white/80 bg-white/75 px-5 py-8 text-center backdrop-blur-sm">
              <Heart className="mx-auto mb-2 h-6 w-6 text-rose-400" />
              <p className="text-sm font-semibold text-slate-700">
                {tab === 'group'
                  ? 'Todavía nadie agregó juegos'
                  : 'Todavía no agregaste juegos'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {tab === 'group'
                  ? 'Lo que cada persona sume a su wishlist individual aparece acá con su nombre.'
                  : 'Sumalos desde acá, la Lista o el Mapa.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
              {activeItems.map(({ ride, memberIds, completed, likedByMe }) => (
                <div
                  key={ride.id}
                  data-row-animate
                  className="flex items-center gap-3 py-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRide(ride.id)}
                    className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-200"
                  >
                    <img
                      src={ride.imageUrl}
                      alt={ride.name}
                      loading="lazy"
                      className={`h-full w-full object-cover ${
                        completed ? 'grayscale-0' : 'grayscale opacity-80'
                      }`}
                    />
                    {completed && (
                      <span className="absolute inset-0 flex items-center justify-center bg-teal-600/55 text-white">
                        <Check className="h-5 w-5" strokeWidth={3} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectRide(ride.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={`truncate text-[15px] font-bold ${
                        completed ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {ride.name}
                    </p>
                    {tab === 'group' && (
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {memberIds.map((memberId) => {
                          const member = membersById.get(memberId);
                          if (!member) return null;
                          return (
                            <span
                              key={memberId}
                              className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-2xs"
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: member.color }}
                              />
                              <span>{member.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onNavigateToRide(ride.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs transition active:scale-90"
                      aria-label={`Guiarme a ${ride.name}`}
                      title="Guiarme en el mapa"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(event) => handleHeartClick(ride.id, event.currentTarget)}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-90 ${
                        likedByMe
                          ? 'bg-rose-500 text-white'
                          : 'bg-white text-slate-400 shadow-xs'
                      }`}
                      aria-label={likedByMe ? 'Quitar de mi wishlist' : 'Sumar a mi wishlist'}
                    >
                      <Heart className={`h-4 w-4 ${likedByMe ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
