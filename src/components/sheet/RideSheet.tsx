import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Navigation,
  Plus,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animateButtonPress,
  animateCarouselSlide,
  animateCounterBump,
  animateScoreSelect,
  animateSheetClose,
  animateSheetOpen,
  animateUnlockCelebration,
  animateWishlistPop,
  gsap,
} from '../../animations';
import { formatDistance } from '../../services/geoService';
import { findParkRoute } from '../../services/pathfindingService';
import type { Coordinates, Member, RideDefinition, ScoreValue } from '../../types';
import type { RideStats } from '../../utils/tripAnalytics';

interface RideSheetProps {
  readonly ride: RideDefinition | null;
  readonly stats: RideStats | undefined;
  readonly members: readonly Member[];
  readonly activeMember: Member;
  readonly originPosition: Coordinates | null;
  readonly wishlistEnabled: boolean;
  readonly onClose: () => void;
  readonly onNavigate: (rideId: string) => void;
  readonly onIncrement: (rideId: string) => void;
  readonly onDecrement: (rideId: string) => void;
  readonly onRate: (rideId: string, score: ScoreValue, note: string) => void;
  readonly onToggleClosed: (rideId: string) => void;
  readonly onToggleWishlist: (rideId: string) => void;
}

const SCORE_VALUES: readonly ScoreValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SWIPE_THRESHOLD_PX = 40;

export function RideSheet({
  ride,
  stats,
  members,
  activeMember,
  originPosition,
  wishlistEnabled,
  onClose,
  onNavigate,
  onIncrement,
  onDecrement,
  onRate,
  onToggleClosed,
  onToggleWishlist,
}: RideSheetProps): React.JSX.Element | null {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const carouselTrackRef = useRef<HTMLDivElement | null>(null);
  const pulseRingRef = useRef<HTMLSpanElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const plusBtnRef = useRef<HTMLButtonElement | null>(null);
  const minusBtnRef = useRef<HTMLButtonElement | null>(null);
  const wishBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevVisitRef = useRef<number>(0);
  const touchStartXRef = useRef<number | null>(null);

  const activeRating = stats?.ratings.find((r) => r.memberId === activeMember.id);
  const [noteDraft, setNoteDraft] = useState<string>(activeRating?.note ?? '');
  const [slideIndex, setSlideIndex] = useState<number>(0);

  useEffect(() => {
    setNoteDraft(activeRating?.note ?? '');
  }, [ride?.id, activeMember.id, activeRating?.note]);

  useEffect(() => {
    setSlideIndex(0);
    if (carouselTrackRef.current) {
      gsap.set(carouselTrackRef.current, { xPercent: 0 });
    }
  }, [ride?.id]);

  useEffect(() => {
    if (!ride) return;
    prevVisitRef.current = stats?.visitCount ?? 0;
    const ctx = gsap.context(() => {
      animateSheetOpen(backdropRef.current, sheetRef.current);
    });
    return () => {
      ctx.revert();
    };
    // Solo dispara animacion al abrir/cambiar de juego
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ride?.id]);

  useEffect(() => {
    animateCarouselSlide(carouselTrackRef.current, slideIndex);
  }, [slideIndex]);

  const handleClose = useCallback((): void => {
    animateSheetClose(backdropRef.current, sheetRef.current, onClose);
  }, [onClose]);

  if (!ride) return null;

  const images = ride.images.length > 0 ? ride.images : [ride.imageUrl];
  const visits = stats?.visitCount ?? 0;
  const isVisited = visits > 0;
  const availability = stats?.availability ?? 'open';
  const wishIds = stats?.wishlistMemberIds ?? [];
  const isWishlistedByMe = wishIds.includes(activeMember.id);
  const route = originPosition
    ? findParkRoute(originPosition, ride.coordinates)
    : null;
  const isManualClosed = availability === 'manual_closed';

  const goPrevSlide = (): void => {
    setSlideIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goNextSlide = (): void => {
    setSlideIndex((prev) => (prev + 1) % images.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>): void => {
    const touch = event.touches[0];
    if (touch) {
      touchStartXRef.current = touch.clientX;
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>): void => {
    const startX = touchStartXRef.current;
    const touch = event.changedTouches[0];
    touchStartXRef.current = null;
    if (startX === null || !touch || images.length <= 1) return;
    const delta = touch.clientX - startX;
    if (delta <= -SWIPE_THRESHOLD_PX) {
      goNextSlide();
    } else if (delta >= SWIPE_THRESHOLD_PX) {
      goPrevSlide();
    }
  };

  const handleIncrement = (): void => {
    animateButtonPress(plusBtnRef.current);
    animateCounterBump(countRef.current, 'up');
    if (prevVisitRef.current === 0) {
      animateUnlockCelebration(carouselTrackRef.current, pulseRingRef.current);
    }
    prevVisitRef.current = visits + 1;
    onIncrement(ride.id);
  };

  const handleDecrement = (): void => {
    if (visits <= 0) return;
    animateButtonPress(minusBtnRef.current);
    animateCounterBump(countRef.current, 'down');
    prevVisitRef.current = Math.max(0, visits - 1);
    onDecrement(ride.id);
  };

  const handleWishlistClick = (): void => {
    animateWishlistPop(wishBtnRef.current);
    onToggleWishlist(ride.id);
  };

  const handleScoreClick = (score: ScoreValue, el: HTMLButtonElement | null): void => {
    animateScoreSelect(el);
    onRate(ride.id, score, noteDraft);
  };

  const handleNoteBlur = (): void => {
    if (!activeRating) return;
    if (noteDraft.trim() !== activeRating.note) {
      onRate(ride.id, activeRating.score, noteDraft);
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-end justify-center">
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-slate-950/38 backdrop-blur-[2px]"
      />

      <section
        ref={sheetRef}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-t-[28px] bg-white pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-16px_48px_rgba(15,23,42,0.24)]"
        role="dialog"
        aria-label={ride.name}
      >
        <div
          className="relative h-52 w-full overflow-hidden bg-slate-200 select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            ref={carouselTrackRef}
            className="flex h-full w-full"
          >
            {images.map((src, idx) => (
              <img
                key={`${ride.id}-${idx}`}
                src={src}
                alt={`${ride.name} foto ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                draggable={false}
                className={`h-full w-full shrink-0 object-cover transition-[filter] duration-500 ${
                  isVisited ? 'grayscale-0 saturate-[1.08]' : 'grayscale opacity-88'
                }`}
              />
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/84 via-slate-950/18 to-slate-950/24" />
          <span
            ref={pulseRingRef}
            className="pointer-events-none absolute right-10 bottom-12 h-16 w-16 rounded-full border-4 border-white/80 opacity-0"
          />

          <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
            {wishlistEnabled && (
              <button
                ref={wishBtnRef}
                type="button"
                onClick={handleWishlistClick}
                className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition active:scale-90 ${
                  isWishlistedByMe
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-950/45 text-white'
                }`}
                aria-label={isWishlistedByMe ? 'Quitar de wishlist' : 'Agregar a wishlist'}
              >
                <Heart className={`h-4 w-4 ${isWishlistedByMe ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/45 text-white backdrop-blur-md transition active:scale-90"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrevSlide}
                className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/40 text-white backdrop-blur-sm transition active:scale-90"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextSlide}
                className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/40 text-white backdrop-blur-sm transition active:scale-90"
                aria-label="Foto siguiente"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full bg-slate-950/45 px-2.5 py-1 backdrop-blur-md">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === slideIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <div>
              <div className="mb-1 flex items-center gap-1.5">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase ${
                    ride.category === 'adrenalina' ? 'bg-orange-500' : 'bg-teal-600'
                  }`}
                >
                  {ride.category === 'adrenalina' ? 'Adrenalina' : 'Familiar'}
                </span>
                {wishlistEnabled && wishIds.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Heart className="h-2.5 w-2.5 fill-current" />
                    {wishIds.length}
                  </span>
                )}
              </div>
              <h2 className="text-xl leading-tight font-extrabold tracking-tight text-white">
                {ride.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(ride.id);
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-sm transition active:scale-95"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>
                {route
                  ? `${formatDistance(route.distanceMeters)} · ${route.walkingMinutes} min`
                  : 'Guiarme'}
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-4 px-5 pt-4">
          {availability !== 'open' && (
            <div
              data-sheet-stagger
              className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                {availability === 'maintenance'
                  ? 'Figura en mantenimiento en la web oficial.'
                  : availability === 'friday_closed'
                    ? 'No disponible los viernes según el parque.'
                    : 'Marcado como cerrado hoy por el grupo.'}
              </span>
            </div>
          )}

          <div
            data-sheet-stagger
            className="flex items-center justify-between border-b border-slate-100 pb-4"
          >
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Subidas
              </p>
              <div className="flex items-baseline gap-2">
                <span
                  ref={countRef}
                  className="tabular-nums-display inline-block text-3xl font-bold text-slate-900"
                >
                  {visits}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {visits === 0 ? 'Sin visitar' : visits === 1 ? 'vez' : 'veces'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                ref={minusBtnRef}
                type="button"
                onClick={handleDecrement}
                disabled={visits === 0}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition active:scale-90 disabled:opacity-30"
                aria-label="Restar subida"
              >
                <Minus className="h-5 w-5" />
              </button>
              <button
                ref={plusBtnRef}
                type="button"
                onClick={handleIncrement}
                className="flex h-11 items-center gap-1.5 rounded-full bg-slate-900 px-4 text-sm font-bold text-white shadow-sm transition active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>Subida</span>
              </button>
            </div>
          </div>

          <div data-sheet-stagger className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Tu puntaje ({activeMember.name})
              </p>
              {stats?.averageScore !== null && stats?.averageScore !== undefined && (
                <p className="tabular-nums-display text-xs font-bold text-slate-700">
                  Prom. {stats.averageScore.toFixed(1)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-10 gap-1">
              {SCORE_VALUES.map((score) => {
                const selected = activeRating?.score === score;
                return (
                  <button
                    key={score}
                    type="button"
                    onClick={(event) => handleScoreClick(score, event.currentTarget)}
                    className={`tabular-nums-display flex h-9 items-center justify-center rounded-lg text-xs font-bold transition ${
                      selected
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {score}
                  </button>
                );
              })}
            </div>

            {stats && stats.ratings.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {stats.ratings.map((rating) => {
                  const member = members.find((m) => m.id === rating.memberId);
                  if (!member) return null;
                  return (
                    <div key={rating.memberId} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: member.color }}
                      >
                        {member.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="font-semibold text-slate-700">{member.name}</span>
                      <span className="tabular-nums-display font-bold text-slate-900">
                        {rating.score}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div data-sheet-stagger className="space-y-3 border-t border-slate-100 pt-3">
            <input
              type="text"
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              onBlur={handleNoteBlur}
              placeholder="Nota breve opcional..."
              maxLength={100}
              className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-2 focus:outline-slate-900"
            />

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => onToggleClosed(ride.id)}
                className={`font-semibold transition ${
                  isManualClosed ? 'text-amber-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {isManualClosed ? 'Marcar como abierto' : 'Marcar como cerrado hoy'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(ride.id);
                }}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4"
              >
                Ver ruta en el mapa
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
