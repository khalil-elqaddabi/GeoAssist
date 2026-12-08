
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login"
import Dashboard from "../pages/Dashboard"
import ClientDashboard from "../pages/client/ClientDashboard"
import TechnicienDashboard from "../pages/technicien/TechnicienDashboard"
import ProtectedRoute from "./ProtectedRoute";


export default function AppRouter () {
    return (
        <BrowserRouter>
        <Routes>
            <Route path= "/" element={<Navigate to ="/login" replace/>}/>
            <Route path= "/login" element={<Login/>}/>
            <Route path= "/dashboard" element={<Dashboard/>}/>
            <Route path= "/client/dashboard" element={
                <ProtectedRoute allowedRole="client">
                    <ClientDashboard/>
                     </ProtectedRoute>
            }/>
            <Route path= "/technicien/dashboard" element={
                <ProtectedRoute allowedRole="technicien">
                    <TechnicienDashboard/>
                     </ProtectedRoute>
            }/>
            <Route path= "*" element={<Navigate to="/login" replace/>}/>
        </Routes>
        </BrowserRouter>
    )
}