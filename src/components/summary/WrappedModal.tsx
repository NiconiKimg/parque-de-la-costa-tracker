import { ChevronLeft, ChevronRight, Download, Share2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animateWrappedOpen,
  animateWrappedProgressBar,
  animateWrappedSlideIn,
  gsap,
} from '../../animations';
import type { TripSummary } from '../../utils/tripAnalytics';
import {
  downloadWrappedImage,
  renderWrappedCanvasBlob,
} from '../../utils/wrappedImageExporter';
import { BrandLogo } from '../brand/BrandLogo';

interface WrappedModalProps {
  readonly isOpen: boolean;
  readonly excursionName: string;
  readonly date: string;
  readonly summary: TripSummary;
  readonly wishlistEnabled: boolean;
  readonly onClose: () => void;
}

const SLIDE_COUNT = 4;
const SLIDE_DURATION_SEC = 5.5;

export function WrappedModal({
  isOpen,
  excursionName,
  date,
  summary,
  wishlistEnabled,
  onClose,
}: WrappedModalProps): React.JSX.Element | null {
  const [slide, setSlide] = useState<number>(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slideRef = useRef<HTMLDivElement | null>(null);
  const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const goNext = useCallback((): void => {
    setDirection('next');
    setSlide((prev) => (prev < SLIDE_COUNT - 1 ? prev + 1 : prev));
  }, []);

  const goPrev = useCallback((): void => {
    setDirection('prev');
    setSlide((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setSlide(0);
    setDirection('next');
    const ctx = gsap.context(() => {
      animateWrappedOpen(backdropRef.current, stageRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const ctx = gsap.context(() => {
      animateWrappedSlideIn(slideRef.current, direction);
    });
    return () => {
      ctx.revert();
    };
  }, [isOpen, slide, direction]);

  useEffect(() => {
    if (!isOpen) return;
    const activeBar = progressRefs.current[slide] ?? null;
    if (slide >= SLIDE_COUNT - 1) {
      if (activeBar) gsap.set(activeBar, { scaleX: 1 });
      return;
    }
    const tween = animateWrappedProgressBar(activeBar, SLIDE_DURATION_SEC, () => {
      goNext();
    });
    return () => {
      tween?.kill();
    };
  }, [isOpen, slide, goNext]);

  if (!isOpen) return null;

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleDownload = async (): Promise<void> => {
    setIsExporting(true);
    try {
      await downloadWrappedImage({ excursionName, date, summary, wishlistEnabled });
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async (): Promise<void> => {
    setIsExporting(true);
    try {
      const blob = await renderWrappedCanvasBlob({
        excursionName,
        date,
        summary,
        wishlistEnabled,
      });
      const file = new File([blob], `parque-de-la-costa-${date}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: excursionName,
        });
      } else {
        await downloadWrappedImage({ excursionName, date, summary, wishlistEnabled });
      }
    } catch {
      // Usuario cancelo el share sheet
    } finally {
      setIsExporting(false);
    }
  };

  const handleStageTap = (event: React.MouseEvent<HTMLDivElement>): void => {
    const target = event.target as HTMLElement;
    if (target.closest('button, a')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    if (clickX < rect.width * 0.35) {
      goPrev();
    } else if (clickX > rect.width * 0.65) {
      goNext();
    }
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[1500] flex items-center justify-center bg-slate-950/88 sm:p-6 sm:backdrop-blur-md"
      role="dialog"
      aria-label="Resumen animado del día"
    >
      <button
        type="button"
        onClick={goPrev}
        disabled={slide === 0}
        className="mr-4 hidden h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/20 disabled:opacity-20 sm:flex"
        aria-label="Anterior"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div
        ref={stageRef}
        onClick={handleStageTap}
        className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#0B1220] via-[#0F2537] to-[#0A333A] text-white sm:h-[min(90dvh,780px)] sm:w-auto sm:aspect-[9/16] sm:rounded-[32px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-400/25 blur-3xl" />

        <header className="relative z-20 flex flex-col gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="grid grid-cols-4 gap-1.5">
            {Array.from({ length: SLIDE_COUNT }).map((_, index) => (
              <div
                key={index}
                className="h-1 overflow-hidden rounded-full bg-white/22"
              >
                <span
                  ref={(el) => {
                    progressRefs.current[index] = el;
                  }}
                  className="block h-full w-full origin-left bg-white"
                  style={{
                    transform: index < slide ? 'scaleX(1)' : 'scaleX(0)',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrandLogo size={26} className="rounded-[7px]" />
              <span className="truncate text-xs font-bold text-white/85">
                {excursionName}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-md transition active:scale-90"
              aria-label="Cerrar resumen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div
          ref={slideRef}
          className="relative z-10 flex flex-1 flex-col justify-center px-7 pb-[max(2rem,env(safe-area-inset-bottom))]"
        >
          {slide === 0 && (
            <div className="space-y-6 text-center">
              <p
                data-wrapped-item
                className="text-xs font-bold tracking-[0.2em] text-teal-300 uppercase"
              >
                {date}
              </p>
              <h2
                data-wrapped-item
                className="text-3xl font-extrabold tracking-tight"
              >
                Así vivieron el día
              </h2>
              <div data-wrapped-item className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-3xl bg-white/8 px-4 py-6 backdrop-blur-sm">
                  <p
                    data-wrapped-count={summary.uniqueVisitedCount}
                    className="tabular-nums-display text-5xl font-bold text-white"
                  >
                    {summary.uniqueVisitedCount}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-white/65">
                    juegos distintos
                  </p>
                </div>
                <div className="rounded-3xl bg-white/8 px-4 py-6 backdrop-blur-sm">
                  <p
                    data-wrapped-count={summary.totalRidesCount}
                    className="tabular-nums-display text-5xl font-bold text-orange-400"
                  >
                    {summary.totalRidesCount}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-white/65">
                    subidas totales
                  </p>
                </div>
              </div>
              {summary.overallAverage !== null && (
                <p data-wrapped-item className="pt-2 text-sm font-semibold text-teal-200">
                  Promedio general:{' '}
                  <span
                    data-wrapped-count={summary.overallAverage}
                    data-wrapped-decimals="1"
                    className="tabular-nums-display text-lg font-bold text-white"
                  >
                    {summary.overallAverage.toFixed(1)}
                  </span>
                </p>
              )}
            </div>
          )}

          {slide === 1 && (
            <div className="space-y-5">
              <div data-wrapped-item className="text-center">
                <p className="text-xs font-bold tracking-[0.2em] text-orange-300 uppercase">
                  Podio
                </p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight">
                  Los favoritos
                </h2>
              </div>

              {summary.topRides.length === 0 ? (
                <p data-wrapped-item className="text-center text-sm text-white/70">
                  Todavía no puntuaron ningún juego para armar el podio.
                </p>
              ) : (
                <div className="space-y-3 pt-2">
                  {summary.topRides.map((item, idx) => (
                    <div
                      key={item.ride.id}
                      data-wrapped-item
                      className={`flex items-center gap-3.5 rounded-2xl p-3 ${
                        idx === 0 ? 'bg-orange-500/24' : 'bg-white/8'
                      }`}
                    >
                      <span className="tabular-nums-display w-6 text-center text-lg font-bold text-amber-300">
                        {idx + 1}
                      </span>
                      <img
                        src={item.ride.imageUrl}
                        alt={item.ride.name}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <span className="flex-1 truncate text-base font-bold">
                        {item.ride.name}
                      </span>
                      <span className="tabular-nums-display text-xl font-bold text-teal-300">
                        {item.score.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {slide === 2 && (
            <div className="space-y-6">
              <div data-wrapped-item className="text-center">
                <p className="text-xs font-bold tracking-[0.2em] text-teal-300 uppercase">
                  Momentos
                </p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight">
                  Destacados
                </h2>
              </div>

              {summary.mostRepeated && (
                <div
                  data-wrapped-item
                  className="rounded-3xl bg-teal-400/14 p-5 text-center"
                >
                  <p className="text-[11px] font-bold tracking-[0.16em] text-teal-200 uppercase">
                    Más repetido
                  </p>
                  <p className="mt-1 text-2xl font-extrabold">
                    {summary.mostRepeated.ride.name}
                  </p>
                  <p className="tabular-nums-display mt-1 text-3xl font-bold text-amber-300">
                    x{summary.mostRepeated.visitCount}
                  </p>
                </div>
              )}

              {summary.highlights.length > 0 && (
                <div className="divide-y divide-white/12">
                  {summary.highlights.map((item) => (
                    <div
                      key={item.label}
                      data-wrapped-item
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <p className="text-xs text-white/60">{item.label}</p>
                        <p className="text-base font-bold">{item.member.name}</p>
                      </div>
                      <span className="tabular-nums-display text-xl font-bold text-orange-300">
                        {item.detail}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {wishlistEnabled && summary.wishlistItems.length > 0 && (
                <p data-wrapped-item className="text-center text-sm font-semibold text-white/80">
                  Wishlist completada: {summary.wishlistCompleted}/{summary.wishlistItems.length}
                </p>
              )}
            </div>
          )}

          {slide === 3 && (
            <div className="space-y-6 text-center">
              <div data-wrapped-item className="flex justify-center">
                <BrandLogo size={68} className="rounded-[18px]" />
              </div>

              <div data-wrapped-item className="space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Tu tarjeta lista
                </h2>
                <p className="text-sm text-white/70">
                  Guardá la imagen vertical en alta resolución para compartir con tu grupo.
                </p>
              </div>

              <div
                data-wrapped-item
                className="rounded-3xl bg-white/8 p-4 text-left backdrop-blur-sm"
              >
                <p className="text-[10px] font-bold tracking-[0.16em] text-teal-300 uppercase">
                  {date}
                </p>
                <p className="mt-1 text-lg font-extrabold">{excursionName}</p>
                <p className="tabular-nums-display mt-2 text-xs text-white/75">
                  {summary.uniqueVisitedCount} juegos · {summary.totalRidesCount} subidas
                  {summary.overallAverage !== null
                    ? ` · Prom. ${summary.overallAverage.toFixed(1)}`
                    : ''}
                </p>
              </div>

              <div data-wrapped-item className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleDownload()}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-slate-900 transition active:scale-[0.98] disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{isExporting ? 'Generando...' : 'Descargar imagen'}</span>
                </button>

                {canNativeShare && (
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleShare()}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white/14 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-60"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Compartir</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={goNext}
        disabled={slide === SLIDE_COUNT - 1}
        className="ml-4 hidden h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/20 disabled:opacity-20 sm:flex"
        aria-label="Siguiente"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
