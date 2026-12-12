
import api from "./api";

export const updateAvailability = async (availability) => {
  return await api("/technicians/availability", {
    method: "PATCH",
    body: JSON.stringify({ availability }),
  });
};

export const updateTechnicianLocation = async (location) => {
  return await api("/technicians/location", {
    method: "PATCH",
    body: JSON.stringify({ location }),
  });
};

export const getNearbyInterventions = async (radius) => {
  return await api(`/technicians/interventions/nearby?radius=${radius}`);
};

export const getTechnicianMapInterventions = async () =>
  await api("/technicians/interventions/map");

export const takeIntervention = async (interventionId) => {
  return await api(`/technicians/interventions/${interventionId}/take`, {
    method: "PATCH",
  });
};

export const getActiveIntervention = async () =>
  await api("/technicians/interventions/active");

export const getLatestTechnicianIntervention = async () =>
  await api("/technicians/interventions/latest");

export const startIntervention = async (interventionId) =>
  await api(`/technicians/interventions/${interventionId}/start`, { method: "PATCH" });

export const completeIntervention = async (interventionId) =>
  await api(`/technicians/interventions/${interventionId}/complete`, { method: "PATCH" });

export const addInterventionNote = async (interventionId, text) =>
  await api(`/technicians/interventions/${interventionId}/notes`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
