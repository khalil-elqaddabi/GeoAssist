
import mongoose from "mongoose";
import Intervention from "../models/Intervention.js";
import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import { point, booleanPointInPolygon } from "@turf/turf";
import { addInterventionNote as saveInterventionNote } from "./technicianService.js";

// Helper: validate GeoJSON Point
const validateLocation = (location) => {
  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2 ||
    !location.coordinates.every(Number.isFinite) ||
    location.coordinates[0] < -180 ||
    location.coordinates[0] > 180 ||
    location.coordinates[1] < -90 ||
    location.coordinates[1] > 90
  ) {
    const error = new Error("Invalid GeoJSON coordinates");
    error.statusCode = 400;
    throw error;
  }
};

// Helper: validate MongoDB ID
const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid resource ID");
    error.statusCode = 400;
    throw error;
  }
};

// Helper: check whether intervention can be edited
const ensureEditable = (intervention) => {
  if (
    intervention.status !== "a_prendre_en_charge" ||
    intervention.technicien
  ) {
    const error = new Error(
      "This intervention can no longer be edited"
    );
    error.statusCode = 400;
    throw error;
  }
};

// CREATE
export const createIntervention = async (interventionData = {}, clientId) => {
  if (!interventionData || typeof interventionData !== "object" || Array.isArray(interventionData)) {
    const error = new Error("Intervention data must be an object");
    error.statusCode = 400;
    throw error;
  }

  const {
    title,
    description,
    siteId,
  } = interventionData;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    !siteId
  ) {
    const error = new Error("All fields are required");
    error.statusCode = 400;
    throw error;
  }

  validateId(siteId);

  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });

  if (!site) {
    const error = new Error("Site not found");
    error.statusCode = 404;
    throw error;
  }

  // The Site is the source of truth for both the intervention location
  // and its sector. Do not use coordinates or sector IDs sent by the client.
  validateLocation(site.location);

  const secteur = await Secteur.findOne({
    _id: site.secteur,
    isActive: true,
  });

  if (!secteur) {
    const error = new Error("The selected site's sector is not found or inactive");
    error.statusCode = 400;
    throw error;
  }

  const interventionPoint = point(site.location.coordinates);

  if (!booleanPointInPolygon(interventionPoint, secteur.boundary)) {
    const error = new Error("Location is outside the selected sector");
    error.statusCode = 400;
    throw error;
  }

  const intervention = await Intervention.create({
    title: title.trim(),
    description: description.trim(),
    client: clientId,
    site: site._id,
    secteur: site.secteur,
    location: site.location,
    status: "a_prendre_en_charge",
    historique: [
      {
        statut: "a_prendre_en_charge",
        acteur: clientId,
      },
    ],
  });

  return intervention;
};

// READ ALL - Client's interventions
export const getMyInterventions = async (clientId) => {
  return await Intervention.find({
    client: clientId,
  })
    .populate("site", "name address")
    .populate("secteur", "code label color")
    .populate("technicien", "name email")
    .populate("historique.acteur", "name email")
    .populate("notes.auteur", "name email")
    .sort({ createdAt: -1 });
};

// READ ONE
export const getInterventionById = async (interventionId, clientId) => {
  validateId(interventionId);

  const intervention = await Intervention.findOne({
    _id: interventionId,
    client: clientId,
  })
    .populate("site", "name address")
    .populate("secteur", "code label color")
    .populate("technicien", "name email")
    .populate("historique.acteur", "name email")
    .populate("notes.auteur", "name email");

  if (!intervention) {
    const error = new Error("Intervention not found");
    error.statusCode = 404;
    throw error;
  }

  return intervention;
};

// UPDATE
export const updateIntervention = async (
  interventionId,
  updateData = {},
  clientId
) => {
  if (!updateData || typeof updateData !== "object" || Array.isArray(updateData)) {
    const error = new Error("Intervention data must be an object");
    error.statusCode = 400;
    throw error;
  }
  validateId(interventionId);

  const intervention = await Intervention.findOne({
    _id: interventionId,
    client: clientId,
  });

  if (!intervention) {
    const error = new Error("Intervention not found");
    error.statusCode = 404;
    throw error;
  }

  ensureEditable(intervention);

  const allowedFields = ["title", "description", "location"];

  const receivedFields = Object.keys(updateData);

  if (
    receivedFields.length === 0 ||
    receivedFields.some((field) => !allowedFields.includes(field))
  ) {
    const error = new Error("Invalid or empty update data");
    error.statusCode = 400;
    throw error;
  }

  if (updateData.title !== undefined) {
    if (typeof updateData.title !== "string" || !updateData.title.trim()) {
      const error = new Error("Title cannot be empty");
      error.statusCode = 400;
      throw error;
    }

    intervention.title = updateData.title.trim();
  }

  if (updateData.description !== undefined) {
    if (
      typeof updateData.description !== "string" ||
      !updateData.description.trim()
    ) {
      const error = new Error("Description cannot be empty");
      error.statusCode = 400;
      throw error;
    }

    intervention.description = updateData.description.trim();
  }

  if (updateData.location !== undefined) {
    validateLocation(updateData.location);

    const secteur = await Secteur.findById(intervention.secteur);

    if (!secteur) {
      const error = new Error("Intervention sector not found");
      error.statusCode = 404;
      throw error;
    }

    const interventionPoint = point(
      updateData.location.coordinates
    );

    if (!booleanPointInPolygon(interventionPoint, secteur.boundary)) {
      const error = new Error("Location is outside the intervention sector");
      error.statusCode = 400;
      throw error;
    }

    intervention.location = updateData.location;
  }

  await intervention.save();

  return intervention;
};

// DELETE
export const deleteIntervention = async (
  interventionId,
  clientId
) => {
  validateId(interventionId);

  const intervention = await Intervention.findOne({
    _id: interventionId,
    client: clientId,
  });

  if (!intervention) {
    const error = new Error("Intervention not found");
    error.statusCode = 404;
    throw error;
  }

  // Only pending, unassigned interventions without notes can be deleted
  if (
    intervention.status !== "a_prendre_en_charge" ||
    intervention.technicien ||
    intervention.notes.length > 0 ||
    intervention.historique.length > 1
  ) {
    const error = new Error(
      "Cannot delete an intervention that has been assigned, processed or has notes"
    );
    error.statusCode = 400;
    throw error;
  }

  await intervention.deleteOne();

  return intervention;
};

export const addClientInterventionNote = (interventionId, clientId, text) =>
  saveInterventionNote(interventionId, clientId, "client", text);
