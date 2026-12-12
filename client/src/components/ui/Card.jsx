export default function Card({ className = "", children, ...props }) {
  const defaultPadding = className.includes("p-") ? "" : "p-5 sm:p-6";
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] ${defaultPadding} ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}
