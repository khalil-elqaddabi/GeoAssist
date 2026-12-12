import api from "./api";

export const getMySites = async () => {
  return await api("/sites");
};

export const createSite = async (siteData) => {
  return await api("/sites", {
    method: "POST",
    body: JSON.stringify(siteData),
  });
};

export const updateSite = async (siteId, siteData) => {
  return await api(`/sites/${siteId}`, {
    method: "PATCH",
    body: JSON.stringify(siteData),
  });
};

export const deleteSite = async (siteId) =>
  await api(`/sites/${siteId}`, {
    method: "DELETE",
  });