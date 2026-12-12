import { Inbox } from "lucide-react";

export default function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
        <Inbox size={18} />
      </span>
      <p className="text-sm font-medium text-slate-900">{title}</p>
      {children && (
        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500 sm:text-sm">
          {children}
        </p>
      )}
    </div>
  );
}
