import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { logout } from "../../services/authService";
import Button from "../ui/Button";

const titles = {
  "/client/dashboard": "Client Dashboard",
  "/technicien/dashboard": "Technician Dashboard",
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const initials =
    user?.name
      ?.split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const currentTitle = titles[location.pathname] || "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-[#64748B] sm:inline">GeoAssist</span>
          <ChevronRight size={14} className="hidden text-slate-300 sm:inline" />
          <span className="truncate font-semibold text-[#0F172A]">{currentTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 sm:border-r sm:border-[#E2E8F0] sm:pr-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-[#0D9488] ring-1 ring-inset ring-teal-600/20">
            {initials}
          </span>
          <div className="hidden max-w-44 sm:block">
            <p className="truncate text-sm font-medium leading-none text-[#0F172A]">
              {user?.name || "GeoAssist user"}
            </p>
            <p className="mt-1 text-xs leading-none text-[#64748B]">
              {user?.role === "technicien" ? "Technician" : "Client"}
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={handleLogout}
          className="h-8 min-h-8 px-2.5 text-xs sm:px-3 sm:text-sm"
        >
          <LogOut size={15} />
          <span className="hidden sm:inline">Log out</span>
        </Button>
      </div>
    </header>
  );
}
