import { useCallback, useState } from 'react';

export interface AppPreferences {
  readonly wishlistEnabled: boolean;
}

const PREFS_STORAGE_KEY = 'pdc_preferences_v1';

const DEFAULT_PREFERENCES: AppPreferences = {
  wishlistEnabled: true,
};

function readPreferences(): AppPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return DEFAULT_PREFERENCES;
    }
    const record = parsed as Record<string, unknown>;
    return {
      wishlistEnabled:
        typeof record['wishlistEnabled'] === 'boolean'
          ? record['wishlistEnabled']
          : true,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function writePreferences(prefs: AppPreferences): void {
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Sin impacto si localStorage no esta disponible
  }
}

export interface PreferencesController {
  readonly preferences: AppPreferences;
  toggleWishlistEnabled(): void;
}

export function usePreferences(): PreferencesController {
  const [preferences, setPreferences] = useState<AppPreferences>(readPreferences);

  const toggleWishlistEnabled = useCallback((): void => {
    setPreferences((prev) => {
      const next: AppPreferences = {
        ...prev,
        wishlistEnabled: !prev.wishlistEnabled,
      };
      writePreferences(next);
      return next;
    });
  }, []);

  return { preferences, toggleWishlistEnabled };
}
