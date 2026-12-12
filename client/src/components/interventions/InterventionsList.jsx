import { useState } from "react";
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock3,
  Layers,
  Pencil,
  Send,
  Trash2,
  UserRound,
} from "lucide-react";
import {
  addClientInterventionNote,
  getInterventionById,
} from "../../services/interventionService";
import Button from "../ui/Button";
import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import ErrorMessage from "../ui/ErrorMessage";
import StatusBadge from "../ui/StatusBadge";

const historyLabels = {
  a_prendre_en_charge: "Awaiting technician",
  affectee: "Assigned",
  en_cours: "In progress",
  terminee: "Completed",
};

function InterventionCard({ intervention, onEdit, onDelete, deletingId, onRefresh }) {
  const [details, setDetails] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const canEdit = intervention.status === "a_prendre_en_charge" && !intervention.technicien;
  const canDelete =
    canEdit &&
    (intervention.notes?.length || 0) === 0 &&
    (intervention.historique?.length || 0) <= 1;

  const toggleDetails = async () => {
    if (detailsOpen) {
      setDetailsOpen(false);
      return;
    }

    setDetailsOpen(true);
    if (details) return;

    setLoadingDetails(true);
    setDetailsError("");
    try {
      const response = await getInterventionById(intervention._id);
      setDetails(response.data);
    } catch (error) {
      setDetailsError(error.message || "Could not load intervention details.");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleAddNote = async (event) => {
    event.preventDefault();
    if (!noteText.trim()) return;

    setSavingNote(true);
    setDetailsError("");
    try {
      await addClientInterventionNote(intervention._id, noteText);
      const response = await getInterventionById(intervention._id);
      setDetails(response.data);
      setNoteText("");
      await onRefresh?.();
    } catch (error) {
      setDetailsError(error.message || "Could not add this note.");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <Card className="flex flex-col justify-between p-5 transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="break-words text-[15px] font-semibold leading-5 text-[#0F172A]">
            {intervention.title}
          </h3>
          <div className="shrink-0">
            <StatusBadge status={intervention.status} />
          </div>
        </div>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
          {intervention.description}
        </p>

        <dl className="mt-4 space-y-2 rounded-lg border border-slate-100 bg-[#F8FAFC] p-3 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-[#64748B]"><Building2 size={14} />Site</dt>
            <dd className="truncate font-medium text-[#0F172A]">{intervention.site?.name || "Unknown"}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-[#64748B]"><Layers size={14} />Sector</dt>
            <dd className="truncate font-medium text-[#0F172A]">{intervention.secteur?.label || "Unknown"}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-[#64748B]"><Calendar size={14} />Created</dt>
            <dd className="font-medium text-[#0F172A]">
              {intervention.createdAt ? new Date(intervention.createdAt).toLocaleDateString() : "Date unavailable"}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={toggleDetails}
          aria-expanded={detailsOpen}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:text-[#115E59]"
        >
          {detailsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {detailsOpen ? "Hide details" : "View notes and history"}
        </button>

        {detailsOpen && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            {loadingDetails ? (
              <p className="text-sm text-[#64748B]">Loading details...</p>
            ) : details && (
              <>
                <section>
                  <h4 className="text-sm font-semibold text-[#0F172A]">Status history</h4>
                  {details.historique?.length ? (
                    <ol className="mt-2 space-y-2">
                      {details.historique.map((entry, index) => (
                        <li key={entry._id || `${entry.statut}-${entry.date}-${index}`} className="flex gap-2 text-xs text-[#64748B]">
                          <Clock3 size={14} className="mt-0.5 shrink-0" />
                          <span>
                            <strong className="font-medium text-[#0F172A]">{historyLabels[entry.statut] || entry.statut}</strong>
                            {entry.acteur?.name ? ` · ${entry.acteur.name}` : ""}
                            {entry.date ? ` · ${new Date(entry.date).toLocaleString()}` : ""}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : <p className="mt-2 text-xs text-[#64748B]">No history available.</p>}
                </section>

                <section>
                  <h4 className="text-sm font-semibold text-[#0F172A]">Notes</h4>
                  {details.notes?.length ? (
                    <ul className="mt-2 space-y-2">
                      {details.notes.map((note, index) => (
                        <li key={note._id || `${note.createdAt}-${index}`} className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
                          <p className="whitespace-pre-wrap break-words text-sm text-[#0F172A]">{note.text}</p>
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#64748B]">
                            <UserRound size={13} />{note.auteur?.name || "User"}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-2 text-xs text-[#64748B]">No notes yet.</p>}
                </section>

                {details.status !== "terminee" && (
                  <form onSubmit={handleAddNote} className="space-y-2 border-t border-slate-100 pt-3">
                    <label htmlFor={`note-${intervention._id}`} className="block text-sm font-medium text-[#0F172A]">Add a note</label>
                    <textarea
                      id={`note-${intervention._id}`}
                      value={noteText}
                      onChange={(event) => setNoteText(event.target.value)}
                      required
                      minLength={1}
                      maxLength={1000}
                      rows={3}
                      placeholder="Write an update..."
                      className="w-full resize-y rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#64748B]">{noteText.length}/1000</span>
                      <Button type="submit" disabled={savingNote || !noteText.trim()}>
                        <Send size={14} />{savingNote ? "Adding..." : "Add note"}
                      </Button>
                    </div>
                  </form>
                )}
              </>
            )}
            <ErrorMessage>{detailsError}</ErrorMessage>
          </div>
        )}
      </div>

      {(canEdit || canDelete) && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
          {canEdit && (
            <Button type="button" variant="secondary" onClick={() => onEdit(intervention)} className="h-8 min-h-8 px-3 text-xs">
              <Pencil size={13} />Edit
            </Button>
          )}
          {canDelete && (
            <Button type="button" variant="danger" disabled={deletingId === intervention._id} onClick={() => onDelete(intervention._id)} className="h-8 min-h-8 px-3 text-xs">
              <Trash2 size={13} />{deletingId === intervention._id ? "Deleting..." : "Delete"}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

export default function InterventionsList({
  interventions = [],
  onEdit,
  onDelete,
  onRefresh,
  deletingId = "",
}) {
  if (interventions.length === 0) {
    return <EmptyState title="No interventions yet">Create a request to see its progress here.</EmptyState>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {interventions.map((intervention) => (
        <InterventionCard
          key={intervention._id}
          intervention={intervention}
          onEdit={onEdit}
          onDelete={onDelete}
          onRefresh={onRefresh}
          deletingId={deletingId}
        />
      ))}
    </div>
  );
}
