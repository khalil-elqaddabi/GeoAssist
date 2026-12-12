
import api from "./api";

export const getMyInterventions = async () => {
  return await api("/interventions");
};

export const getInterventionById = async (interventionId) => {
  return await api(`/interventions/${interventionId}`);
};

export const createIntervention = async (interventionData) => {
  return await api("/interventions", {
    method: "POST",
    body: JSON.stringify(interventionData),
  });
};

export const updateIntervention = async (interventionId, data) => {
  return await api(`/interventions/${interventionId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

export const deleteIntervention = async (interventionId) => {
  return await api(`/interventions/${interventionId}`, {
    method: "DELETE",
  });
};

export const addClientInterventionNote = async (interventionId, text) => {
  return await api(`/interventions/${interventionId}/notes`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
};
