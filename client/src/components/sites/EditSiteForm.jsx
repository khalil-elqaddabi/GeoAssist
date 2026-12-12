import { useState } from "react";
import { CheckCircle2, Pencil } from "lucide-react";
import { updateSite } from "../../services/siteService";
import Button from "../ui/Button";
import ErrorMessage from "../ui/ErrorMessage";

export default function EditSiteForm({ site, onSiteUpdated, onCancel }) {
  const [formData, setFormData] = useState(() => ({
    name: site?.name || "",
    address: site?.address || "",
  }));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit updated site
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await updateSite(site._id, formData);

      setSuccess("Site updated successfully!");

      if (onSiteUpdated) {
        await onSiteUpdated();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!site) return null;

  const inputClass =
    "h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15";

  return (
    <div className="rounded-xl border border-[#0D9488]/30 bg-white p-5 shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] ring-1 ring-[#0D9488]/10 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
          <Pencil size={15} />
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold text-[#0F172A]">
            Edit site: {site.name}
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Update the name or address of this service location.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Site Name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#0F172A]">Site name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Site name"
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
            placeholder="Site address"
          />
        </div>

        {/* Error */}
        <ErrorMessage>{error}</ErrorMessage>

        {/* Success */}
        {success && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{success}</span>
          </p>
        )}

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <Button
            type="button"
            onClick={onCancel}
            disabled={loading}
            variant="secondary"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={loading}
            className="sm:flex-1"
          >
            {loading ? "Updating..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
