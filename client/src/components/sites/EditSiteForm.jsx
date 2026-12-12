import { useState } from "react";
import { updateSite } from "../../services/siteService";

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

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-6">
      <h2 className="text-xl font-semibold mb-5">Edit Site: {site.name}</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Site Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Site Name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
            placeholder="Site name"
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
            placeholder="Site address"
          />
        </div>

        {/* Error */}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* Success */}
        {success && <p className="text-sm text-green-600">{success}</p>}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Updating..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="bg-gray-200 px-5 py-2 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
