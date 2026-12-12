
import api from "./api";

export const getCurrentUser = async () => {
  return await api("/auth/me");
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
