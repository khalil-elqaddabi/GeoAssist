import { Loader2 } from "lucide-react";

export default function LoadingState({ children = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2.5 py-8 text-sm text-slate-500"
    >
      <Loader2 size={16} className="animate-spin text-[#0D9488]" />
      <span>{children}</span>
    </div>
  );
}
