import {
  ArrowLeft,
  Check,
  Copy,
  Crosshair,
  Layers,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { animatePopoverIn, animateProgressRing, gsap } from '../../animations';
import type { GeoPermissionState, Member, RideFilter } from '../../types';
import { MAP_LAYER_OPTIONS, type MapLayerMode } from './ParkMap';

interface MapHudProps {
  readonly excursionName: string;
  readonly groupCode: string;
  readonly visitedCount: number;
  readonly totalCount: number;
  readonly totalRidesCount: number;
  readonly filter: RideFilter;
  readonly activeMember: Member;
  readonly geoStatus: GeoPermissionState;
  readonly gpsStatusNotice: string | null;
  readonly hasManualPosition: boolean;
  readonly isPlacingPin: boolean;
  readonly navMode: boolean;
  readonly wishlistEnabled: boolean;
  readonly showRestrooms: boolean;
  readonly layerMode: MapLayerMode;
  readonly hudRef: React.RefObject<HTMLDivElement | null>;
  readonly gpsButtonRef: React.RefObject<HTMLButtonElement | null>;
  readonly onFilterChange: (next: RideFilter) => void;
  readonly onOpenMemberSwitcher: () => void;
  readonly onRecenterGps: () => void;
  readonly onTogglePlacePin: () => void;
  readonly onClearManualPosition: () => void;
  readonly onToggleNavMode: () => void;
  readonly onToggleRestrooms: () => void;
  readonly onLayerChange: (next: MapLayerMode) => void;
  readonly onBackToExcursions: () => void;
}

const ALL_FILTER_OPTIONS: readonly { readonly id: RideFilter; readonly label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'adrenalina', label: 'Adrenalina' },
  { id: 'familiar', label: 'Familiares' },
  { id: 'pending', label: 'Pendientes' },
];

const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function MapHud({
  excursionName,
  groupCode,
  visitedCount,
  totalCount,
  totalRidesCount,
  filter,
  activeMember,
  geoStatus,
  gpsStatusNotice,
  hasManualPosition,
  isPlacingPin,
  navMode,
  wishlistEnabled,
  showRestrooms,
  layerMode,
  hudRef,
  gpsButtonRef,
  onFilterChange,
  onOpenMemberSwitcher,
  onRecenterGps,
  onTogglePlacePin,
  onClearManualPosition,
  onToggleNavMode,
  onToggleRestrooms,
  onLayerChange,
  onBackToExcursions,
}: MapHudProps): React.JSX.Element {
  const ringCircleRef = useRef<SVGCircleElement | null>(null);
  const layerPopoverRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [layersOpen, setLayersOpen] = useState<boolean>(false);
  const ratio = totalCount > 0 ? visitedCount / totalCount : 0;

  const filterOptions = wishlistEnabled
    ? ALL_FILTER_OPTIONS
    : ALL_FILTER_OPTIONS.filter((opt) => opt.id !== 'wishlist');

  useEffect(() => {
    animateProgressRing(ringCircleRef.current, RING_CIRCUMFERENCE, ratio);
  }, [ratio]);

  useEffect(() => {
    if (!layersOpen) return;
    const ctx = gsap.context(() => {
      animatePopoverIn(layerPopoverRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [layersOpen]);

  const handleCopyCode = (): void => {
    void navigator.clipboard?.writeText(groupCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <header
        ref={hudRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-[1000] px-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        <div className="pointer-events-auto mx-auto flex max-w-md flex-col gap-2">
          <div className="flex items-center justify-between gap-2 rounded-full border border-white/70 bg-white/88 px-2 py-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.12)] backdrop-blur-xl">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={onBackToExcursions}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition active:scale-90"
                aria-label="Volver a excursiones"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                <svg className="h-9 w-9 -rotate-90" viewBox="0 0 40 40">
                  <circle
                    cx="20"
                    cy="20"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="3.5"
                  />
                  <circle
                    ref={ringCircleRef}
                    cx="20"
                    cy="20"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#0ea5a4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE}
                  />
                </svg>
                <span className="tabular-nums-display absolute text-[11px] font-bold text-slate-900">
                  {visitedCount}
                </span>
              </div>

              <div className="min-w-0 leading-tight">
                <p className="truncate text-[13px] font-bold tracking-tight text-slate-900">
                  {excursionName}
                </p>
                <p className="tabular-nums-display text-[11px] font-medium text-slate-500">
                  {visitedCount}/{totalCount} · {totalRidesCount} subidas
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyCode}
                className="tabular-nums-display flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1.5 text-[10px] font-bold text-slate-700 transition active:scale-95"
                title="Copiar código del grupo"
              >
                <span>{groupCode}</span>
                {copied ? (
                  <Check className="h-3 w-3 text-teal-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenMemberSwitcher}
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white transition active:scale-90"
                style={{ backgroundColor: activeMember.color }}
                aria-label="Cambiar perfil activo"
              >
                {activeMember.name.slice(0, 1).toUpperCase()}
              </button>
            </div>
          </div>

          {isPlacingPin ? (
            <div className="flex items-center justify-between rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md">
              <span>Tocá el mapa donde estás ahora</span>
              <button
                type="button"
                onClick={onTogglePlacePin}
                className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px]"
              >
                <X className="h-3 w-3" />
                <span>Cancelar</span>
              </button>
            </div>
          ) : (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {filterOptions.map((option) => {
                const active = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onFilterChange(option.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      active
                        ? option.id === 'wishlist'
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-slate-900 text-white shadow-sm'
                        : 'border border-white/70 bg-white/86 text-slate-700 backdrop-blur-md'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
              {hasManualPosition && (
                <button
                  type="button"
                  onClick={onClearManualPosition}
                  className="flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm"
                >
                  <span>Pin manual</span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {gpsStatusNotice && !isPlacingPin && (
            <div className="self-start rounded-full border border-white/70 bg-slate-900/82 px-3 py-1 text-[11px] font-medium text-white shadow-sm backdrop-blur-md">
              {gpsStatusNotice}
            </div>
          )}
        </div>
      </header>

      <div className="fixed right-3 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] z-[1000] flex flex-col items-end gap-2">
        <div className="relative flex items-center gap-2">
          {layersOpen && (
            <div
              ref={layerPopoverRef}
              className="flex items-center gap-1 rounded-full border border-white/80 bg-white/94 p-1 shadow-[0_10px_28px_rgba(15,23,42,0.18)] backdrop-blur-xl"
            >
              {MAP_LAYER_OPTIONS.map((option) => {
                const active = layerMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onLayerChange(option.id);
                      setLayersOpen(false);
                    }}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setLayersOpen((prev) => !prev)}
            className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl transition active:scale-90 ${
              layersOpen ? 'bg-slate-900 text-white' : 'bg-white/92 text-slate-800'
            }`}
            aria-label="Elegir capa del mapa"
          >
            <Layers className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleRestrooms}
          className={`tabular-nums-display flex h-11 w-11 items-center justify-center rounded-full border border-white/80 text-[11px] font-bold shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl transition active:scale-90 ${
            showRestrooms ? 'bg-sky-700 text-white' : 'bg-white/92 text-slate-700'
          }`}
          aria-label="Mostrar u ocultar baños"
          title={showRestrooms ? 'Ocultar baños' : 'Mostrar baños'}
        >
          WC
        </button>

        <button
          type="button"
          onClick={onToggleNavMode}
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl transition active:scale-90 ${
            navMode ? 'bg-orange-500 text-white' : 'bg-white/92 text-slate-800'
          }`}
          aria-label={navMode ? 'Salir de modo guía' : 'Activar modo guía'}
          title="Modo guía"
        >
          <Navigation className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onTogglePlacePin}
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl transition active:scale-90 ${
            isPlacingPin || hasManualPosition
              ? 'bg-indigo-600 text-white'
              : 'bg-white/92 text-slate-800'
          }`}
          aria-label="Marcar manualmente dónde estoy"
          title="Marcar dónde estoy"
        >
          <MapPin className="h-4 w-4" />
        </button>

        <button
          ref={gpsButtonRef}
          type="button"
          onClick={onRecenterGps}
          className={`flex h-12 w-12 items-center justify-center rounded-full border border-white/80 shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl transition active:scale-90 ${
            geoStatus === 'active'
              ? 'bg-blue-600 text-white'
              : 'bg-white/92 text-slate-800'
          }`}
          aria-label={geoStatus === 'active' ? 'Centrar en mi ubicación' : 'Activar GPS'}
        >
          {geoStatus === 'requesting' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : geoStatus === 'active' ? (
            <LocateFixed className="h-5 w-5" />
          ) : (
            <Crosshair className="h-5 w-5" />
          )}
        </button>
      </div>
    </>
  );
}
