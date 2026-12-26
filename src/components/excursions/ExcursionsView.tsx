import { Check, ChevronRight, Copy, LogOut, Plus, Trash2, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { animateExcursionsEntrance, gsap } from '../../animations';
import type { AuthUser, ExcursionSummary } from '../../types';
import { AmbientBackdrop } from '../ui/AmbientBackdrop';

interface ExcursionsViewProps {
  readonly user: AuthUser;
  readonly excursions: readonly ExcursionSummary[];
  readonly totalRidesCatalog: number;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly onClearError: () => void;
  readonly onCreate: (name: string, date: string) => Promise<void>;
  readonly onJoin: (code: string) => Promise<void>;
  readonly onOpen: (excursionId: string) => void;
  readonly onDelete: (excursionId: string) => Promise<void>;
  readonly onSignOut: () => void;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ExcursionsView({
  user,
  excursions,
  totalRidesCatalog,
  isLoading,
  error,
  onClearError,
  onCreate,
  onJoin,
  onOpen,
  onDelete,
  onSignOut,
}: ExcursionsViewProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [joinCode, setJoinCode] = useState<string>('');
  const [showCreate, setShowCreate] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newDate, setNewDate] = useState<string>(getTodayIso);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateExcursionsEntrance(containerRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [excursions.length]);

  const handleJoinSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!joinCode.trim()) return;
    setIsBusy(true);
    try {
      await onJoin(joinCode);
      setJoinCode('');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setIsBusy(true);
    try {
      await onCreate(newName || 'Salida al Parque', newDate);
      setNewName('');
      setShowCreate(false);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyCode = (code: string, event: React.MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    void navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1500);
  };

  const handleConfirmDelete = async (
    excursionId: string,
    event: React.MouseEvent<HTMLButtonElement>,
  ): Promise<void> => {
    event.stopPropagation();
    setIsBusy(true);
    try {
      await onDelete(excursionId);
      setConfirmDeleteId(null);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main className="relative h-full w-full overflow-y-auto bg-[#f7f9f8]">
      <AmbientBackdrop tone="teal" />
      <div
        ref={containerRef}
        className="relative z-10 mx-auto max-w-md space-y-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
      >
        <header data-excursion-animate className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="text-xs font-medium text-slate-500">Hola,</p>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {user.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-1.5 rounded-full bg-slate-200/80 px-3 py-1.5 text-xs font-semibold text-slate-700 transition active:scale-95"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Salir</span>
          </button>
        </header>

        <section data-excursion-animate className="space-y-3 border-y border-slate-200/80 py-4">
          <p className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
            Unirme con código de grupo
          </p>
          <form onSubmit={(event) => void handleJoinSubmit(event)} className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(event) => {
                onClearError();
                setJoinCode(event.target.value.toUpperCase());
              }}
              placeholder="Ej: A7K9P2"
              maxLength={8}
              className="tabular-nums-display flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold tracking-widest text-slate-900 uppercase placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isBusy || joinCode.trim().length < 4}
              className="rounded-full bg-slate-900 px-5 text-xs font-bold text-white transition active:scale-95 disabled:opacity-40"
            >
              Unirme
            </button>
          </form>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
        </section>

        <section data-excursion-animate className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-bold tracking-[0.12em] text-slate-400 uppercase">
              Mis excursiones
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate((prev) => !prev)}
              className="flex items-center gap-1 rounded-full bg-teal-600 px-3 py-1.5 text-xs font-bold text-white transition active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nueva</span>
            </button>
          </div>

          {showCreate && (
            <form
              onSubmit={(event) => void handleCreateSubmit(event)}
              className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <input
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="Nombre (ej: Sábado en el Parque)"
                maxLength={40}
                className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-slate-900"
              />
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={newDate}
                  onChange={(event) => setNewDate(event.target.value)}
                  className="flex-1 rounded-xl bg-slate-100 px-3.5 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-slate-900"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition active:scale-95"
                >
                  Crear
                </button>
              </div>
            </form>
          )}

          {isLoading ? (
            <p className="py-6 text-sm text-slate-500">Cargando excursiones...</p>
          ) : excursions.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              Todavía no tenés excursiones. Creá una nueva o ingresá el código de tus amigos.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
              {excursions.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpen(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') onOpen(item.id);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left transition active:opacity-70"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[15px] font-bold text-slate-900">
                        {item.name}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="tabular-nums-display">{item.date}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {item.members.length}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums-display">
                        {item.visitedCount}/{totalRidesCatalog}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {confirmDeleteId === item.id ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={(event) => void handleConfirmDelete(item.id, event)}
                          className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Borrar
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                        >
                          No
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={(event) => handleCopyCode(item.code, event)}
                          className="tabular-nums-display flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                          title="Copiar código"
                        >
                          <span>{item.code}</span>
                          {copiedCode === item.code ? (
                            <Check className="h-3 w-3 text-teal-700" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setConfirmDeleteId(item.id);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Eliminar ${item.name}`}
                          title={item.createdBy === user.id ? 'Eliminar excursión' : 'Salir de la excursión'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </>
                    )}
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
