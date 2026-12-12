import { useState } from "react";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { createIntervention } from "../../services/interventionService";
import Button from "../ui/Button";
import ErrorMessage from "../ui/ErrorMessage";

const hasValidPoint = (location) => {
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

export default function CreateInterventionForm({ sites = [], onInterventionCreated }) {
  const [formData, setFormData] = useState({ title: "", description: "", siteId: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedSite = sites.find((site) => site._id === formData.siteId);
  const selectedSiteHasValidLocation = hasValidPoint(selectedSite?.location);
  const selectedSiteHasSector = Boolean(selectedSite?.secteur?._id);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedSite) {
      setError("Please select a site.");
      return;
    }

    if (!selectedSiteHasValidLocation) {
      setError("This site has no valid saved location. Edit the site before creating an intervention.");
      return;
    }

    if (!selectedSiteHasSector) {
      setError("This site has no sector. Select a valid site before creating an intervention.");
      return;
    }

    setLoading(true);
    try {
      await createIntervention({
        title: formData.title,
        description: formData.description,
        siteId: selectedSite._id,
      });
      setSuccess("Intervention created successfully.");
      setFormData({ title: "", description: "", siteId: "" });
      await onInterventionCreated?.();
    } catch (requestError) {
      setError(requestError.message || "Could not create this intervention.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15";

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
          <ClipboardList size={16} />
        </span>
        <div>
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Create an intervention</h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            The intervention will use the selected site’s saved location and sector.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-intervention-title" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Title
          </label>
          <input
            id="new-intervention-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Internet connection problem"
          />
        </div>

        <div>
          <label htmlFor="new-intervention-description" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Description
          </label>
          <textarea
            id="new-intervention-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="min-h-24 w-full resize-y rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
            placeholder="Describe the issue..."
          />
        </div>

        <div>
          <label htmlFor="new-intervention-site" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Site
          </label>
          <select
            id="new-intervention-site"
            name="siteId"
            value={formData.siteId}
            onChange={handleChange}
            required
            disabled={sites.length === 0}
            className={`${inputClass} disabled:bg-[#F8FAFC] disabled:text-[#64748B]`}
          >
            <option value="">Select a site</option>
            {sites.map((site) => (
              <option key={site._id} value={site._id}>
                {site.name}
              </option>
            ))}
          </select>
          {sites.length === 0 && (
            <p className="mt-1.5 text-xs text-[#64748B]">
              Create a site before submitting an intervention.
            </p>
          )}
          {selectedSite && !selectedSiteHasValidLocation && (
            <ErrorMessage className="mt-2">
              This site has no valid saved location. Edit the site before creating an intervention.
            </ErrorMessage>
          )}
        </div>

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
          disabled={loading || !selectedSite || !selectedSiteHasValidLocation || !selectedSiteHasSector}
          className="h-10 w-full"
        >
          {loading ? "Creating..." : "Create intervention"}
        </Button>
      </form>
    </section>
  );
}
