import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map,
  MapPinned,
  X,
} from "lucide-react";
import { logout } from "../../services/authService";

const iconMap = {
  dashboard: LayoutDashboard,
  sites: Building2,
  map: Map,
  interventions: ClipboardList,
  work: BriefcaseBusiness,
};

export default function Sidebar({ role, items = [], open = false, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const initialSection = window.location.hash || "#page-top";
  const [activeSection, setActiveSection] = useState(initialSection);
  const isTechnician = role === "technicien";
  const dashboardPath = isTechnician ? "/technicien/dashboard" : "/client/dashboard";

  const initials =
    (user?.name || "U")
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate("/login", { replace: true });
  };

  const navigation = (
    <div className="flex h-full flex-col bg-white text-[#64748B]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5">
        <Link
          to={dashboardPath}
          onClick={() => {
            setActiveSection("#page-top");
            onClose?.();
          }}
          className="flex items-center gap-2.5 text-[#0F172A]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488] text-white shadow-xs">
            <MapPinned size={17} />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none tracking-tight text-[#0F172A]">
              GeoAssist
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
              Field Operations
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Workspace
        </p>
        <nav aria-label="Main navigation" className="space-y-1">
          {items.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard;
            const selected =
              item.href === "#page-top"
                ? location.pathname === dashboardPath && activeSection === "#page-top"
                : activeSection === item.href;

            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  setActiveSection(item.href);
                  onClose?.();
                }}
                aria-current={selected ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  selected
                    ? "bg-teal-50/90 text-[#0F766E]"
                    : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                }`}
              >
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-[#0D9488]"
                  />
                )}
                <Icon
                  size={17}
                  className={
                    selected
                      ? "text-[#0D9488]"
                      : "text-slate-400 transition-colors group-hover:text-[#0F172A]"
                  }
                />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t border-[#E2E8F0] p-3">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-[#0D9488] ring-1 ring-inset ring-teal-600/20">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#0F172A]">
                {user?.name || "GeoAssist user"}
              </p>
              <p className="text-xs capitalize text-[#64748B]">
                {isTechnician ? "Technician" : "Client"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="shrink-0 cursor-pointer rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-white hover:text-[#0F172A]"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        {navigation}
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col border-r border-[#E2E8F0] bg-white shadow-lg">
            {navigation}
          </aside>
        </div>
      )}
    </>
  );
}
