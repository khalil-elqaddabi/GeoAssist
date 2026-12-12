
import {
  createIntervention,
  getMyInterventions,
  getInterventionById,
  updateIntervention,
  deleteIntervention,
  addClientInterventionNote,
} from "../services/interventionService.js";

export const addClientInterventionNoteController = async (req, res, next) => {
  try {
    const notes = await addClientInterventionNote(req.params.id, req.user._id, req.body.text);
    res.status(201).json({ success: true, data: notes });
  } catch (error) { next(error); }
};

// CREATE
export const createInterventionController = async (req, res, next) => {
  try {
    const intervention = await createIntervention(
      req.body,
      req.user._id
    );

    res.status(201).json({
      success: true,
      message: "Intervention created successfully",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
};

// READ ALL
export const getMyInterventionsController = async (req, res, next) => {
  try {
    const interventions = await getMyInterventions(req.user._id);

    res.status(200).json({
      success: true,
      results: interventions.length,
      data: interventions,
    });
  } catch (error) {
    next(error);
  }
};

// READ ONE
export const getInterventionByIdController = async (req, res, next) => {
  try {
    const intervention = await getInterventionById(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE
export const updateInterventionController = async (req, res, next) => {
  try {
    const intervention = await updateIntervention(
      req.params.id,
      req.body,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "Intervention updated successfully",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE
export const deleteInterventionController = async (req, res, next) => {
  try {
    const intervention = await deleteIntervention(
      req.params.id,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message: "Intervention deleted successfully",
      data: intervention,
    });
  } catch (error) {
    next(error);
  }
};
