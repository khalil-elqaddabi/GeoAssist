import { useEffect, useState } from "react";

import MapView from "../../components/map/MapView";
import CreateSiteForm from "../../components/sites/CreateSiteForm";
import EditSiteForm from "../../components/sites/EditSiteForm";
import { getMySites, deleteSite } from "../../services/siteService";


export default function ClientDashboard() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [editingSite, setEditingSite] = useState(null);

  // Fetch client's sites
  const fetchSites = async () => {
    try {
      setError("");
      const response = await getMySites();
      setSites(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial loading
  useEffect(() => {
    let ignore = false;

    const loadSites = async () => {
      try {
        const response = await getMySites();

        if (!ignore) {
          setSites(response.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadSites();

    return () => {
      ignore = true;
    };
  }, []);

  // Refresh after creation
  const handleSiteCreated = async () => {
    await fetchSites();
  };

  // Refresh after update
  const handleSiteUpdated = async () => {
    await fetchSites();
    setEditingSite(null);
  };
  const handleDeleteSite = async (siteId) => {
  try {
    await deleteSite(siteId);
    await fetchSites();
  } catch (err) {
    setError(err.message);
  }
};

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">GeoAssist Dashboard</h1>

      {/* Edit Form */}
      {editingSite && (
        <EditSiteForm
          key={editingSite._id}
          site={editingSite}
          onSiteUpdated={handleSiteUpdated}
          onCancel={() => setEditingSite(null)}
        />
      )}

      {/* Create Form */}
      {!editingSite && (
        <CreateSiteForm
          onSiteCreated={handleSiteCreated}
          selectedLocation={selectedLocation}
        />
      )}

      {/* Map */}
      <MapView sites={sites} onLocationSelect={setSelectedLocation} />

      {/* Sites List */}
      <section className="mt-6">
        <h2 className="text-xl font-semibold mb-4">
          My Sites ({sites.length})
        </h2>

        {loading && <p>Loading sites...</p>}

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {!loading && !error && sites.length === 0 && (
          <p className="text-gray-500">You don't have any sites yet.</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sites.map((site) => (
            <div
              key={site._id}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-lg">{site.name}</h3>

                <span
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: site.secteur?.color || "#2563eb",
                  }}
                />
              </div>

              <p className="text-gray-600 text-sm">{site.address}</p>

              <p className="mt-3 text-sm font-medium">
                Sector: {site.secteur?.label || "Unknown"}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                Code: {site.secteur?.code || "N/A"}
              </p>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setEditingSite(site)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Edit
                </button>
                <button onClick={() => handleDeleteSite(site._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
