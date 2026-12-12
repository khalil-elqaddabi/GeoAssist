import { Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../services/authService";

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex justify-between items-center bg-white p-4 shadow-sm">
        <h1 className="text-xl font-bold">GeoAssist</h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}