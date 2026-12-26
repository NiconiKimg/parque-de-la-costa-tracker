import { Navigation, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animateAppIntro, gsap } from './animations';
import { AuthView } from './components/auth/AuthView';
import { ExcursionsView } from './components/excursions/ExcursionsView';
import { RideListView } from './components/list/RideListView';
import { MapHud } from './components/map/MapHud';
import { ParkMap, type MapLayerMode } from './components/map/ParkMap';
import { BottomDock } from './components/navigation/BottomDock';
import { MemberSwitcher } from './components/profile/MemberSwitcher';
import { RideSheet } from './components/sheet/RideSheet';
import { TripSummaryView } from './components/summary/TripSummaryView';
import { WrappedModal } from './components/summary/WrappedModal';
import { PARK_RESTROOMS } from './data/restrooms';
import { PASAPORTE_FULL_RIDES, RIDES_BY_ID } from './data/rides';
import { useAuth } from './hooks/useAuth';
import { useExcursions } from './hooks/useExcursions';
import { useGeolocation } from './hooks/useGeolocation';
import { useParkStatus } from './hooks/useParkStatus';
import { usePreferences } from './hooks/usePreferences';
import { useTripStore } from './hooks/useTripStore';
import { createExcursionRepository, type ExcursionRepository } from './repositories';
import { buildDirectionsUrl, formatDistance } from './services/geoService';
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
  const [selectedRestroomId, setSelectedRestroomId] = useState<string | null>(null);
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
    if (!preferences.wishlistEnabled && filter === 'wishlist') {
      setFilter('all');
    }
  }, [preferences.wishlistEnabled, filter]);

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

  const selectedRide = selectedRideId ? (RIDES_BY_ID.get(selectedRideId) ?? null) : null;
  const selectedStats = selectedRide ? statsMap.get(selectedRide.id) : undefined;
  const selectedRestroom = selectedRestroomId
    ? (PARK_RESTROOMS.find((wc) => wc.id === selectedRestroomId) ?? null)
    : null;
  const isCreator = excursion.createdBy === currentUser.id;
  const originPosition: Coordinates | null = manualPosition ?? geo.position;

  const selectedRestroomRoute = useMemo(() => {
    if (!selectedRestroom || !originPosition) return null;
    return findParkRoute(originPosition, selectedRestroom.coordinates);
  }, [selectedRestroom, originPosition]);

  const handleSelectRide = useCallback((rideId: string): void => {
    setSelectedRestroomId(null);
    setSelectedRideId(rideId);
  }, []);

  const handleSelectRestroom = useCallback((restroomId: string): void => {
    setSelectedRideId(null);
    setSelectedRestroomId(restroomId);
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

  const handleToggleRestrooms = useCallback((): void => {
    setShowRestrooms((prev) => {
      if (prev) setSelectedRestroomId(null);
      return !prev;
    });
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className={`h-full w-full ${view === 'map' ? 'block' : 'hidden'}`}>
        <ParkMap
          rides={filteredRides}
          restrooms={PARK_RESTROOMS}
          showRestrooms={showRestrooms}
          statsMap={statsMap}
          selectedRideId={selectedRideId}
          selectedRestroomId={selectedRestroomId}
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
          hasManualPosition={manualPosition !== null}
          isPlacingPin={isPlacingPin}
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
          onToggleRestrooms={handleToggleRestrooms}
          onLayerChange={setLayerMode}
          onBackToExcursions={onBack}
        />

        {selectedRestroom && (
          <div className="fixed inset-x-4 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] z-[1020] mx-auto flex max-w-sm items-center justify-between gap-2 rounded-full border border-white/80 bg-white/94 py-2 pr-2 pl-4 shadow-[0_10px_28px_rgba(15,23,42,0.18)] backdrop-blur-xl">
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-extrabold text-slate-900">
                {selectedRestroom.label}
              </p>
              {selectedRestroomRoute && (
                <p className="tabular-nums-display text-[11px] font-medium text-sky-700">
                  {formatDistance(selectedRestroomRoute.distanceMeters)} ·{' '}
                  {selectedRestroomRoute.walkingMinutes} min
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={buildDirectionsUrl(selectedRestroom.coordinates, selectedRestroom.label)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-full bg-sky-700 px-3 py-1.5 text-[11px] font-bold text-white"
              >
                <Navigation className="h-3 w-3" />
                <span>Ir</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedRestroomId(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                aria-label="Cerrar"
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
          userPosition={geo.position}
          onSortChange={setListSort}
          onSelectRide={handleSelectRide}
        />
      )}

      {view === 'summary' && (
        <TripSummaryView
          rides={PASAPORTE_FULL_RIDES}
          statsMap={statsMap}
          tripState={store.state}
          summary={summary}
          isCreator={isCreator}
          currentUserId={currentUser.id}
          wishlistEnabled={preferences.wishlistEnabled}
          parkStatus={parkStatus.status}
          isRefreshingStatus={parkStatus.isRefreshing}
          onRefreshStatus={() => void parkStatus.refresh()}
          onToggleWishlistEnabled={toggleWishlistEnabled}
          onClearMyWishlist={store.clearMyWishlist}
          onGenerateReport={store.generateFinalReport}
          onOpenWrapped={() => setWrappedOpen(true)}
          onExportBackup={store.exportBackup}
          onSelectRide={handleSelectRide}
        />
      )}

      <BottomDock view={view} dockRef={dockRef} onChange={setView} />

      <RideSheet
        ride={selectedRide}
        stats={selectedStats}
        members={store.state.members}
        activeMember={activeMember}
        originPosition={originPosition}
        wishlistEnabled={preferences.wishlistEnabled}
        onClose={handleCloseSheet}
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
