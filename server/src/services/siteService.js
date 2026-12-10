import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import Intervention from "../models/Intervention.js";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";

export const getSites = async (clientId) => {
  const sites = await Site.find({
    client: clientId,
  })
    .populate("secteur", "code label color")
    .sort({ createdAt: -1 });

  return sites;
};

export const createSite = async (siteData, clientId) => {
  const { name, address, secteurId, location } = siteData;

  const secteur = await Secteur.findOne({
    _id: secteurId,
    isActive: true,
  });

  if (!secteur) {
    const error = new Error("Invalid secteur");
    error.statusCode = 400;
    throw error;
  }
  const sitePoint = point(location.coordinates);

  const isInsideSector = booleanPointInPolygon(sitePoint, secteur.boundary);
  //   console.log(isInsideSector);

  if (!isInsideSector) {
    const error = new Error("Location is outside the selected sector");
    error.statusCode = 400;
    throw error;
  }

  const site = await Site.create({
    name,
    address,
    client: clientId,
    secteur: secteur._id,
    location,
  });
  return site;
};

export const updateSite = async (siteId, siteData, clientId) => {
  //find the site and verify ownership
  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });

  if (!site) {
    const error = new Error("Site not found");
    error.statusCode = 404;
    throw error;
  }

  // check if the site has interventions
  const hasInterventions = await Intervention.exists({
    site: siteId,
  });
  if (
    hasInterventions &&
    (siteData.location !== undefined || siteData.secteurId !== undefined)
  ) {
    const error = new Error(
      "Site location and sector cannot be changed after the first intervention",
    );
    error.statusCode = 400;
    throw error;
  }

  // update name and address
  if (siteData.name !== undefined) {
    site.name = siteData.name;
  }

  if (siteData.address !== undefined) {
    site.address = siteData.address;
  }

  // Allow location and sector updates only
  // before the first intervention
  if (!hasInterventions) {
    if (siteData.location !== undefined) {
      site.location = siteData.location;
    }

    if (siteData.secteurId !== undefined) {
      const secteur = await Secteur.findOne({
        _id: siteData.secteurId,
        isActive: true,
      });

      if (!secteur) {
        const error = new Error("Invalid or inactive secteur");
        error.statusCode = 400;
        throw error;
      }

      site.secteur = secteur._id;
    }
  }

  await site.save();

  return site;
};

export const deleteSite = async (siteId, clientId) => {
  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });
  if (!site) {
    const error = new Error("Site not found");
    error.statusCode = 404;
    throw error;
  }

  const hasInterventions = await Intervention.exists({
    site: siteId,
  });

  if (hasInterventions) {
    const error = new Error("Cannot delete a site that has interventions");
    error.statusCode = 400;
    throw error;
  }

  await site.deleteOne();

  return site;
};
