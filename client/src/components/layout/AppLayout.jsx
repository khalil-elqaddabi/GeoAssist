import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function AppLayout({ role, navigation }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        role={role}
        items={navigation}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <div className="flex min-h-screen flex-col lg:pl-60">
        <Header onMenuClick={() => setMenuOpen(true)} />
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
