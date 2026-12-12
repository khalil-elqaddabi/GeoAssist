import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Layers,
  MapPin,
  Navigation,
  Play,
  Power,
  Search,
  UserRound,
} from "lucide-react";
import { getCurrentUser } from "../../services/authService";
import {
  addInterventionNote,
  completeIntervention,
  getActiveIntervention,
  getLatestTechnicianIntervention,
  getNearbyInterventions,
  startIntervention,
  takeIntervention,
  updateAvailability,
  updateTechnicianLocation,
} from "../../services/technicianService";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import ErrorMessage from "../../components/ui/ErrorMessage";
import LoadingState from "../../components/ui/LoadingState";
import PageHeader from "../../components/ui/PageHeader";
import StatusBadge from "../../components/ui/StatusBadge";
import MapView from "../../components/map/MapView";
import { getTechnicianMapInterventions } from "../../services/technicianService";

const formatDate = (date) => {
  if (!date) return "Not updated yet";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? "Not available" : parsedDate.toLocaleString();
};

const mapFilters = [
  { value: "all", label: "All interventions" },
  { value: "a_prendre_en_charge", label: "Available" },
  { value: "affectee", label: "Assigned" },
  { value: "en_cours", label: "In progress" },
  { value: "terminee", label: "Completed" },
];

const hasValidMapLocation = (intervention) => {
  const location = intervention?.location;
  const coordinates = location?.coordinates;
  if (
    location?.type !== "Point" ||
    !Array.isArray(coordinates) ||
    coordinates.length !== 2
  ) {
    return false;
  }

  const [longitude, latitude] = coordinates;
  return Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 && longitude <= 180 &&
    latitude >= -90 && latitude <= 90;
};

const getMapData = (response) => {
  if (
    response?.success !== true ||
    !Array.isArray(response.data) ||
    response.count !== response.data.length
  ) {
    throw new Error("The map API returned an unexpected response.");
  }
  return response.data.filter(hasValidMapLocation);
};

export default function TechnicienDashboard() {
  const [technician, setTechnician] = useState(null);
  const [availability, setAvailability] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationUpdatedAt, setLocationUpdatedAt] = useState(null);
  const [active, setActive] = useState(null);
  const [notesIntervention, setNotesIntervention] = useState(null);
  const [radius, setRadius] = useState("5");
  const [interventions, setInterventions] = useState([]);
  const [mapInterventions, setMapInterventions] = useState([]);
  const [mapFilter, setMapFilter] = useState("all");
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState("");
  const [fitBoundsTrigger, setFitBoundsTrigger] = useState(0);
  const [noteText, setNoteText] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMapInterventions = useCallback(async () => {
    setMapLoading(true);
    setMapError("");
    try {
      const response = await getTechnicianMapInterventions();
      setMapInterventions(getMapData(response));
    } catch (requestError) {
      setMapError(requestError.message || "Could not load map interventions.");
    } finally {
      setMapLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadInitialMapInterventions = async () => {
      try {
        const response = await getTechnicianMapInterventions();
        if (!ignore) setMapInterventions(getMapData(response));
      } catch (requestError) {
        if (!ignore) {
          setMapError(requestError.message || "Could not load map interventions.");
        }
      } finally {
        if (!ignore) setMapLoading(false);
      }
    };

    loadInitialMapInterventions();
    return () => {
      ignore = true;
    };
  }, []);

  const visibleMapInterventions = useMemo(() => (
    mapFilter === "all"
      ? mapInterventions
      : mapInterventions.filter((item) => item.status === mapFilter)
  ), [mapFilter, mapInterventions]);

  const loadActiveIntervention = async () => {
    const response = await getActiveIntervention();
    setActive(response.data || null);
    if (response.data) setNotesIntervention(response.data);
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [userResponse, activeResponse, latestResponse] = await Promise.all([
          getCurrentUser(),
          getActiveIntervention(),
          getLatestTechnicianIntervention(),
        ]);
        const user = userResponse.user;
        setTechnician(user);
        setAvailability(user.availability);
        setLocation(user.location || null);
        setLocationUpdatedAt(user.locationUpdatedAt || null);
        setActive(activeResponse.data || null);
        setNotesIntervention(latestResponse.data || activeResponse.data || null);
      } catch (requestError) {
        setError(requestError.message || "Could not load the technician dashboard.");
      } finally {
        setInitialLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const runAction = async (actionName, action, successMessage) => {
    setBusy(actionName);
    setError("");
    setSuccess("");
    try {
      await action();
      if (successMessage) setSuccess(successMessage);
    } catch (requestError) {
      setError(requestError.message || "The request could not be completed.");
    } finally {
      setBusy("");
    }
  };

  const handleAvailability = () => runAction("availability", async () => {
    const nextAvailability = !availability;
    await updateAvailability(nextAvailability);
    setAvailability(nextAvailability);
  }, "Availability saved.");

  const handleLocation = () => {
    setError("");
    setSuccess("");
    if (!navigator.geolocation) {
      setError("This browser does not support location services.");
      return;
    }

    setBusy("location");
    navigator.geolocation.getCurrentPosition(async (position) => {
      const nextLocation = {
        type: "Point",
        coordinates: [position.coords.longitude, position.coords.latitude],
      };
      try {
        const response = await updateTechnicianLocation(nextLocation);
        setLocation(response.data.location);
        setLocationUpdatedAt(response.data.locationUpdatedAt);
        setSuccess("Your location was updated.");
      } catch (requestError) {
        setError(requestError.message || "Could not save your location.");
      } finally {
        setBusy("");
      }
    }, (locationError) => {
      const messages = {
        1: "Location permission was denied. Allow location access in your browser settings and try again.",
        2: "Your current location is unavailable. Check your device location settings and try again.",
        3: "Location request timed out. Please try again.",
      };
      setError(messages[locationError.code] || "Could not get your current location.");
      setBusy("");
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
  };

  const handleSearch = () => runAction("search", async () => {
    const response = await getNearbyInterventions(Number(radius) * 1000);
    setInterventions(response.data || []);
  });

  const handleTake = (interventionId) => runAction(`take-${interventionId}`, async () => {
    await takeIntervention(interventionId);
    setInterventions((current) => current.filter((item) => item._id !== interventionId));
    await loadActiveIntervention();
    await loadMapInterventions();
  }, "Intervention assigned to you.");

  const handleMapStatusChange = (interventionId, actionName, updateStatus, message) => runAction(actionName, async () => {
    const response = await updateStatus(interventionId);
    if (response.data.status === "terminee") {
      if (active?._id === interventionId) {
        setNotesIntervention(response.data);
        setActive(null);
      }
    } else {
      if (active?._id === interventionId) {
        setActive(response.data);
        setNotesIntervention(response.data);
      }
    }
    await loadMapInterventions();
  }, message);

  const handleStatusChange = (actionName, updateStatus, message) =>
    handleMapStatusChange(active._id, actionName, updateStatus, message);

  const handleTakeFromMap = (interventionId) => runAction(`take-${interventionId}`, async () => {
    await takeIntervention(interventionId);
    await loadActiveIntervention();
    await loadMapInterventions();
  }, "Intervention assigned to you.");

  const handleAddNote = (event) => {
    event.preventDefault();
    runAction("note", async () => {
      const response = await addInterventionNote(active._id, noteText);
      const updatedIntervention = { ...active, notes: response.data };
      setActive(updatedIntervention);
      setNotesIntervention(updatedIntervention);
      setNoteText("");
    }, "Note added.");
  };

  if (initialLoading) {
    return (
      <div className="mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <LoadingState>Loading your dashboard...</LoadingState>
        </Card>
      </div>
    );
  }

  return (
    <main id="page-top" className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 text-[#0F172A] sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Technician workspace"
        title={`Welcome, ${technician?.name || "Technician"}`}
        description="Manage your availability, location, and assigned field work."
        action={<StatusBadge available={availability} />}
      />

      <ErrorMessage>{error}</ErrorMessage>
      {success && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {success}
        </p>
      )}

      <section aria-label="Overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Availability</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <Power size={15} />
            </span>
          </div>
          <div className="mt-3">
            <StatusBadge available={availability} />
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Active interventions</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <BriefcaseBusiness size={15} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {active ? "1" : "0"}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Nearby results</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <Search size={15} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {interventions.length}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Last location update</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
              <Clock3 size={15} />
            </span>
          </div>
          <p className="mt-3 text-sm font-medium text-[#0F172A]">{formatDate(locationUpdatedAt)}</p>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
                <UserRound size={17} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">Technician Information</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">Your account and availability settings</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Name</p>
                <p className="mt-1 truncate text-sm font-medium text-[#0F172A]">
                  {technician?.name || "Not available"}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Email</p>
                <p className="mt-1 break-all text-sm font-medium text-[#0F172A]">
                  {technician?.email || "Not available"}
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Role</p>
                <p className="mt-1 text-sm font-medium capitalize text-[#0F172A]">
                  {technician?.role || "technicien"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Power size={16} className="text-[#0D9488]" />
              <span className="text-sm font-medium text-[#0F172A]">Availability</span>
              <StatusBadge available={availability} />
            </div>
            <Button
              type="button"
              variant={availability ? "secondary" : "primary"}
              disabled={!!busy}
              onClick={handleAvailability}
            >
              {busy === "availability" ? "Saving..." : availability ? "Set unavailable" : "Set available"}
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
                <MapPin size={17} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">My Location</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">Your coordinates are stored as a GeoJSON point</p>
              </div>
            </div>

            {location?.coordinates?.length === 2 ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Longitude</p>
                  <p className="mt-1 break-all font-mono text-xs font-medium text-[#0F172A]">
                    {location.coordinates[0]}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Latitude</p>
                  <p className="mt-1 break-all font-mono text-xs font-medium text-[#0F172A]">
                    {location.coordinates[1]}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Updated</p>
                  <p className="mt-1 text-xs font-medium text-[#0F172A]">{formatDate(locationUpdatedAt)}</p>
                </div>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
                No location has been saved yet.
              </p>
            )}
          </div>

          <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant={location ? "secondary" : "primary"}
              disabled={!!busy}
              onClick={handleLocation}
              className="w-full sm:w-auto"
            >
              <Navigation size={15} />
              {busy === "location" ? "Getting location..." : "Update location"}
            </Button>
          </div>
        </Card>
      </section>

      <Card id="map" className="scroll-mt-20 overflow-hidden">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 xl:flex-row xl:items-end">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] sm:text-lg">
              Intervention map
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              View interventions across all supported sectors. Select a marker for details and available actions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filter map by intervention status">
            {mapFilters.map((filter) => {
              const count = filter.value === "all"
                ? mapInterventions.length
                : mapInterventions.filter((item) => item.status === filter.value).length;
              const selected = mapFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMapFilter(filter.value)}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    selected
                      ? "border-[#0D9488] bg-teal-50 text-[#0F766E]"
                      : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {filter.label} <span className="ml-1 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-[#64748B]">
            Available · teal&nbsp;&nbsp; Assigned · blue&nbsp;&nbsp; In progress · amber&nbsp;&nbsp; Completed · slate
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setFitBoundsTrigger((current) => current + 1)}
            className="w-full sm:w-auto"
          >
            Fit visible interventions
          </Button>
        </div>

        {mapLoading && <LoadingState>Loading all map interventions...</LoadingState>}
        <ErrorMessage className="mb-3">{mapError}</ErrorMessage>
        {!mapLoading && !mapError && visibleMapInterventions.length === 0 && (
          <div className="mb-4">
            <EmptyState title={mapInterventions.length === 0 ? "No interventions to display" : "No interventions match this filter"}>
              {mapInterventions.length === 0
                ? "Interventions with valid map locations will appear here."
                : "Choose another status filter to view interventions."}
            </EmptyState>
          </div>
        )}

        <MapView
          interventions={visibleMapInterventions}
          technicianId={technician?.id}
          canTakeIntervention={availability && Boolean(location) && !active}
          onTakeIntervention={handleTakeFromMap}
          onStartIntervention={(id) => handleMapStatusChange(id, "start", startIntervention, "Intervention started.")}
          onCompleteIntervention={(id) => handleMapStatusChange(id, "complete", completeIntervention, "Intervention completed.")}
          busy={Boolean(busy)}
          fitBoundsTrigger={fitBoundsTrigger}
        />
      </Card>

      <Card id="nearby" className="scroll-mt-20">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <Search size={17} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Nearby Interventions</h2>
              <p className="mt-0.5 text-xs text-[#64748B]">Find the closest unassigned interventions</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="search-radius" className="mb-1 block text-xs font-medium text-[#64748B]">
                Search radius (km)
              </label>
              <input
                id="search-radius"
                type="number"
                min="0.1"
                max="100"
                step="0.1"
                value={radius}
                onChange={(event) => setRadius(event.target.value)}
                className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15 sm:w-36"
              />
            </div>
            <Button
              type="button"
              disabled={!!busy || !availability || !location || !!active || Number(radius) <= 0}
              onClick={handleSearch}
              className="h-9"
            >
              <Search size={15} />
              {busy === "search" ? "Searching..." : "Find interventions"}
            </Button>
          </div>
        </div>

        {(!availability || !location || active) && (
          <p className="mb-5 flex items-center gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs font-medium text-amber-800 sm:text-sm">
            <AlertCircle size={15} className="shrink-0 text-amber-600" />
            <span>
              {!availability
                ? "Set your availability to Available to search."
                : !location
                  ? "Update your location before searching."
                  : "Complete your active intervention before searching for another."}
            </span>
          </p>
        )}

        {busy === "search" ? (
          <LoadingState>Searching nearby interventions...</LoadingState>
        ) : interventions.length === 0 ? (
          <EmptyState title="No nearby results">
            Search to check for available interventions in your area.
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {interventions.map((intervention) => (
              <article
                key={intervention._id}
                className="flex min-w-0 flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="break-words text-[15px] font-semibold leading-5 text-[#0F172A]">
                      {intervention.title}
                    </h3>
                    <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 font-mono text-xs font-medium text-[#0F766E] ring-1 ring-inset ring-teal-600/20">
                      {Number(intervention.distanceKm).toFixed(2)} km
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                    {intervention.description}
                  </p>

                  <dl className="mt-4 space-y-2 rounded-lg border border-slate-100 bg-[#F8FAFC] p-3 text-xs sm:text-[13px]">
                    <div className="flex items-start justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[#64748B]">
                        <Building2 size={14} className="shrink-0 text-slate-400" />
                        <span>Site</span>
                      </dt>
                      <dd className="text-right font-medium text-[#0F172A]">
                        {intervention.site?.name || "Not provided"}
                      </dd>
                    </div>
                    {intervention.site?.address && (
                      <div className="flex items-start justify-between gap-2">
                        <dt className="flex items-center gap-1.5 text-[#64748B]">
                          <MapPin size={14} className="shrink-0 text-slate-400" />
                          <span>Address</span>
                        </dt>
                        <dd className="break-words text-right text-[#0F172A]">
                          {intervention.site.address}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[#64748B]">
                        <Layers size={14} className="shrink-0 text-slate-400" />
                        <span>Sector</span>
                      </dt>
                      <dd className="text-right font-medium text-[#0F172A]">
                        {intervention.secteur?.label || intervention.secteur?.code || "Not provided"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <Button
                  type="button"
                  disabled={!!busy || !!active || !availability}
                  onClick={() => handleTake(intervention._id)}
                  className="mt-4 w-full"
                >
                  <BriefcaseBusiness size={15} />
                  {busy === `take-${intervention._id}` ? "Taking..." : "Take intervention"}
                </Button>
              </article>
            ))}
          </div>
        )}
      </Card>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <Card
          id="active"
          className={`scroll-mt-20 xl:col-span-7 ${
            active ? "border-[#0D9488]/40 ring-1 ring-[#0D9488]/15" : ""
          }`}
        >
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  active
                    ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]"
                }`}
              >
                <BriefcaseBusiness size={17} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">Active Intervention</h2>
                <p className="mt-0.5 text-xs text-[#64748B]">Work assigned to your technician account</p>
              </div>
            </div>
            {active && <StatusBadge status={active.status} />}
          </div>

          {active && (
            <>
              <div className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
                <h3 className="text-base font-semibold text-[#0F172A] sm:text-lg">{active.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[#64748B]">{active.description}</p>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Client</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {active.client?.name || "Not available"}
                    {active.client?.email ? ` · ${active.client.email}` : ""}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Site</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {active.site?.name || "Not available"}
                    {active.site?.address ? ` · ${active.site.address}` : ""}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Sector</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {active.secteur?.label || active.secteur?.code || "Not available"}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Created</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">{formatDate(active.createdAt)}</dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Assigned to</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {active.technicien?.name || technician?.name || "You"}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-white p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Assigned on</dt>
                  <dd className="mt-1 font-medium text-[#0F172A]">
                    {formatDate(active.historique?.find((entry) => entry.statut === "affectee")?.date)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                {active.status === "affectee" && (
                  <Button
                    type="button"
                    disabled={!!busy}
                    onClick={() => handleStatusChange("start", startIntervention, "Intervention started.")}
                    className="h-10 px-5"
                  >
                    <Play size={15} />
                    {busy === "start" ? "Starting..." : "Start intervention"}
                  </Button>
                )}
                {active.status === "en_cours" && (
                  <Button
                    type="button"
                    disabled={!!busy}
                    onClick={() => handleStatusChange("complete", completeIntervention, "Intervention completed.")}
                    className="h-10 px-5"
                  >
                    <CheckCircle2 size={15} />
                    {busy === "complete" ? "Completing..." : "Complete intervention"}
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>

        <Card id="notes" className="scroll-mt-20 xl:col-span-5">
          <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <FileText size={17} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[#0F172A]">Intervention Notes</h2>
              <p className="mt-0.5 truncate text-xs text-[#64748B]">
                {notesIntervention
                  ? `Notes for: ${notesIntervention.title}`
                  : "Notes stay with the intervention after completion"}
              </p>
            </div>
          </div>

          {!notesIntervention ? (
            <p className="rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
              Take an intervention to view and add notes.
            </p>
          ) : (
            <>
              {notesIntervention.notes?.length ? (
                <ul className="mb-5 space-y-3">
                  {notesIntervention.notes.map((note, index) => (
                    <li
                      key={note._id || `${note.createdAt}-${index}`}
                      className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3.5"
                    >
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#0F172A]">
                        {note.text}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                        <UserRound size={12} />
                        <span className="font-medium text-slate-700">{note.auteur?.name || "User"}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-4 rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
                  No notes have been added yet.
                </p>
              )}

              {active && (
                <form onSubmit={handleAddNote} className="border-t border-slate-100 pt-4">
                  <label htmlFor="intervention-note" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
                    Add a note
                  </label>
                  <textarea
                    id="intervention-note"
                    required
                    maxLength={1000}
                    value={noteText}
                    onChange={(event) => setNoteText(event.target.value)}
                    placeholder="Write an update for this intervention..."
                    className="min-h-24 w-full resize-y rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
                  />
                  <div className="mt-2.5 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                    <span className="text-xs text-[#64748B] tabular-nums">
                      {noteText.length}/1000 characters
                    </span>
                    <Button type="submit" disabled={!!busy || !noteText.trim()}>
                      {busy === "note" ? "Adding note..." : "Add note"}
                    </Button>
                  </div>
                </form>
              )}

            </>
          )}
        </Card>
      </section>
    </main>
  );
}
