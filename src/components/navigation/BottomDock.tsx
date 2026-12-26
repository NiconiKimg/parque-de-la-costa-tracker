import { BarChart3, List, Map as MapIcon } from 'lucide-react';
import type { ViewMode } from '../../types';

interface BottomDockProps {
  readonly view: ViewMode;
  readonly dockRef: React.RefObject<HTMLElement | null>;
  readonly onChange: (next: ViewMode) => void;
}

const DOCK_ITEMS: readonly {
  readonly id: ViewMode;
  readonly label: string;
  readonly Icon: typeof MapIcon;
}[] = [
  { id: 'map', label: 'Mapa', Icon: MapIcon },
  { id: 'list', label: 'Lista', Icon: List },
  { id: 'summary', label: 'Resumen', Icon: BarChart3 },
];

export function BottomDock({
  view,
  dockRef,
  onChange,
}: BottomDockProps): React.JSX.Element {
  return (
    <nav
      ref={dockRef}
      className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-1/2 z-[1050] -translate-x-1/2"
      aria-label="Navegación principal"
    >
      <div className="flex items-center gap-1 rounded-full border border-white/80 bg-white/88 p-1.5 shadow-[0_10px_32px_rgba(15,23,42,0.16)] backdrop-blur-xl">
        {DOCK_ITEMS.map(({ id, label, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
