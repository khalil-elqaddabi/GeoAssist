const labels = {
  a_prendre_en_charge: "Awaiting technician",
  affectee: "Assigned",
  en_cours: "In progress",
  terminee: "Completed",
};

export default function StatusBadge({ status, available }) {
  if (typeof available === "boolean") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
          available
            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
            : "bg-slate-100 text-slate-600 ring-slate-200"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            available ? "bg-emerald-500" : "bg-slate-400"
          }`}
        />
        {available ? "Available" : "Unavailable"}
      </span>
    );
  }

  const styles =
    status === "terminee"
      ? {
          badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
          dot: "bg-emerald-500",
        }
      : status === "en_cours"
        ? {
            badge: "bg-amber-50 text-amber-800 ring-amber-600/20",
            dot: "bg-amber-500",
          }
        : status === "affectee"
          ? {
              badge: "bg-blue-50 text-blue-700 ring-blue-600/20",
              dot: "bg-blue-500",
            }
          : {
              badge: "bg-slate-100 text-slate-700 ring-slate-300/80",
              dot: "bg-slate-500",
            };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {labels[status] || status || "Unknown"}
    </span>
  );
}
