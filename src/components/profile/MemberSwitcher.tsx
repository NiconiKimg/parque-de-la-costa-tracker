import { Check, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { animateSheetClose, animateSheetOpen, gsap } from '../../animations';
import type { Member } from '../../types';

interface MemberSwitcherProps {
  readonly isOpen: boolean;
  readonly members: readonly Member[];
  readonly activeMemberId: string;
  readonly onClose: () => void;
  readonly onSelect: (memberId: string) => void;
  readonly onAdd: (name: string) => void;
  readonly onRename: (memberId: string, name: string) => void;
  readonly onRemove: (memberId: string) => void;
}

export function MemberSwitcher({
  isOpen,
  members,
  activeMemberId,
  onClose,
  onSelect,
  onAdd,
  onRename,
  onRemove,
}: MemberSwitcherProps): React.JSX.Element | null {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [newName, setNewName] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    const ctx = gsap.context(() => {
      animateSheetOpen(backdropRef.current, sheetRef.current);
    });
    return () => {
      ctx.revert();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = (): void => {
    animateSheetClose(backdropRef.current, sheetRef.current, onClose);
  };

  const handleAddSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!newName.trim()) return;
    onAdd(newName);
    setNewName('');
  };

  const commitRename = (memberId: string): void => {
    if (editingName.trim()) {
      onRename(memberId, editingName);
    }
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div className="fixed inset-0 z-[1300] flex items-end justify-center">
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-slate-950/36 backdrop-blur-[2px]"
      />
      <section
        ref={sheetRef}
        className="relative z-10 w-full max-w-md rounded-t-[28px] bg-white px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-16px_48px_rgba(15,23,42,0.22)]"
        role="dialog"
        aria-label="Perfiles del grupo"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">¿Quién puntúa?</h2>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {members.map((member) => {
            const active = member.id === activeMemberId;
            const isEditing = editingId === member.id;
            return (
              <div
                key={member.id}
                className="flex items-center justify-between gap-2 py-2.5"
              >
                {isEditing ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(event) => setEditingName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') commitRename(member.id);
                      }}
                      autoFocus
                      maxLength={18}
                      className="flex-1 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:outline-2 focus:outline-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => commitRename(member.id)}
                      className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(member.id);
                      handleClose();
                    }}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: member.color }}
                    >
                      {member.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {member.name}
                    </span>
                    {active && <Check className="h-4 w-4 text-teal-600" />}
                  </button>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(member.id);
                        setEditingName(member.name);
                      }}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-700"
                    >
                      Renombrar
                    </button>
                    {members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemove(member.id)}
                        className="text-slate-400 hover:text-red-500"
                        aria-label={`Eliminar a ${member.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddSubmit} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Agregar amigo..."
            maxLength={18}
            className="flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-slate-900"
          />
          <button
            type="submit"
            className="flex h-10 items-center gap-1 rounded-full bg-slate-900 px-4 text-xs font-bold text-white transition active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Sumar</span>
          </button>
        </form>
      </section>
    </div>
  );
}
