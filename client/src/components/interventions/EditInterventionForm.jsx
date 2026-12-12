import { useState } from "react";
import { CheckCircle2, Pencil } from "lucide-react";
import { updateIntervention } from "../../services/interventionService";
import Button from "../ui/Button";
import ErrorMessage from "../ui/ErrorMessage";

export default function EditInterventionForm({ intervention, onInterventionUpdated, onCancel }) {
  const [formData, setFormData] = useState({ title: intervention?.title || "", description: intervention?.description || "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await updateIntervention(intervention._id, formData);
      setSuccess("Intervention updated successfully.");
      await onInterventionUpdated?.();
    } catch (requestError) {
      setError(requestError.message || "Could not update this intervention.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15";

  return (
    <section className="rounded-xl border border-[#0D9488]/30 bg-white p-5 shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] ring-1 ring-[#0D9488]/10 sm:p-6">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-[#0D9488]">
          <Pencil size={15} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[#0F172A]">Edit intervention</h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Update the request title or description before assignment.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-intervention-title" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Title
          </label>
          <input
            id="edit-intervention-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="edit-intervention-description" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
            Description
          </label>
          <textarea
            id="edit-intervention-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="min-h-24 w-full resize-y rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
          />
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

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </section>
  );
}
