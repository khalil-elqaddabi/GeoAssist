import mongoose from "mongoose";
import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import Intervention from "../models/Intervention.js";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const validateText = (value, fieldName) => {
  if (typeof value !== "string" || !value.trim()) {
    throw badRequest(`${fieldName} is required`);
  }
};

const validateLocation = (location) => {
  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    throw badRequest("Location must be a GeoJSON Point with longitude and latitude");
  }

  const [longitude, latitude] = location.coordinates;
  if (
    typeof longitude !== "number" ||
    typeof latitude !== "number" ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < -180 || longitude > 180 ||
    latitude < -90 || latitude > 90
  ) {
    throw badRequest("Location coordinates are invalid");
  }
};

const getActiveSector = async (sectorId) => {
  if (!mongoose.isValidObjectId(sectorId)) {
    throw badRequest("A valid sector ID is required");
  }

  const sector = await Secteur.findOne({ _id: sectorId, isActive: true });
  if (!sector) {
    const error = new Error("Sector not found or inactive");
    error.statusCode = 404;
    throw error;
  }
  return sector;
};

const validatePointInSector = (location, sector) => {
  const isInside = booleanPointInPolygon(point(location.coordinates), sector.boundary);
  if (!isInside) {
    throw badRequest("Location is outside the selected sector");
  }
};

export const getSites = async (clientId) => {
  return Site.find({ client: clientId })
    .populate("secteur", "code label color")
    .sort({ createdAt: -1 });
};

export const createSite = async (siteData = {}, clientId) => {
  if (!siteData || typeof siteData !== "object" || Array.isArray(siteData)) {
    throw badRequest("Site data must be an object");
  }

  const { name, address, secteurId, location } = siteData;
  validateText(name, "Site name");
  validateText(address, "Site address");
  validateLocation(location);

  const sector = await getActiveSector(secteurId);
  validatePointInSector(location, sector);

  return Site.create({
    name: name.trim(),
    address: address.trim(),
    client: clientId,
    secteur: sector._id,
    location,
  });
};

export const updateSite = async (siteId, siteData = {}, clientId) => {
  if (!siteData || typeof siteData !== "object" || Array.isArray(siteData)) {
    throw badRequest("Site data must be an object");
  }

  if (!mongoose.isValidObjectId(siteId)) {
    throw badRequest("Invalid site ID");
  }

  const site = await Site.findOne({ _id: siteId, client: clientId });
  if (!site) {
    const error = new Error("Site not found");
    error.statusCode = 404;
    throw error;
  }

  const allowedFields = ["name", "address", "location", "secteurId"];
  const receivedFields = Object.keys(siteData);
  if (
    receivedFields.length === 0 ||
    receivedFields.some((field) => !allowedFields.includes(field))
  ) {
    throw badRequest("Provide valid site fields to update");
  }

  const locationOrSectorChanged =
    siteData.location !== undefined || siteData.secteurId !== undefined;
  if (locationOrSectorChanged) {
    const hasInterventions = await Intervention.exists({ site: siteId });
    if (hasInterventions) {
      const error = new Error(
        "Site location and sector cannot be changed after an intervention exists",
      );
      error.statusCode = 409;
      throw error;
    }
  }

  if (siteData.name !== undefined) {
    validateText(siteData.name, "Site name");
    site.name = siteData.name.trim();
  }
  if (siteData.address !== undefined) {
    validateText(siteData.address, "Site address");
    site.address = siteData.address.trim();
  }

  const finalLocation = siteData.location === undefined ? site.location : siteData.location;
  validateLocation(finalLocation);

  const finalSector = siteData.secteurId === undefined
    ? await getActiveSector(site.secteur)
    : await getActiveSector(siteData.secteurId);
  validatePointInSector(finalLocation, finalSector);

  site.location = finalLocation;
  site.secteur = finalSector._id;
  await site.save();
  return site;
};

export const deleteSite = async (siteId, clientId) => {
  if (!mongoose.isValidObjectId(siteId)) {
    throw badRequest("Invalid site ID");
  }

  const site = await Site.findOne({ _id: siteId, client: clientId });
  if (!site) {
    const error = new Error("Site not found");
    error.statusCode = 404;
    throw error;
  }

  const hasInterventions = await Intervention.exists({ site: siteId });
  if (hasInterventions) {
    const error = new Error("Cannot delete a site that has interventions");
    error.statusCode = 409;
    throw error;
  }

  await site.deleteOne();
  return site;
};
