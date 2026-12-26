import { Check, Download, FileText, Heart, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  animateStaggerRows,
  animateSummaryCounters,
  animateViewEnter,
  gsap,
} from '../../animations';
import type { Member, ParkStatusResponse, RideDefinition, TripState } from '../../types';
import {
  computePersonalSummary,
  formatTime,
  type RideStats,
  type TripSummary,
} from '../../utils/tripAnalytics';

interface TripSummaryViewProps {
  readonly rides: readonly RideDefinition[];
  readonly statsMap: ReadonlyMap<string, RideStats>;
  readonly tripState: TripState;
  readonly summary: TripSummary;
  readonly isCreator: boolean;
  readonly currentUserId: string;
  readonly wishlistEnabled: boolean;
  readonly parkStatus: ParkStatusResponse;
  readonly isRefreshingStatus: boolean;
  readonly onRefreshStatus: () => void;
  readonly onToggleWishlistEnabled: () => void;
  readonly onClearMyWishlist: () => void;
  readonly onGenerateReport: () => void;
  readonly onOpenWrapped: () => void;
  readonly onExportBackup: () => void;
  readonly onSelectRide: (rideId: string) => void;
}

type SummaryMode = 'group' | 'personal';

export function TripSummaryView({
  rides,
  statsMap,
  tripState,
  summary,
  isCreator,
  currentUserId,
  wishlistEnabled,
  parkStatus,
  isRefreshingStatus,
  onRefreshStatus,
  onToggleWishlistEnabled,
  onClearMyWishlist,
  onGenerateReport,
  onOpenWrapped,
  onExportBackup,
  onSelectRide,
}: TripSummaryViewProps): React.JSX.Element {
  const [mode, setMode] = useState<SummaryMode>('group');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(currentUserId);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const selectedMember: Member = useMemo(() => {
    return (
      tripState.members.find((m) => m.id === selectedMemberId) ??
      tripState.members[0] ?? {
        id: currentUserId,
        name: 'Vos',
        color: '#0EA5A4',
      }
    );
  }, [tripState.members, selectedMemberId, currentUserId]);

  const personal = useMemo(
    () => computePersonalSummary(rides, statsMap, tripState, selectedMember),
    [rides, statsMap, tripState, selectedMember],
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateViewEnter(containerRef.current);
      animateSummaryCounters(containerRef.current);
      animateStaggerRows(timelineRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [mode, selectedMemberId, summary.totalRidesCount, tripState.reportGeneratedAt]);

  const adrenalinaPct =
    summary.adrenalinaTotal > 0
      ? Math.round((summary.adrenalinaVisited / summary.adrenalinaTotal) * 100)
      : 0;
  const familiarPct =
    summary.familiarTotal > 0
      ? Math.round((summary.familiarVisited / summary.familiarTotal) * 100)
      : 0;

  const activeWishlist = mode === 'group' ? summary.wishlistItems : personal.wishlistItems;
  const activeWishlistDone =
    mode === 'group' ? summary.wishlistCompleted : personal.wishlistCompleted;
  const activeTopRides = mode === 'group' ? summary.topRides : personal.topRides;
  const activeTimeline = mode === 'group' ? summary.timeline : personal.timeline;

  return (
    <main
      ref={containerRef}
      className="h-full w-full overflow-y-auto bg-[#f7f9f8] px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto max-w-md space-y-7">
        <header className="space-y-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
              Parque de la Costa
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              {mode === 'group' ? 'Resumen grupal' : 'Resumen personal'}
            </h1>
          </div>

          <div className="grid grid-cols-2 rounded-full bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => setMode('group')}
              className={`rounded-full py-2 text-xs font-bold transition ${
                mode === 'group'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Grupo
            </button>
            <button
              type="button"
              onClick={() => setMode('personal')}
              className={`rounded-full py-2 text-xs font-bold transition ${
                mode === 'personal'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              Personal
            </button>
          </div>

          {mode === 'personal' && tripState.members.length > 1 && (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {tripState.members.map((member) => {
                const active = member.id === selectedMember.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedMemberId(member.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: member.color }}
                    />
                    <span>{member.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {mode === 'group' ? (
          <section className="grid grid-cols-3 gap-4 border-y border-slate-200/80 py-5">
            <div>
              <p
                data-count-target={summary.uniqueVisitedCount}
                className="tabular-nums-display text-3xl font-bold text-slate-900"
              >
                {summary.uniqueVisitedCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                de {summary.totalCatalogCount} juegos
              </p>
            </div>
            <div>
              <p
                data-count-target={summary.totalRidesCount}
                className="tabular-nums-display text-3xl font-bold text-slate-900"
              >
                {summary.totalRidesCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">subidas</p>
            </div>
            <div>
              {summary.overallAverage !== null ? (
                <p
                  data-count-target={summary.overallAverage}
                  data-count-decimals="1"
                  className="tabular-nums-display text-3xl font-bold text-slate-900"
                >
                  {summary.overallAverage.toFixed(1)}
                </p>
              ) : (
                <p className="tabular-nums-display text-3xl font-bold text-slate-300">
                  0.0
                </p>
              )}
              <p className="mt-0.5 text-xs font-medium text-slate-500">promedio</p>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-3 gap-4 border-y border-slate-200/80 py-5">
            <div>
              <p
                data-count-target={personal.uniqueVisitedCount}
                className="tabular-nums-display text-3xl font-bold text-slate-900"
              >
                {personal.uniqueVisitedCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">juegos</p>
            </div>
            <div>
              <p
                data-count-target={personal.logsCount}
                className="tabular-nums-display text-3xl font-bold text-slate-900"
              >
                {personal.logsCount}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">subidas</p>
            </div>
            <div>
              {personal.averageScore !== null ? (
                <p
                  data-count-target={personal.averageScore}
                  data-count-decimals="1"
                  className="tabular-nums-display text-3xl font-bold text-slate-900"
                >
                  {personal.averageScore.toFixed(1)}
                </p>
              ) : (
                <p className="tabular-nums-display text-3xl font-bold text-slate-300">
                  0.0
                </p>
              )}
              <p className="mt-0.5 text-xs font-medium text-slate-500">tu prom.</p>
            </div>
          </section>
        )}

        {mode === 'group' && (
          <section className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-orange-600">Adrenalina</span>
                <span className="tabular-nums-display text-slate-600">
                  {summary.adrenalinaVisited}/{summary.adrenalinaTotal}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  data-progress-width={`${adrenalinaPct}%`}
                  className="h-full rounded-full bg-orange-500"
                  style={{ width: `${adrenalinaPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-teal-700">Familiares</span>
                <span className="tabular-nums-display text-slate-600">
                  {summary.familiarVisited}/{summary.familiarTotal}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  data-progress-width={`${familiarPct}%`}
                  className="h-full rounded-full bg-teal-600"
                  style={{ width: `${familiarPct}%` }}
                />
              </div>
            </div>
          </section>
        )}

        {wishlistEnabled && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
                <Heart className="h-3.5 w-3.5 text-rose-500" />
                <span>{mode === 'group' ? 'Wishlist del grupo' : 'Tu wishlist'}</span>
              </h2>
              <div className="flex items-center gap-3">
                {activeWishlist.length > 0 && (
                  <span className="tabular-nums-display text-xs font-bold text-slate-600">
                    {activeWishlistDone}/{activeWishlist.length}
                  </span>
                )}
                {mode === 'personal' &&
                  selectedMember.id === currentUserId &&
                  personal.wishlistItems.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearMyWishlist}
                      className="text-[11px] font-semibold text-rose-600"
                    >
                      Limpiar
                    </button>
                  )}
              </div>
            </div>

            {activeWishlist.length === 0 ? (
              <p className="text-sm text-slate-500">
                Tocá el corazón en cualquier juego para sumarlo a la wishlist.
              </p>
            ) : (
              <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
                {activeWishlist.map((item) => (
                  <button
                    key={item.ride.id}
                    type="button"
                    onClick={() => onSelectRide(item.ride.id)}
                    className="flex w-full items-center justify-between py-2.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          item.completed
                            ? 'bg-teal-600 text-white'
                            : 'border border-slate-300 bg-white'
                        }`}
                      >
                        {item.completed && <Check className="h-3 w-3" />}
                      </span>
                      <span
                        className={`truncate text-sm font-semibold ${
                          item.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {item.ride.name}
                      </span>
                    </div>
                    {mode === 'group' && item.count > 1 && (
                      <span className="tabular-nums-display text-xs font-bold text-rose-500">
                        {item.count}x
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTopRides.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
              Mejor puntuados
            </h2>
            <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
              {activeTopRides.map((item, idx) => (
                <button
                  key={item.ride.id}
                  type="button"
                  onClick={() => onSelectRide(item.ride.id)}
                  className="flex w-full items-center gap-3 py-3 text-left transition active:opacity-70"
                >
                  <span className="tabular-nums-display w-5 text-sm font-bold text-slate-400">
                    {idx + 1}
                  </span>
                  <img
                    src={item.ride.imageUrl}
                    alt={item.ride.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <span className="flex-1 truncate text-sm font-bold text-slate-900">
                    {item.ride.name}
                  </span>
                  <span className="tabular-nums-display text-base font-bold text-slate-900">
                    {item.score.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {mode === 'group' && summary.highlights.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
              Destacados del grupo
            </h2>
            <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
              {summary.highlights.map((highlight) => (
                <div
                  key={highlight.label}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">{highlight.label}</p>
                    <p className="font-bold text-slate-900">{highlight.member.name}</p>
                  </div>
                  <span className="tabular-nums-display text-base font-bold text-slate-900">
                    {highlight.detail}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {mode === 'group' && (
          <section className="space-y-3 border-y border-slate-200/80 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  Informe final del día
                </h2>
              </div>
              {tripState.reportGeneratedAt && (
                <span className="tabular-nums-display text-[11px] font-semibold text-teal-700">
                  Listo · {formatTime(tripState.reportGeneratedAt)}
                </span>
              )}
            </div>

            {tripState.reportGeneratedAt ? (
              <p className="text-xs text-slate-600">
                Cerraron el día con{' '}
                <strong className="text-slate-900">
                  {summary.uniqueVisitedCount} juegos
                </strong>{' '}
                y{' '}
                <strong className="text-slate-900">
                  {summary.totalRidesCount} subidas
                </strong>
                {summary.mostRepeated
                  ? `, repitiendo ${summary.mostRepeated.ride.name} (${summary.mostRepeated.visitCount}x)`
                  : ''}
                .
                {summary.wishlistItems.length > 0
                  ? ` Completaron ${summary.wishlistCompleted}/${summary.wishlistItems.length} de la wishlist.`
                  : ''}
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                {isCreator
                  ? 'Como organizador podés generar el cierre oficial para que todo el grupo lo vea.'
                  : 'Cuando el organizador cierre la excursión vas a ver el informe acá.'}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenWrapped}
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ver Wrapped</span>
              </button>
              {isCreator && (
                <button
                  type="button"
                  onClick={onGenerateReport}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white transition active:scale-95"
                >
                  {tripState.reportGeneratedAt ? 'Actualizar informe' : 'Generar informe'}
                </button>
              )}
              <button
                type="button"
                onClick={onExportBackup}
                className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Descargar JSON</span>
              </button>
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
            Línea de tiempo
          </h2>
          {activeTimeline.length === 0 ? (
            <p className="py-3 text-sm text-slate-500">
              Todavía no hay subidas registradas.
            </p>
          ) : (
            <div
              ref={timelineRef}
              className="divide-y divide-slate-200/70 border-t border-slate-200/70"
            >
              {activeTimeline.slice(0, 30).map((entry) => (
                <button
                  key={entry.log.id}
                  data-row-animate
                  type="button"
                  onClick={() => onSelectRide(entry.ride.id)}
                  className="flex w-full items-center justify-between py-2.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="tabular-nums-display shrink-0 text-xs font-semibold text-slate-400">
                      {formatTime(entry.log.timestamp)}
                    </span>
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {entry.ride.name}
                    </span>
                  </div>
                  {entry.member && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: entry.member.color }}
                      title={entry.member.name}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        <footer className="space-y-3 border-t border-slate-200/80 pt-5 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span>Preferencia: Wishlist</span>
            <button
              type="button"
              onClick={onToggleWishlistEnabled}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                wishlistEnabled
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {wishlistEnabled ? 'Activada' : 'Desactivada'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span>
              Estado parque:{' '}
              <strong className="text-slate-700">
                {parkStatus.maintenanceSlugs.length} en mantenimiento
              </strong>
              {' · '}
              {parkStatus.source}
            </span>
            <button
              type="button"
              onClick={onRefreshStatus}
              disabled={isRefreshingStatus}
              className="flex items-center gap-1.5 font-semibold text-slate-900 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshingStatus ? 'animate-spin' : ''}`}
              />
              <span>Actualizar</span>
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
