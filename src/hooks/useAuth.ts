import { useCallback, useEffect, useMemo, useState } from 'react';
import { createAuthRepository, type StorageMode } from '../repositories';
import type { AuthUser } from '../types';

export interface AuthController {
  readonly user: AuthUser | null;
  readonly isLoading: boolean;
  readonly isSubmitting: boolean;
  readonly error: string | null;
  readonly authMode: StorageMode;
  clearError(): void;
  signIn(email: string, password: string): Promise<boolean>;
  signUp(name: string, email: string, password: string): Promise<boolean>;
  signInWithGoogle(): Promise<boolean>;
  signOut(): Promise<void>;
}

export function useAuth(): AuthController {
  const repository = useMemo(() => createAuthRepository(), []);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void repository.getSession().then((sessionUser) => {
      if (!active) return;
      setUser(sessionUser);
      setIsLoading(false);
    });

    const unsubscribe = repository.onAuthStateChange((nextUser) => {
      setUser(nextUser);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [repository]);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const result = await repository.signInWithEmail(email, password);
        if (!result.ok) {
          setError(result.error);
          return false;
        }
        setUser(result.user);
        return true;
      } finally {
        setIsSubmitting(false);
      }
    },
    [repository],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const result = await repository.signUpWithEmail(name, email, password);
        if (!result.ok) {
          setError(result.error);
          return false;
        }
        setUser(result.user);
        return true;
      } finally {
        setIsSubmitting(false);
      }
    },
    [repository],
  );

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await repository.signInWithGoogle();
      if (!result.ok) {
        setError(result.error);
        return false;
      }
      setUser(result.user);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  }, [repository]);

  const signOut = useCallback(async (): Promise<void> => {
    await repository.signOut();
    setUser(null);
  }, [repository]);

  return {
    user,
    isLoading,
    isSubmitting,
    error,
    authMode: repository.mode,
    clearError,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
  };
}
