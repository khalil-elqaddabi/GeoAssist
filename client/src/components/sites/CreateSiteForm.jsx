import { useEffect, useState } from "react";
import { Building2, CheckCircle2, MapPin } from "lucide-react";
import { createSite } from "../../services/siteService";
import api from "../../services/api";
import Button from "../ui/Button";
import ErrorMessage from "../ui/ErrorMessage";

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

  const inputClass =
    "h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15";

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
          <Building2 size={16} />
        </span>
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Create a site</h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Choose a point on the map, then add its details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Site name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Site name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="My House"
          />
        </div>

        {/* Address */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Address</label>

          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Marrakech, Gueliz"
          />
        </div>

        {/* Sector */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Sector</label>

          <select
            name="secteurId"
            value={selectedLocation?.secteurId || formData.secteurId}
            onChange={handleChange}
            required
            disabled={loadingSecteurs || Boolean(selectedLocation?.secteurId)}
            className={`${inputClass} disabled:bg-[#F8FAFC] disabled:text-[#64748B]`}
          >
            <option value="">Select a sector</option>

            {secteurs.map((secteur) => (
              <option key={secteur._id} value={secteur._id}>
                {secteur.label}
              </option>
            ))}
          </select>
          {selectedLocation?.secteurId && (
            <p className="mt-1.5 text-xs text-[#64748B]">
              Sector is determined by the selected point on the map.
            </p>
          )}
        </div>

        {/* Coordinates */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Longitude
            </label>

            <input
              type="text"
              value={selectedLocation?.longitude ?? ""}
              readOnly
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 font-mono text-xs text-[#64748B] outline-none placeholder:font-sans placeholder:text-slate-400"
              placeholder="Click on map"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Latitude
            </label>

            <input
              type="text"
              value={selectedLocation?.latitude ?? ""}
              readOnly
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 font-mono text-xs text-[#64748B] outline-none placeholder:font-sans placeholder:text-slate-400"
              placeholder="Click on map"
            />
          </div>
        </div>

        {!selectedLocation && (
          <p className="flex items-start gap-2 rounded-lg border border-teal-200/80 bg-teal-50/70 p-3 text-xs leading-5 text-teal-900">
            <MapPin size={15} className="mt-0.5 shrink-0 text-[#0D9488]" />
            <span>Click inside a colored sector on the map to select a location.</span>
          </p>
        )}

        <ErrorMessage>{error}</ErrorMessage>

        {success && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{success}</span>
          </p>
        )}

        <Button
          type="submit"
          disabled={loading || loadingSecteurs || !selectedLocation}
          className="h-10 w-full"
        >
          {loading ? "Creating..." : "Create Site"}
        </Button>
      </form>
    </div>
  );
}
