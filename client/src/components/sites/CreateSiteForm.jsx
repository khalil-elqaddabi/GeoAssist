import { useEffect, useState } from "react";
import { createSite } from "../../services/siteService";
import api from "../../services/api";

export default function CreateSiteForm({ onSiteCreated, selectedLocation }) {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    secteurId: "",
  });

  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingSecteurs, setLoadingSecteurs] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load active sectors
  useEffect(() => {
    const fetchSecteurs = async () => {
      try {
        const response = await api("/secteurs");
        setSecteurs(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingSecteurs(false);
      }
    };

    fetchSecteurs();
  }, []);

  // Handle inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    if (!selectedLocation) {
      setError("Please select a location on the map.");
      setLoading(false);
      return;
    }

    const secteurId = selectedLocation.secteurId || formData.secteurId;

    if (!secteurId) {
      setError("Please select a sector on the map.");
      setLoading(false);
      return;
    }

    try {
      const siteData = {
        name: formData.name,
        address: formData.address,
        secteurId,
        location: {
          type: "Point",
          coordinates: [selectedLocation.longitude, selectedLocation.latitude],
        },
      };

      await createSite(siteData);

      setSuccess("Site created successfully!");

      setFormData({
        name: "",
        address: "",
        secteurId: "",
      });

      if (onSiteCreated) {
        await onSiteCreated();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-6">
      <h2 className="text-xl font-semibold mb-5">Create New Site</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Site name */}
        <div>
          <label className="block text-sm font-medium mb-1">Site Name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
            placeholder="My House"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-sm font-medium mb-1">Address</label>

          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
            placeholder="Marrakech, Gueliz"
          />
        </div>

        {/* Sector */}
        <div>
          <label className="block text-sm font-medium mb-1">Sector</label>

          <select
            name="secteurId"
            value={selectedLocation?.secteurId || formData.secteurId}
            onChange={handleChange}
            required
            disabled={loadingSecteurs}
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select a sector</option>

            {secteurs.map((secteur) => (
              <option key={secteur._id} value={secteur._id}>
                {secteur.label}
              </option>
            ))}
          </select>
        </div>

        {/* Coordinates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Longitude</label>

            <input
              type="text"
              value={selectedLocation?.longitude ?? ""}
              readOnly
              className="w-full border rounded-lg p-3 bg-gray-50"
              placeholder="Click on map"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Latitude</label>

            <input
              type="text"
              value={selectedLocation?.latitude ?? ""}
              readOnly
              className="w-full border rounded-lg p-3 bg-gray-50"
              placeholder="Click on map"
            />
          </div>
        </div>

        {!selectedLocation && (
          <p className="text-sm text-blue-600">
            Click inside a colored sector on the map to select a location.
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        {success && <p className="text-sm text-green-600">{success}</p>}

        <button
          type="submit"
          disabled={loading || loadingSecteurs || !selectedLocation}
          className="w-full bg-blue-600 text-white rounded-lg p-3 hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Site"}
        </button>
      </form>
    </div>
  );
}
