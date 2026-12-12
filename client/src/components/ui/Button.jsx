export default function Button({ variant = "primary", className = "", children, ...props }) {
  const styles = {
    primary:
      "border border-transparent bg-[#0D9488] text-white shadow-xs hover:bg-[#0F766E] active:bg-[#115E59] focus-visible:ring-[#0D9488]/30",
    secondary:
      "border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs hover:border-slate-300 hover:bg-[#F8FAFC] focus-visible:ring-slate-400/30",
    danger:
      "border border-[#E2E8F0] bg-white text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:ring-red-300/40",
  };

  return (
    <button
      className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
