import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import ClientDashboard from "../pages/client/ClientDashboard";
import TechnicienDashboard from "../pages/technicien/TechnicienDashboard";
import ProtectedRoute from "./ProtectedRoute";
import ClientLayout from "../layouts/ClientLayout";
import TechnicianLayout from "../layouts/TechnicianLayout";

function DashboardRedirect() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (user?.role === "client") return <Navigate to="/client/dashboard" replace />;
  if (user?.role === "technicien") return <Navigate to="/technicien/dashboard" replace />;
  return <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route element={<ProtectedRoute allowedRole="client"><ClientLayout /></ProtectedRoute>}>
          <Route path="/client/dashboard" element={<ClientDashboard />} />
        </Route>
        <Route element={<ProtectedRoute allowedRole="technicien"><TechnicianLayout /></ProtectedRoute>}>
          <Route path="/technicien/dashboard" element={<TechnicienDashboard />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
