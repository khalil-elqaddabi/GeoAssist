import mongoose from "mongoose";
import User from "../models/User.js";
import Intervention from "../models/Intervention.js";

// Update technician availability
export const updateAvailability = async (technicianId, availability) => {
  if (typeof availability !== "boolean") {
    const error = new Error("Availability must be a boolean");
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.isValidObjectId(technicianId)) {
    const error = new Error("Invalid technician ID");
    error.statusCode = 400;
    throw error;
  }

  const technician = await User.findOne({
    _id: technicianId,
    role: "technicien",
  });

  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }

  technician.availability = availability;
  await technician.save();

  return technician;
};

// Check if technician can take an intervention
export const canTakeIntervention = async (technicianId) => {
  if (!mongoose.isValidObjectId(technicianId)) {
    const error = new Error("Invalid technician ID");
    error.statusCode = 400;
    throw error;
  }

  const technician = await User.findOne({
    _id: technicianId,
    role: "technicien",
  });

  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }

  if (!technician.availability) {
    const error = new Error("You are not available to take interventions");
    error.statusCode = 403;
    throw error;
  }

  const activeIntervention = await Intervention.exists({
    technicien: technicianId,
    status: { $in: ["affectee", "en_cours"] },
  });

  if (activeIntervention) {
    const error = new Error("You already have an active intervention");
    error.statusCode = 403;
    throw error;
  }

  return technician;
};

// Update technician geographic location
export const updateTechnicianLocation = async (technicianId, location) => {
  if (!mongoose.isValidObjectId(technicianId)) {
    const error = new Error("Invalid technician ID");
    error.statusCode = 400;
    throw error;
  }

  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    const error = new Error("Invalid GeoJSON location");
    error.statusCode = 400;
    throw error;
  }

  const [longitude, latitude] = location.coordinates;

  if (
    typeof longitude !== "number" ||
    typeof latitude !== "number" ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    const error = new Error("Invalid GeoJSON coordinates");
    error.statusCode = 400;
    throw error;
  }

  const technician = await User.findOne({
    _id: technicianId,
    role: "technicien",
  });

  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }

  technician.location = {
    type: "Point",
    coordinates: [longitude, latitude],
  };

  technician.locationUpdatedAt = new Date();

  await technician.save();

  return technician;
};

export const getNearbyInterventions = async (technicianId, radiusInMeters) => {
  // Check technician availability and active missions
  const technician = await canTakeIntervention(technicianId);

  // Check technician location
  if (
    !technician.location ||
    technician.location.type !== "Point" ||
    !technician.location.coordinates ||
    technician.location.coordinates.length !== 2 ||
    !technician.location.coordinates.every(Number.isFinite) ||
    technician.location.coordinates[0] < -180 ||
    technician.location.coordinates[0] > 180 ||
    technician.location.coordinates[1] < -90 ||
    technician.location.coordinates[1] > 90
  ) {
    const error = new Error("Please update your location first");
    error.statusCode = 400;
    throw error;
  }

  // Validate search radius
  if (
    typeof radiusInMeters !== "number" ||
    !Number.isFinite(radiusInMeters) ||
    radiusInMeters <= 0
  ) {
    const error = new Error("Invalid search radius");
    error.statusCode = 400;
    throw error;
  }

  // Find the 5 nearest available interventions
  const interventions = await Intervention.aggregate([
    {
      $geoNear: {
        near: technician.location,
        key: "location",
        distanceField: "distanceMeters",
        maxDistance: radiusInMeters,
        spherical: true,
        query: {
          status: "a_prendre_en_charge",
          technicien: null,
        },
      },
    },
    {
      $addFields: {
        distanceKm: {
          $divide: ["$distanceMeters", 1000],
        },
      },
    },
    {
      $limit: 5,
    },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    { $unwind: { path: "$site", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: { path: "$secteur", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        title: 1,
        description: 1,
        status: 1,
        distanceMeters: 1,
        distanceKm: 1,
        site: { name: 1, address: 1 },
        secteur: { label: 1, code: 1, color: 1 },
      },
    },
  ]);

  return interventions;
};

// Return only the intervention details needed by the technician map.
export const getTechnicianMapInterventions = async () => {
  const interventions = await Intervention.find({})
    .select("title description status location site secteur technicien")
    .populate("site", "name address")
    .populate("secteur", "label code color")
    .populate("technicien", "name");

  return interventions.filter((intervention) => {
    const coordinates = intervention.location?.coordinates;
    return (
      intervention.location?.type === "Point" &&
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      coordinates.every(Number.isFinite) &&
      coordinates[0] >= -180 &&
      coordinates[0] <= 180 &&
      coordinates[1] >= -90 &&
      coordinates[1] <= 90
    );
  });
};

export const getActiveIntervention = async (technicianId) => {
  return Intervention.findOne({
    technicien: technicianId,
    status: { $in: ["affectee", "en_cours"] },
  })
    .populate("site", "name address")
    .populate("secteur", "code label color")
    .populate("technicien", "name email")
    .populate("client", "name email")
    .populate("historique.acteur", "name email")
    .populate("notes.auteur", "name email");
};

export const getLatestTechnicianIntervention = async (technicianId) => {
  return Intervention.findOne({ technicien: technicianId })
    .sort({ updatedAt: -1 })
    .populate("notes.auteur", "name email");
};

const changeInterventionStatus = async (
  technicianId,
  interventionId,
  from,
  to,
) => {
  if (!mongoose.isValidObjectId(interventionId)) {
    const error = new Error("Invalid intervention ID");
    error.statusCode = 400;
    throw error;
  }

  const update = {
    $set: { status: to },
    $push: {
      historique: { statut: to, acteur: technicianId, date: new Date() },
    },
  };
  if (to === "terminee") update.$set.completedAt = new Date();

  const intervention = await Intervention.findOneAndUpdate(
    { _id: interventionId, technicien: technicianId, status: from },
    update,
    { new: true, runValidators: true },
  )
    .populate("site", "name address")
    .populate("secteur", "code label color")
    .populate("technicien", "name email")
    .populate("client", "name email")
    .populate("historique.acteur", "name email")
    .populate("notes.auteur", "name email");

  if (!intervention) {
    const error = new Error(
      `Only your intervention with status ${from} can be changed to ${to}`,
    );
    error.statusCode = 409;
    throw error;
  }

  if (to === "terminee") {
    await User.updateOne(
      { _id: technicianId, activeIntervention: interventionId },
      { $set: { activeIntervention: null } },
    );
  }
  return intervention;
};

export const startIntervention = (technicianId, interventionId) =>
  changeInterventionStatus(
    technicianId,
    interventionId,
    "affectee",
    "en_cours",
  );

export const completeIntervention = (technicianId, interventionId) =>
  changeInterventionStatus(
    technicianId,
    interventionId,
    "en_cours",
    "terminee",
  );

export const addInterventionNote = async (
  interventionId,
  authorId,
  role,
  text,
) => {
  if (!mongoose.isValidObjectId(interventionId)) {
    const error = new Error("Invalid intervention ID");
    error.statusCode = 400;
    throw error;
  }
  if (typeof text !== "string" || !text.trim() || text.trim().length > 1000) {
    const error = new Error("Note must contain between 1 and 1000 characters");
    error.statusCode = 400;
    throw error;
  }

  const access =
    role === "technicien" ? { technicien: authorId } : { client: authorId };
  const ownedIntervention = await Intervention.findOne({
    _id: interventionId,
    ...access,
  }).select("status");

  if (!ownedIntervention) {
    const error = new Error("Intervention not found");
    error.statusCode = 404;
    throw error;
  }

  if (ownedIntervention.status === "terminee") {
    const error = new Error("Notes cannot be added after completion");
    error.statusCode = 409;
    throw error;
  }

  const intervention = await Intervention.findOneAndUpdate(
    { _id: interventionId, ...access, status: { $ne: "terminee" } },
    {
      $push: {
        notes: { text: text.trim(), auteur: authorId, createdAt: new Date() },
      },
    },
    { new: true, runValidators: true },
  ).populate("notes.auteur", "name email");

  if (!intervention) {
    const error = new Error(
      "Intervention status changed; refresh and try again",
    );
    error.statusCode = 409;
    throw error;
  }
  return intervention.notes;
};


export const takeIntervention = async (technicianId, interventionId) => {
  // Check technician eligibility
  const technician = await canTakeIntervention(technicianId);

  if (
    !technician.location ||
    technician.location.type !== "Point" ||
    !technician.location.coordinates ||
    technician.location.coordinates.length !== 2 ||
    !technician.location.coordinates.every(Number.isFinite) ||
    technician.location.coordinates[0] < -180 ||
    technician.location.coordinates[0] > 180 ||
    technician.location.coordinates[1] < -90 ||
    technician.location.coordinates[1] > 90
  ) {
    const error = new Error("Please update your location first");
    error.statusCode = 400;
    throw error;
  }

  // Validate intervention ID
  if (!mongoose.isValidObjectId(interventionId)) {
    const error = new Error("Invalid intervention ID");
    error.statusCode = 400;
    throw error;
  }

  // Reserve the technician first
  const reservation = await User.findOneAndUpdate(
    {
      _id: technicianId,
      role: "technicien",
      availability: true,
      activeIntervention: null,
    },
    { $set: { activeIntervention: interventionId } },
    { new: true },
  );

  if (!reservation) {
    const error = new Error(
      "You already have an active intervention or are unavailable",
    );
    error.statusCode = 409;
    throw error;
  }

  // Assign the intervention
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      status: "a_prendre_en_charge",
      technicien: null,
    },
    {
      $set: {
        technicien: technicianId,
        status: "affectee",
      },
      $push: {
        historique: {
          statut: "affectee",
          acteur: technicianId,
          date: new Date(),
        },
      },
    },
    { new: true, runValidators: true },
  );

  if (!intervention) {
    await User.updateOne(
      { _id: technicianId, activeIntervention: interventionId },
      { $set: { activeIntervention: null } },
    );

    const error = new Error("Intervention not available or already assigned");
    error.statusCode = 409;
    throw error;
  }

  return intervention;
};
