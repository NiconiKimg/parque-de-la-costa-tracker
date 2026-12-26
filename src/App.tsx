import { MapPin, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animateAppIntro, gsap } from './animations';
import { AuthView } from './components/auth/AuthView';
import { ExcursionsView } from './components/excursions/ExcursionsView';
import { RideListView } from './components/list/RideListView';
import { MapHud } from './components/map/MapHud';
import {
  ParkMap,
  type MapLayerMode,
  type NavDestination,
} from './components/map/ParkMap';
import { BottomDock } from './components/navigation/BottomDock';
import { MemberSwitcher } from './components/profile/MemberSwitcher';
import { RideSheet } from './components/sheet/RideSheet';
import { TripSummaryView } from './components/summary/TripSummaryView';
import { WrappedModal } from './components/summary/WrappedModal';
import { PARK_RESTROOMS } from './data/restrooms';
import { PARK_CENTER, PASAPORTE_FULL_RIDES, RIDES_BY_ID } from './data/rides';
import { useAuth } from './hooks/useAuth';
import { useExcursions } from './hooks/useExcursions';
import { useGeolocation } from './hooks/useGeolocation';
import { useParkStatus } from './hooks/useParkStatus';
import { usePreferences } from './hooks/usePreferences';
import { useTripStore } from './hooks/useTripStore';
import { createExcursionRepository, type ExcursionRepository } from './repositories';
import { calculateDistanceMeters, formatDistance } from './services/geoService';
import { findParkRoute } from './services/pathfindingService';
import type {
  AuthUser,
  Coordinates,
  Excursion,
  ListSort,
  RideFilter,
  ViewMode,
} from './types';
import { computeRideStatsMap, computeTripSummary } from './utils/tripAnalytics';
import { WishlistView } from './components/wishlist/WishlistView';

const PARK_GPS_RADIUS_METERS = 800;

interface ExcursionWorkspaceProps {
  readonly excursion: Excursion;
  readonly currentUser: AuthUser;
  readonly repository: ExcursionRepository;
  readonly onBack: () => void;
}

function ExcursionWorkspace({
  excursion,
  currentUser,
  repository,
  onBack,
}: ExcursionWorkspaceProps): React.JSX.Element {
  const store = useTripStore(excursion, currentUser, repository);
  const { geo, requestTracking } = useGeolocation();
  const parkStatus = useParkStatus();
  const { preferences, toggleWishlistEnabled } = usePreferences();

  const [view, setView] = useState<ViewMode>('map');
  const [filter, setFilter] = useState<RideFilter>('all');
  const [listSort, setListSort] = useState<ListSort>('nearest');
  const [layerMode, setLayerMode] = useState<MapLayerMode>('osm');
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [navMode, setNavMode] = useState<boolean>(false);
  const [navDestination, setNavDestination] = useState<NavDestination | null>(null);
  const [showRestrooms, setShowRestrooms] = useState<boolean>(true);
  const [memberSwitcherOpen, setMemberSwitcherOpen] = useState<boolean>(false);
  const [wrappedOpen, setWrappedOpen] = useState<boolean>(false);
  const [focusSignal, setFocusSignal] = useState<number>(0);
  const [manualPosition, setManualPosition] = useState<Coordinates | null>(null);
  const [isPlacingPin, setIsPlacingPin] = useState<boolean>(false);

  const hudRef = useRef<HTMLDivElement | null>(null);
  const dockRef = useRef<HTMLElement | null>(null);
  const gpsButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      animateAppIntro({
        hud: hudRef.current,
        dock: dockRef.current,
        gpsButton: gpsButtonRef.current,
      });
    });
    return () => {
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (!preferences.wishlistEnabled) {
      if (filter === 'wishlist') setFilter('all');
      if (view === 'wishlist') setView('map');
    }
  }, [preferences.wishlistEnabled, filter, view]);

  const statsMap = useMemo(
    () => computeRideStatsMap(PASAPORTE_FULL_RIDES, store.state, parkStatus.status),
    [store.state, parkStatus.status],
  );

  const summary = useMemo(
    () => computeTripSummary(PASAPORTE_FULL_RIDES, statsMap, store.state),
    [statsMap, store.state],
  );

  const filteredRides = useMemo(() => {
    if (filter === 'all') return PASAPORTE_FULL_RIDES;
    if (filter === 'pending') {
      return PASAPORTE_FULL_RIDES.filter(
        (ride) => (statsMap.get(ride.id)?.visitCount ?? 0) === 0,
      );
    }
    if (filter === 'wishlist') {
      return PASAPORTE_FULL_RIDES.filter(
        (ride) => (statsMap.get(ride.id)?.wishlistMemberIds.length ?? 0) > 0,
      );
    }
    return PASAPORTE_FULL_RIDES.filter((ride) => ride.category === filter);
  }, [filter, statsMap]);

  const activeMember = useMemo(() => {
    return (
      store.state.members.find((m) => m.id === store.state.activeMemberId) ??
      store.state.members[0] ?? {
        id: currentUser.id,
        name: currentUser.name,
        color: currentUser.avatarColor,
      }
    );
  }, [store.state.members, store.state.activeMemberId, currentUser]);

  const gpsDistanceToPark = useMemo(() => {
    if (!geo.position) return null;
    return calculateDistanceMeters(geo.position, PARK_CENTER);
  }, [geo.position]);

  const gpsInsidePark =
    gpsDistanceToPark !== null && gpsDistanceToPark <= PARK_GPS_RADIUS_METERS;

  const originPosition: Coordinates | null =
    manualPosition ?? (gpsInsidePark ? geo.position : null);

  const gpsStatusNotice = useMemo((): string | null => {
    if (geo.status === 'denied' || geo.status === 'error' || geo.status === 'unavailable') {
      return geo.errorMessage;
    }
    if (geo.status === 'active' && geo.position && gpsDistanceToPark !== null) {
      const acc = Math.round(geo.position.accuracy);
      if (!gpsInsidePark) {
        return `GPS activo (±${acc} m) · Estás a ${formatDistance(gpsDistanceToPark)} del parque`;
      }
      return null;
    }
    return null;
  }, [geo.status, geo.position, geo.errorMessage, gpsDistanceToPark, gpsInsidePark]);

  const navTargetInfo = useMemo(() => {
    if (!navDestination) return null;
    if (navDestination.type === 'ride') {
      const ride = RIDES_BY_ID.get(navDestination.id);
      if (!ride) return null;
      return {
        label: ride.name,
        coords: ride.coordinates,
        rideId: ride.id,
      };
    }
    const wc = PARK_RESTROOMS.find((item) => item.id === navDestination.id);
    if (!wc) return null;
    return {
      label: wc.label,
      coords: wc.coordinates,
      rideId: null,
    };
  }, [navDestination]);

  const navRoute = useMemo(() => {
    if (!navTargetInfo || !originPosition) return null;
    return findParkRoute(originPosition, navTargetInfo.coords);
  }, [navTargetInfo, originPosition]);

  const selectedRide = selectedRideId ? (RIDES_BY_ID.get(selectedRideId) ?? null) : null;
  const selectedStats = selectedRide ? statsMap.get(selectedRide.id) : undefined;

  const handleSelectRide = useCallback(
    (rideId: string): void => {
      if (navMode && view === 'map') {
        setNavDestination({ type: 'ride', id: rideId });
        return;
      }
      setSelectedRideId(rideId);
    },
    [navMode, view],
  );

  const handleSelectRestroom = useCallback((restroomId: string): void => {
    setSelectedRideId(null);
    setNavMode(true);
    setNavDestination({ type: 'restroom', id: restroomId });
  }, []);

  const handleNavigateToRide = useCallback((rideId: string): void => {
    setSelectedRideId(null);
    setView('map');
    setNavMode(true);
    setNavDestination({ type: 'ride', id: rideId });
  }, []);

  const handleCloseSheet = useCallback((): void => {
    setSelectedRideId(null);
  }, []);

  const handleRecenterGps = useCallback((): void => {
    setManualPosition(null);
    setIsPlacingPin(false);
    if (geo.status !== 'active') {
      requestTracking();
    }
    setFocusSignal((prev) => prev + 1);
  }, [geo.status, requestTracking]);

  const handleTogglePlacePin = useCallback((): void => {
    setIsPlacingPin((prev) => !prev);
  }, []);

  const handlePlaceManualPin = useCallback((coords: Coordinates): void => {
    setManualPosition(coords);
    setIsPlacingPin(false);
  }, []);

  const handleClearManualPosition = useCallback((): void => {
    setManualPosition(null);
    setIsPlacingPin(false);
  }, []);

  const handleToggleNavMode = useCallback((): void => {
    setSelectedRideId(null);
    setNavMode((prev) => {
      if (prev) {
        setNavDestination(null);
      }
      return !prev;
    });
  }, []);

  const handleExitNavMode = useCallback((): void => {
    setNavMode(false);
    setNavDestination(null);
  }, []);

  const handleToggleRestrooms = useCallback((): void => {
    setShowRestrooms((prev) => {
      if (prev && navDestination?.type === 'restroom') {
        setNavDestination(null);
      }
      return !prev;
    });
  }, [navDestination]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className={`h-full w-full ${view === 'map' ? 'block' : 'hidden'}`}>
        <ParkMap
          isVisible={view === 'map'}
          rides={filteredRides}
          restrooms={PARK_RESTROOMS}
          showRestrooms={showRestrooms}
          statsMap={statsMap}
          selectedRideId={selectedRideId}
          navMode={navMode}
          navDestination={navDestination}
          userPosition={geo.position}
          manualPosition={manualPosition}
          isPlacingPin={isPlacingPin}
          wishlistEnabled={preferences.wishlistEnabled}
          focusSignal={focusSignal}
          layerMode={layerMode}
          onSelectRide={handleSelectRide}
          onSelectRestroom={handleSelectRestroom}
          onPlaceManualPin={handlePlaceManualPin}
        />
        <MapHud
          excursionName={excursion.name}
          groupCode={excursion.code}
          visitedCount={summary.uniqueVisitedCount}
          totalCount={summary.totalCatalogCount}
          totalRidesCount={summary.totalRidesCount}
          filter={filter}
          activeMember={activeMember}
          geoStatus={geo.status}
          gpsStatusNotice={gpsStatusNotice}
          hasManualPosition={manualPosition !== null}
          isPlacingPin={isPlacingPin}
          navMode={navMode}
          wishlistEnabled={preferences.wishlistEnabled}
          showRestrooms={showRestrooms}
          layerMode={layerMode}
          hudRef={hudRef}
          gpsButtonRef={gpsButtonRef}
          onFilterChange={setFilter}
          onOpenMemberSwitcher={() => setMemberSwitcherOpen(true)}
          onRecenterGps={handleRecenterGps}
          onTogglePlacePin={handleTogglePlacePin}
          onClearManualPosition={handleClearManualPosition}
          onToggleNavMode={handleToggleNavMode}
          onToggleRestrooms={handleToggleRestrooms}
          onLayerChange={setLayerMode}
          onBackToExcursions={onBack}
        />

        {navMode && (
          <div className="fixed inset-x-3 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] z-[1020] mx-auto flex max-w-sm items-center justify-between gap-2 rounded-full border border-white/80 bg-white/95 py-2 pr-2 pl-4 shadow-[0_12px_32px_rgba(15,23,42,0.2)] backdrop-blur-xl">
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-extrabold text-slate-900">
                {navTargetInfo ? navTargetInfo.label : 'Modo guía activo'}
              </p>
              <p className="tabular-nums-display truncate text-[11px] font-medium text-slate-500">
                {!navTargetInfo
                  ? 'Tocá un juego o baño en el mapa'
                  : navRoute
                    ? `${formatDistance(navRoute.distanceMeters)} · ${navRoute.walkingMinutes} min`
                    : 'Marcá dónde estás para ver la ruta'}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {navTargetInfo && !originPosition && (
                <button
                  type="button"
                  onClick={() => setIsPlacingPin(true)}
                  className="flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <MapPin className="h-3 w-3" />
                  <span>Estoy acá</span>
                </button>
              )}
              {navTargetInfo?.rideId && originPosition && (
                <button
                  type="button"
                  onClick={() => setSelectedRideId(navTargetInfo.rideId)}
                  className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  Ficha
                </button>
              )}
              <button
                type="button"
                onClick={handleExitNavMode}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                aria-label="Salir de modo guía"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {view === 'list' && (
        <RideListView
          rides={PASAPORTE_FULL_RIDES}
          statsMap={statsMap}
          sort={listSort}
          userPosition={originPosition ? geo.position : null}
          activeMemberId={activeMember.id}
          wishlistEnabled={preferences.wishlistEnabled}
          onSortChange={setListSort}
          onToggleWishlist={store.toggleWishlist}
          onSelectRide={handleSelectRide}
        />
      )}

      {view === 'wishlist' && preferences.wishlistEnabled && (
        <WishlistView
          rides={PASAPORTE_FULL_RIDES}
          statsMap={statsMap}
          members={store.state.members}
          activeMemberId={activeMember.id}
          onToggleWishlist={store.toggleWishlist}
          onClearMyWishlist={store.clearMyWishlist}
          onSelectRide={handleSelectRide}
          onNavigateToRide={handleNavigateToRide}
        />
      )}

      {view === 'summary' && (
        <TripSummaryView
          rides={PASAPORTE_FULL_RIDES}
          statsMap={statsMap}
          tripState={store.state}
          summary={summary}
          currentUserId={currentUser.id}
          wishlistEnabled={preferences.wishlistEnabled}
          parkStatus={parkStatus.status}
          isRefreshingStatus={parkStatus.isRefreshing}
          onRefreshStatus={() => void parkStatus.refresh()}
          onToggleWishlistEnabled={toggleWishlistEnabled}
          onOpenWrapped={() => setWrappedOpen(true)}
          onExportBackup={store.exportBackup}
          onSelectRide={handleSelectRide}
        />
      )}

      <BottomDock
        view={view}
        wishlistEnabled={preferences.wishlistEnabled}
        dockRef={dockRef}
        onChange={setView}
      />

      <RideSheet
        ride={selectedRide}
        stats={selectedStats}
        members={store.state.members}
        activeMember={activeMember}
        originPosition={originPosition}
        wishlistEnabled={preferences.wishlistEnabled}
        onClose={handleCloseSheet}
        onNavigate={handleNavigateToRide}
        onIncrement={store.incrementRide}
        onDecrement={store.decrementRide}
        onRate={store.setRating}
        onToggleClosed={store.toggleManualClosed}
        onToggleWishlist={store.toggleWishlist}
      />

      <MemberSwitcher
        isOpen={memberSwitcherOpen}
        members={store.state.members}
        activeMemberId={activeMember.id}
        onClose={() => setMemberSwitcherOpen(false)}
        onSelect={store.setActiveMember}
        onAdd={store.addMember}
        onRename={store.renameMember}
        onRemove={store.removeMember}
      />

      <WrappedModal
        isOpen={wrappedOpen}
        excursionName={excursion.name}
        date={excursion.date}
        summary={summary}
        wishlistEnabled={preferences.wishlistEnabled}
        onClose={() => setWrappedOpen(false)}
      />
    </div>
  );
}

export function App(): React.JSX.Element {
  const auth = useAuth();
  const excursionRepo = useMemo(() => createExcursionRepository(), []);
  const excursionsState = useExcursions(auth.user, excursionRepo);
  const [activeExcursion, setActiveExcursion] = useState<Excursion | null>(null);

  const handleBackToExcursions = useCallback((): void => {
    setActiveExcursion(null);
    void excursionsState.refresh();
  }, [excursionsState]);

  const handleCreate = useCallback(
    async (name: string, date: string): Promise<void> => {
      const created = await excursionsState.createExcursion(name, date);
      if (created) {
        setActiveExcursion(created);
      }
    },
    [excursionsState],
  );

  const handleJoin = useCallback(
    async (code: string): Promise<void> => {
      const joined = await excursionsState.joinByCode(code);
      if (joined) {
        setActiveExcursion(joined);
      }
    },
    [excursionsState],
  );

  const handleOpen = useCallback(
    (excursionId: string): void => {
      void excursionsState.openExcursion(excursionId).then((loaded) => {
        if (loaded) setActiveExcursion(loaded);
      });
    },
    [excursionsState],
  );

  const handleDelete = useCallback(
    async (excursionId: string): Promise<void> => {
      await excursionsState.deleteExcursion(excursionId);
      setActiveExcursion((prev) => (prev?.id === excursionId ? null : prev));
    },
    [excursionsState],
  );

  const handleSignOut = useCallback((): void => {
    setActiveExcursion(null);
    void auth.signOut();
  }, [auth]);

  if (auth.isLoading) {
    return (
      <main className="flex h-full w-full items-center justify-center bg-[#f4f7f5]">
        <p className="text-sm font-semibold text-slate-500">Cargando...</p>
      </main>
    );
  }

  if (!auth.user) {
    return (
      <AuthView
        isSubmitting={auth.isSubmitting}
        error={auth.error}
        onClearError={auth.clearError}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        onSignInWithGoogle={auth.signInWithGoogle}
      />
    );
  }

  if (!activeExcursion) {
    return (
      <ExcursionsView
        user={auth.user}
        excursions={excursionsState.excursions}
        totalRidesCatalog={PASAPORTE_FULL_RIDES.length}
        isLoading={excursionsState.isLoading}
        error={excursionsState.error}
        onClearError={excursionsState.clearError}
        onCreate={handleCreate}
        onJoin={handleJoin}
        onOpen={handleOpen}
        onDelete={handleDelete}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <ExcursionWorkspace
      excursion={activeExcursion}
      currentUser={auth.user}
      repository={excursionRepo}
      onBack={handleBackToExcursions}
    />
  );
}

export default App;
