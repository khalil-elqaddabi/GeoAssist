
import {
  updateAvailability,
  updateTechnicianLocation,
  getNearbyInterventions,
  getTechnicianMapInterventions,
  takeIntervention,
  getActiveIntervention,
  startIntervention,
  completeIntervention,
  addInterventionNote,
  getLatestTechnicianIntervention,
} from "../services/technicianService.js";

export const getTechnicianMapInterventionsController = async (req, res, next) => {
  try {
    const interventions = await getTechnicianMapInterventions();
    res.status(200).json({
      success: true,
      count: interventions.length,
      data: interventions,
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveInterventionController = async (req, res, next) => {
  try {
    const intervention = await getActiveIntervention(req.user._id);
    res.status(200).json({ success: true, data: intervention });
  } catch (error) { next(error); }
};

export const getLatestTechnicianInterventionController = async (req, res, next) => {
  try {
    const intervention = await getLatestTechnicianIntervention(req.user._id);
    res.status(200).json({ success: true, data: intervention });
  } catch (error) { next(error); }
};

export const startInterventionController = async (req, res, next) => {
  try {
    const intervention = await startIntervention(req.user._id, req.params.id);
    res.status(200).json({ success: true, message: "Intervention started", data: intervention });
  } catch (error) { next(error); }
};

export const completeInterventionController = async (req, res, next) => {
  try {
    const intervention = await completeIntervention(req.user._id, req.params.id);
    res.status(200).json({ success: true, message: "Intervention completed", data: intervention });
  } catch (error) { next(error); }
};

export const addTechnicianNoteController = async (req, res, next) => {
  try {
    const notes = await addInterventionNote(req.params.id, req.user._id, "technicien", req.body.text);
    res.status(201).json({ success: true, data: notes });
  } catch (error) { next(error); }
};

// PATCH /api/technicians/availability
export const updateAvailabilityController = async (req, res, next) => {
  try {
    const technician = await updateAvailability(
      req.user._id,
      req.body.availability,
    );

    res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      data: {
        availability: technician.availability,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/technicians/location
export const updateLocationController = async (req, res, next) => {
  try {
    const technician = await updateTechnicianLocation(
      req.user._id,
      req.body.location,
    );

    res.status(200).json({
      success: true,
      message: "Location updated successfully",
      data: {
        location: technician.location,
        locationUpdatedAt: technician.locationUpdatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/technicians/interventions/nearby
export const getNearbyInterventionsController = async (req, res, next) => {
  try {
    const radiusInMeters = Number(req.query.radius);

    const interventions = await getNearbyInterventions(
      req.user._id,
      radiusInMeters,
    );

    res.status(200).json({
      success: true,
      count: interventions.length,
      data: interventions,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/technicians/interventions/:id/take
export const takeInterventionController = async (req, res, next) => {
  try {
    const intervention = await takeIntervention(
      req.user._id,
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: "Intervention assigned successfully",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
};
