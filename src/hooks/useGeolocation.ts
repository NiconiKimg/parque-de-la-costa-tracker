import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoState } from '../types';

export interface GeolocationController {
  readonly geo: GeoState;
  requestTracking(): void;
}

export function useGeolocation(): GeolocationController {
  const [geo, setGeo] = useState<GeoState>({
    status: 'idle',
    position: null,
    errorMessage: null,
  });
  const watchIdRef = useRef<number | null>(null);

  const stopWatching = useCallback((): void => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const requestTracking = useCallback((): void => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeo({
        status: 'unavailable',
        position: null,
        errorMessage: 'GPS no disponible en este navegador',
      });
      return;
    }

    stopWatching();
    setGeo((prev) => ({
      status: prev.position ? 'active' : 'requesting',
      position: prev.position,
      errorMessage: null,
    }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setGeo({
          status: 'active',
          position: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            heading: pos.coords.heading,
            timestamp: pos.timestamp,
          },
          errorMessage: null,
        });
      },
      (err) => {
        const denied = err.code === err.PERMISSION_DENIED;
        setGeo({
          status: denied ? 'denied' : 'error',
          position: null,
          errorMessage: denied
            ? 'Permiso de ubicacion denegado'
            : 'No se pudo obtener tu ubicacion',
        });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5_000,
        timeout: 12_000,
      },
    );
  }, [stopWatching]);

  useEffect(() => {
    return () => {
      stopWatching();
    };
  }, [stopWatching]);

  return { geo, requestTracking };
}
