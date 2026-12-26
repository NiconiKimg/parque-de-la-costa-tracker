import { useCallback, useEffect, useState } from 'react';
import type { ExcursionRepository } from '../repositories';
import type { AuthUser, Excursion, ExcursionSummary } from '../types';

export interface ExcursionsController {
  readonly excursions: readonly ExcursionSummary[];
  readonly isLoading: boolean;
  readonly error: string | null;
  clearError(): void;
  refresh(): Promise<void>;
  createExcursion(name: string, date: string): Promise<Excursion | null>;
  joinByCode(code: string): Promise<Excursion | null>;
  openExcursion(excursionId: string): Promise<Excursion | null>;
  deleteExcursion(excursionId: string): Promise<void>;
}

export function useExcursions(
  user: AuthUser | null,
  repository: ExcursionRepository,
): ExcursionsController {
  const [excursions, setExcursions] = useState<readonly ExcursionSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!user) {
      setExcursions([]);
      return;
    }
    setIsLoading(true);
    try {
      const list = await repository.listForUser(user.id);
      setExcursions(list);
    } finally {
      setIsLoading(false);
    }
  }, [user, repository]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const createExcursion = useCallback(
    async (name: string, date: string): Promise<Excursion | null> => {
      if (!user) return null;
      setError(null);
      try {
        const created = await repository.create(name, date, user);
        await refresh();
        return created;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'No se pudo crear la excursión.';
        setError(message);
        return null;
      }
    },
    [user, repository, refresh],
  );

  const joinByCode = useCallback(
    async (code: string): Promise<Excursion | null> => {
      if (!user) return null;
      setError(null);
      const result = await repository.joinByCode(code, user);
      if (!result.ok) {
        setError(result.error);
        return null;
      }
      await refresh();
      return result.excursion;
    },
    [user, repository, refresh],
  );

  const openExcursion = useCallback(
    async (excursionId: string): Promise<Excursion | null> => {
      return repository.getById(excursionId);
    },
    [repository],
  );

  const deleteExcursion = useCallback(
    async (excursionId: string): Promise<void> => {
      if (!user) return;
      setError(null);
      await repository.remove(excursionId, user.id);
      await refresh();
    },
    [user, repository, refresh],
  );

  return {
    excursions,
    isLoading,
    error,
    clearError,
    refresh,
    createExcursion,
    joinByCode,
    openExcursion,
    deleteExcursion,
  };
}
