
import api from "./api";

// Get current authenticated user
export const getCurrentUser = async () => {
  return await api("/auth/me");
};

// Logout
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
