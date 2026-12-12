import { useEffect, useState } from "react";
import { BriefcaseBusiness, MapPin, MapPinned, Pencil, Trash2 } from "lucide-react";
import MapView from "../../components/map/MapView";
import CreateSiteForm from "../../components/sites/CreateSiteForm";
import EditSiteForm from "../../components/sites/EditSiteForm";
import CreateInterventionForm from "../../components/interventions/CreateInterventionForm";
import EditInterventionForm from "../../components/interventions/EditInterventionForm";
import InterventionsList from "../../components/interventions/InterventionsList";
import {
  getMySites,
  deleteSite,
} from "../../services/siteService";
import {
  getMyInterventions,
  deleteIntervention,
} from "../../services/interventionService";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import ErrorMessage from "../../components/ui/ErrorMessage";
import LoadingState from "../../components/ui/LoadingState";
import PageHeader from "../../components/ui/PageHeader";

export default function ClientDashboard() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const [sites, setSites] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [loadingInterventions, setLoadingInterventions] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [editingSite, setEditingSite] = useState(null);
  const [editingIntervention, setEditingIntervention] = useState(null);

  const fetchSites = async () => {
    try {
      setError("");
      const response = await getMySites();
      setSites(response.data || []);
    } catch (requestError) {
      setError(requestError.message || "Could not load sites.");
    } finally {
      setLoadingSites(false);
    }
  };

  const fetchInterventions = async () => {
    try {
      setError("");
      const response = await getMyInterventions();
      setInterventions(response.data || []);
    } catch (requestError) {
      setError(requestError.message || "Could not load interventions.");
    } finally {
      setLoadingInterventions(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const loadDashboard = async () => {
      try {
        const [siteResponse, interventionResponse] = await Promise.all([getMySites(), getMyInterventions()]);
        if (!ignore) {
          setSites(siteResponse.data || []);
          setInterventions(interventionResponse.data || []);
        }
      } catch (requestError) {
        if (!ignore) setError(requestError.message || "Could not load your dashboard.");
      } finally {
        if (!ignore) {
          setLoadingSites(false);
          setLoadingInterventions(false);
        }
      }
    };
    loadDashboard();
    return () => { ignore = true; };
  }, []);

  const handleDeleteSite = async (siteId) => {
    setBusyId(siteId);
    setError("");
    setSuccess("");
    try {
      await deleteSite(siteId);
      await fetchSites();
      setSuccess("Site deleted.");
    } catch (requestError) {
      setError(requestError.message || "Could not delete this site.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteIntervention = async (interventionId) => {
    setBusyId(interventionId);
    setError("");
    setSuccess("");
    try {
      await deleteIntervention(interventionId);
      setInterventions((current) => current.filter((item) => item._id !== interventionId));
      setSuccess("Intervention deleted.");
    } catch (requestError) {
      setError(requestError.message || "Could not delete this intervention.");
    } finally {
      setBusyId("");
    }
  };

  const pendingCount = interventions.filter((item) => item.status === "a_prendre_en_charge").length;

  return (
    <main id="page-top" className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Client workspace"
        title={`Welcome${storedUser?.name ? `, ${storedUser.name}` : ""}`}
        description="Manage your service locations and track intervention requests."
      />

      <ErrorMessage>{error}</ErrorMessage>
      {success && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {success}
        </p>
      )}

      <section aria-label="Overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Sites</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <MapPin size={16} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {loadingSites ? "—" : sites.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Registered service locations</p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Interventions</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
              <BriefcaseBusiness size={16} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {loadingInterventions ? "—" : interventions.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Total submitted requests</p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Awaiting technician</p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
              <BriefcaseBusiness size={16} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {loadingInterventions ? "—" : pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Pending assignment</p>
        </Card>
      </section>

      <section id="map" className="scroll-mt-20">
        <Card className="overflow-hidden p-4 sm:p-5">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] sm:text-lg">
                Service area map
              </h2>
              <p className="mt-0.5 text-sm text-[#64748B]">
                Choose a point inside a colored sector when creating or editing a site.
              </p>
            </div>
            {selectedLocation && (
              <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-teal-200/80 bg-teal-50 px-3 py-1.5 text-xs font-medium text-[#0F766E]">
                <MapPinned size={14} className="shrink-0 text-[#0D9488]" />
                <span className="font-mono">
                  {selectedLocation.longitude.toFixed(5)}, {selectedLocation.latitude.toFixed(5)}
                </span>
              </div>
            )}
          </div>
          <MapView sites={sites} onLocationSelect={setSelectedLocation} />
        </Card>
      </section>

      <section id="sites" className="scroll-mt-20 space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] sm:text-lg">Sites</h2>
            <p className="mt-0.5 text-sm text-[#64748B]">Your registered service locations.</p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
            {sites.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 xl:col-span-4">
            {editingSite ? (
              <EditSiteForm
                key={editingSite._id}
                site={editingSite}
                onSiteUpdated={async () => {
                  await fetchSites();
                  setEditingSite(null);
                  setSuccess("Site updated.");
                }}
                onCancel={() => setEditingSite(null)}
              />
            ) : (
              <CreateSiteForm
                onSiteCreated={async () => {
                  await fetchSites();
                  setSuccess("Site created.");
                }}
                selectedLocation={selectedLocation}
              />
            )}
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            {loadingSites ? (
              <Card>
                <LoadingState>Loading your sites...</LoadingState>
              </Card>
            ) : sites.length === 0 ? (
              <EmptyState title="No sites yet">
                Select a point on the map and add your first service location.
              </EmptyState>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {sites.map((site) => (
                  <Card
                    key={site._id}
                    className="flex flex-col justify-between p-5 transition-colors hover:border-slate-300"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-slate-100"
                            style={{ backgroundColor: site.secteur?.color || "#0D9488" }}
                          />
                          <div className="min-w-0">
                            <h3 className="break-words text-[15px] font-semibold leading-5 text-[#0F172A]">
                              {site.name}
                            </h3>
                            <p className="mt-1 flex items-start gap-1.5 break-words text-sm text-[#64748B]">
                              <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" />
                              <span>{site.address}</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-[#F8FAFC] px-3 py-2 text-xs">
                        <span className="truncate font-medium text-[#0F172A]">
                          {site.secteur?.label || "Sector unavailable"}
                        </span>
                        <span className="shrink-0 rounded border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#64748B]">
                          {site.secteur?.code || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3.5">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setEditingSite(site)}
                        className="h-8 min-h-8 px-3 text-xs"
                      >
                        <Pencil size={13} />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        disabled={busyId === site._id}
                        onClick={() => handleDeleteSite(site._id)}
                        className="h-8 min-h-8 px-3 text-xs"
                      >
                        <Trash2 size={13} />
                        {busyId === site._id ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="interventions" className="scroll-mt-20 space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] sm:text-lg">Interventions</h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              Create a service request and follow its progress.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
            {interventions.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 xl:col-span-4">
            {editingIntervention ? (
              <EditInterventionForm
                key={editingIntervention._id}
                intervention={editingIntervention}
                onInterventionUpdated={async () => {
                  await fetchInterventions();
                  setEditingIntervention(null);
                  setSuccess("Intervention updated.");
                }}
                onCancel={() => setEditingIntervention(null)}
              />
            ) : (
              <CreateInterventionForm
                sites={sites}
                onInterventionCreated={async () => {
                  await fetchInterventions();
                  setSuccess("Intervention created.");
                }}
              />
            )}
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            {loadingInterventions ? (
              <Card>
                <LoadingState>Loading your interventions...</LoadingState>
              </Card>
            ) : (
              <InterventionsList
                interventions={interventions}
                onEdit={setEditingIntervention}
                onDelete={handleDeleteIntervention}
                onRefresh={fetchInterventions}
                deletingId={busyId}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
