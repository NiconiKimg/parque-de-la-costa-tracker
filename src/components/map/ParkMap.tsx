import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { RestroomLocation } from '../../data/restrooms';
import { getRideSvg } from '../../data/rideIcons';
import { PARK_BOUNDS, PARK_CENTER } from '../../data/rides';
import { calculateDistanceMeters } from '../../services/geoService';
import { findParkRoute } from '../../services/pathfindingService';
import type { Coordinates, GeoPosition, RideDefinition } from '../../types';
import type { RideStats } from '../../utils/tripAnalytics';

export type MapLayerMode = 'osm' | 'satellite' | 'topo' | 'streets';

export interface NavDestination {
  readonly type: 'ride' | 'restroom';
  readonly id: string;
}

export interface MapLayerOption {
  readonly id: MapLayerMode;
  readonly label: string;
  readonly url: string;
  readonly subdomains?: string;
  readonly attribution: string;
  readonly maxNativeZoom: number;
  readonly maxZoom: number;
  readonly darkLabels: boolean;
}

export const MAP_LAYER_OPTIONS: readonly MapLayerOption[] = [
  {
    id: 'osm',
    label: 'Estándar',
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenStreetMap',
    maxNativeZoom: 18,
    maxZoom: 19,
    darkLabels: false,
  },
  {
    id: 'satellite',
    label: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    maxNativeZoom: 19,
    maxZoom: 19,
    darkLabels: true,
  },
  {
    id: 'topo',
    label: 'Relieve',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri Topo',
    maxNativeZoom: 17,
    maxZoom: 19,
    darkLabels: false,
  },
  {
    id: 'streets',
    label: 'Urbano',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri Streets',
    maxNativeZoom: 17,
    maxZoom: 19,
    darkLabels: false,
  },
];

const PARK_GPS_RADIUS_METERS = 800;

function getLayerOption(mode: MapLayerMode): MapLayerOption {
  return (
    MAP_LAYER_OPTIONS.find((item) => item.id === mode) ?? {
      id: 'osm',
      label: 'Estándar',
      url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
      subdomains: 'abc',
      attribution: '&copy; OpenStreetMap',
      maxNativeZoom: 18,
      maxZoom: 19,
      darkLabels: false,
    }
  );
}

function createTileLayer(mode: MapLayerMode): L.TileLayer {
  const config = getLayerOption(mode);
  return L.tileLayer(config.url, {
    attribution: config.attribution,
    subdomains: config.subdomains ?? 'abc',
    maxNativeZoom: config.maxNativeZoom,
    maxZoom: config.maxZoom,
    keepBuffer: 4,
    updateWhenZooming: false,
  });
}

interface ParkMapProps {
  readonly isVisible: boolean;
  readonly rides: readonly RideDefinition[];
  readonly restrooms: readonly RestroomLocation[];
  readonly showRestrooms: boolean;
  readonly statsMap: ReadonlyMap<string, RideStats>;
  readonly selectedRideId: string | null;
  readonly navMode: boolean;
  readonly navDestination: NavDestination | null;
  readonly userPosition: GeoPosition | null;
  readonly manualPosition: Coordinates | null;
  readonly isPlacingPin: boolean;
  readonly wishlistEnabled: boolean;
  readonly focusSignal: number;
  readonly layerMode: MapLayerMode;
  readonly onSelectRide: (rideId: string) => void;
  readonly onSelectRestroom: (restroomId: string) => void;
  readonly onPlaceManualPin: (coords: Coordinates) => void;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildMarkerIcon(
  ride: RideDefinition,
  stats: RideStats | undefined,
  isSelected: boolean,
  darkLabels: boolean,
  wishlistEnabled: boolean,
): L.DivIcon {
  const visits = stats?.visitCount ?? 0;
  const isVisited = visits > 0;
  const isClosed = stats !== undefined && stats.availability !== 'open';
  const score = stats?.averageScore ?? null;
  const wishCount = wishlistEnabled ? (stats?.wishlistMemberIds.length ?? 0) : 0;

  const classes = [
    'pdc-marker',
    isVisited ? 'is-visited' : 'is-unvisited',
    `cat-${ride.category}`,
    isClosed && !isVisited ? 'is-closed' : '',
    isSelected ? 'is-selected' : '',
    darkLabels ? 'is-satellite' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const countBadge =
    visits > 1 ? `<span class="pdc-marker-count">x${visits}</span>` : '';
  const wishBadge =
    wishCount > 0 && !countBadge
      ? '<span class="pdc-marker-wish" aria-label="En wishlist">&#9829;</span>'
      : '';
  const closedDot =
    isClosed && !countBadge && wishCount === 0
      ? '<span class="pdc-marker-closed-dot" aria-label="Cerrado"></span>'
      : '';
  const scoreBadge =
    score !== null ? `<span class="pdc-marker-score">${score.toFixed(1)}</span>` : '';

  const html = `
    <div class="${classes}" aria-label="${escapeHtml(ride.name)}">
      <div class="pdc-marker-art">${getRideSvg(ride.id)}</div>
      ${countBadge}
      ${wishBadge}
      ${closedDot}
      ${scoreBadge}
      <span class="pdc-marker-label">${escapeHtml(ride.shortName)}</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'pdc-marker-wrapper',
    iconSize: [50, 50],
    iconAnchor: [25, 25],
  });
}

function buildRestroomIcon(label: string, isSelected: boolean): L.DivIcon {
  const html = `<div class="pdc-restroom-pin ${isSelected ? 'is-selected' : ''}" aria-label="${escapeHtml(label)}">WC</div>`;
  return L.divIcon({
    html,
    className: 'pdc-restroom-wrap',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export function ParkMap({
  isVisible,
  rides,
  restrooms,
  showRestrooms,
  statsMap,
  selectedRideId,
  navMode,
  navDestination,
  userPosition,
  manualPosition,
  isPlacingPin,
  wishlistEnabled,
  focusSignal,
  layerMode,
  onSelectRide,
  onSelectRestroom,
  onPlaceManualPin,
}: ParkMapProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const restroomsLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const userAccuracyRef = useRef<L.Circle | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const isPlacingRef = useRef<boolean>(isPlacingPin);
  const onPlacePinRef = useRef(onPlaceManualPin);

  useEffect(() => {
    isPlacingRef.current = isPlacingPin;
  }, [isPlacingPin]);

  useEffect(() => {
    onPlacePinRef.current = onPlaceManualPin;
  }, [onPlaceManualPin]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const bounds = L.latLngBounds(
      [PARK_BOUNDS[0][0], PARK_BOUNDS[0][1]],
      [PARK_BOUNDS[1][0], PARK_BOUNDS[1][1]],
    );

    const map = L.map(container, {
      center: [PARK_CENTER.lat, PARK_CENTER.lng],
      zoom: 17,
      zoomSnap: 1,
      minZoom: 15,
      maxZoom: 19,
      zoomControl: false,
      maxBounds: bounds.pad(0.65),
      maxBoundsViscosity: 0.85,
    });

    const initialLayer = createTileLayer(layerMode).addTo(map);
    tileLayerRef.current = initialLayer;
    markersLayerRef.current = L.layerGroup().addTo(map);
    restroomsLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      if (!isPlacingRef.current) return;
      onPlacePinRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      restroomsLayerRef.current = null;
      userMarkerRef.current = null;
      userAccuracyRef.current = null;
      routeLineRef.current = null;
    };
    // La capa inicial se crea una sola vez; los cambios de layerMode se aplican abajo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isVisible) return;
    const timerId = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 60);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [isVisible]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const previousLayer = tileLayerRef.current;
    const nextLayer = createTileLayer(layerMode);
    let swapped = false;

    const finishSwap = (): void => {
      if (swapped) return;
      swapped = true;
      if (previousLayer && previousLayer !== nextLayer && map.hasLayer(previousLayer)) {
        map.removeLayer(previousLayer);
      }
    };

    nextLayer.once('load', finishSwap);
    nextLayer.addTo(map);
    nextLayer.bringToBack();
    tileLayerRef.current = nextLayer;

    const fallbackId = window.setTimeout(finishSwap, 1600);
    return () => {
      window.clearTimeout(fallbackId);
      nextLayer.off('load', finishSwap);
    };
  }, [layerMode]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    const darkLabels = getLayerOption(layerMode).darkLabels;
    const navRideId = navDestination?.type === 'ride' ? navDestination.id : null;

    for (const ride of rides) {
      const stats = statsMap.get(ride.id);
      const isSelected = ride.id === selectedRideId || ride.id === navRideId;
      const marker = L.marker([ride.coordinates.lat, ride.coordinates.lng], {
        icon: buildMarkerIcon(ride, stats, isSelected, darkLabels, wishlistEnabled),
        zIndexOffset: isSelected ? 600 : (stats?.visitCount ?? 0) > 0 ? 200 : 0,
      });
      marker.on('click', (event: L.LeafletMouseEvent) => {
        if (isPlacingRef.current) {
          L.DomEvent.stopPropagation(event);
          onPlacePinRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
          return;
        }
        onSelectRide(ride.id);
      });
      marker.addTo(layer);
    }
  }, [rides, statsMap, selectedRideId, navDestination, layerMode, wishlistEnabled, onSelectRide]);

  useEffect(() => {
    const layer = restroomsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showRestrooms) return;
    const navRestroomId = navDestination?.type === 'restroom' ? navDestination.id : null;

    for (const wc of restrooms) {
      const isSelected = wc.id === navRestroomId;
      const marker = L.marker([wc.coordinates.lat, wc.coordinates.lng], {
        icon: buildRestroomIcon(wc.label, isSelected),
        zIndexOffset: isSelected ? 650 : 120,
      });
      marker.on('click', (event: L.LeafletMouseEvent) => {
        if (isPlacingRef.current) {
          L.DomEvent.stopPropagation(event);
          onPlacePinRef.current({ lat: event.latlng.lat, lng: event.latlng.lng });
          return;
        }
        onSelectRestroom(wc.id);
      });
      marker.addTo(layer);
    }
  }, [restrooms, showRestrooms, navDestination, onSelectRestroom]);

  const gpsIsInsidePark =
    userPosition !== null &&
    calculateDistanceMeters(userPosition, PARK_CENTER) <= PARK_GPS_RADIUS_METERS;
  const effectiveOrigin: Coordinates | null =
    manualPosition ?? (gpsIsInsidePark ? userPosition : null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!effectiveOrigin) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      userAccuracyRef.current?.remove();
      userAccuracyRef.current = null;
      return;
    }

    const latLng: L.LatLngExpression = [effectiveOrigin.lat, effectiveOrigin.lng];
    const isManual = manualPosition !== null;

    if (!isManual && userPosition) {
      const radius = Math.min(Math.max(userPosition.accuracy, 8), 80);
      if (!userAccuracyRef.current) {
        userAccuracyRef.current = L.circle(latLng, {
          radius,
          color: '#2563eb',
          weight: 1,
          opacity: 0.28,
          fillColor: '#3b82f6',
          fillOpacity: 0.08,
          interactive: false,
        }).addTo(map);
      } else {
        userAccuracyRef.current.setLatLng(latLng);
        userAccuracyRef.current.setRadius(radius);
      }
    } else if (userAccuracyRef.current) {
      userAccuracyRef.current.remove();
      userAccuracyRef.current = null;
    }

    const dotHtml = isManual
      ? '<div class="pdc-manual-pin"><span>Acá</span></div>'
      : '<div class="pdc-user-dot"></div>';

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    userMarkerRef.current = L.marker(latLng, {
      icon: L.divIcon({
        html: dotHtml,
        className: 'pdc-user-dot-wrap',
        iconSize: isManual ? [28, 28] : [18, 18],
        iconAnchor: isManual ? [14, 14] : [9, 9],
      }),
      zIndexOffset: 900,
      interactive: false,
    }).addTo(map);
  }, [effectiveOrigin, manualPosition, userPosition]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const targetRide =
      navDestination?.type === 'ride'
        ? rides.find((ride) => ride.id === navDestination.id)
        : null;
    const targetRestroom =
      navDestination?.type === 'restroom'
        ? restrooms.find((wc) => wc.id === navDestination.id)
        : null;

    const targetCoords = targetRide?.coordinates ?? targetRestroom?.coordinates ?? null;
    const routeColor = targetRide
      ? targetRide.category === 'adrenalina'
        ? '#f97316'
        : '#0ea5a4'
      : '#0369a1';

    if (navMode && targetCoords && effectiveOrigin) {
      const route = findParkRoute(effectiveOrigin, targetCoords);
      const points: L.LatLngExpression[] = route.points.map((pt) => [pt.lat, pt.lng]);

      if (!routeLineRef.current) {
        routeLineRef.current = L.polyline(points, {
          color: routeColor,
          weight: 4.5,
          opacity: 0.94,
          dashArray: '8 9',
          lineCap: 'round',
          lineJoin: 'round',
          className: 'pdc-route-line',
          interactive: false,
        }).addTo(map);
      } else {
        routeLineRef.current.setLatLngs(points);
        routeLineRef.current.setStyle({ color: routeColor });
      }

      const routeBounds = L.latLngBounds(points);
      map.fitBounds(routeBounds, {
        paddingTopLeft: [48, 118],
        paddingBottomRight: [56, 150],
        maxZoom: 18,
        animate: true,
        duration: 0.45,
      });
    } else if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }
  }, [rides, restrooms, navMode, navDestination, effectiveOrigin]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedRideId || navMode) return;
    const target = rides.find((ride) => ride.id === selectedRideId);
    if (!target) return;

    map.flyTo([target.coordinates.lat - 0.00045, target.coordinates.lng], 18, {
      duration: 0.48,
    });
  }, [selectedRideId, rides, navMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusSignal === 0) return;

    if (effectiveOrigin) {
      map.flyTo([effectiveOrigin.lat, effectiveOrigin.lng], 18, { duration: 0.5 });
    } else {
      map.flyTo([PARK_CENTER.lat, PARK_CENTER.lng], 17, { duration: 0.5 });
    }
  }, [focusSignal, effectiveOrigin]);

  const darkLabels = getLayerOption(layerMode).darkLabels;

  return (
    <div
      ref={containerRef}
      className={`pdc-map-container h-full w-full ${darkLabels ? 'is-sat' : ''} ${
        isPlacingPin ? 'cursor-crosshair' : ''
      }`}
      aria-label="Mapa interactivo del Parque de la Costa"
    />
  );
}
