import { BarChart3, Heart, List, Map as MapIcon } from 'lucide-react';
import { animateDockPulse } from '../../animations';
import type { ViewMode } from '../../types';

interface BottomDockProps {
  readonly view: ViewMode;
  readonly wishlistEnabled: boolean;
  readonly dockRef: React.RefObject<HTMLElement | null>;
  readonly onChange: (next: ViewMode) => void;
}

const ALL_DOCK_ITEMS: readonly {
  readonly id: ViewMode;
  readonly label: string;
  readonly Icon: typeof MapIcon;
}[] = [
  { id: 'map', label: 'Mapa', Icon: MapIcon },
  { id: 'list', label: 'Lista', Icon: List },
  { id: 'wishlist', label: 'Wishlist', Icon: Heart },
  { id: 'summary', label: 'Resumen', Icon: BarChart3 },
];

export function BottomDock({
  view,
  wishlistEnabled,
  dockRef,
  onChange,
}: BottomDockProps): React.JSX.Element {
  const items = wishlistEnabled
    ? ALL_DOCK_ITEMS
    : ALL_DOCK_ITEMS.filter((item) => item.id !== 'wishlist');

  return (
    <nav
      ref={dockRef}
      className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-[1050] -translate-x-1/2"
      aria-label="Navegación principal"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-white/80 bg-white/90 p-1.5 shadow-[0_10px_32px_rgba(15,23,42,0.16)] backdrop-blur-xl">
        {items.map(({ id, label, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={(event) => {
                animateDockPulse(event.currentTarget);
                onChange(id);
              }}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                active
                  ? id === 'wishlist'
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${active && id === 'wishlist' ? 'fill-current' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
