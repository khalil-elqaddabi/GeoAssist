import {
  getSites,
  createSite,
  updateSite,
  deleteSite,
} from "../services/siteService.js";

// GET /api/sites
export const getMySitesController = async (req, res, next) => {
  try {
    const clientId = req.user._id;

    const sites = await getSites(clientId);

    res.status(200).json({
      success: true,
      count: sites.length,
      data: sites,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/sites
export const createSiteController = async (req, res, next) => {
  try {
    const clientId = req.user._id;

    const site = await createSite(req.body, clientId);

    res.status(201).json({
      success: true,
      message: "Site created successfully",
      data: site,
    });
  } catch (error) {
    next(error);
  }
};
// PATCH
export const updateSiteController = async (req, res, next) => {
  try {
    const clientId = req.user._id;
    const { id } = req.params;

    const site = await updateSite(id, req.body, clientId);

    res.status(200).json({
      success: true,
      message: "Site updated successfully",
      data: site,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSiteController = async (req, res, next) => {
  try {
    const clientId = req.user._id;
    const { id } = req.params;

    const site = await deleteSite(id, clientId);

    res.status(200).json({
      success: true,
      message: "Site deleted successfully",
      data: site,
    });
  } catch (error) {
    next(error);
  }
};
