import { AlertCircle } from "lucide-react";

export default function ErrorMessage({ children, className = "" }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className={`flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-sm text-red-700 ${className}`}
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
      <span>{children}</span>
    </p>
  );
}
