
import Secteur from "../models/Secteur.js";

export const getSecteurs = async (req, res, next) => {
  try {
    const secteurs = await Secteur.find({ isActive: true })
      .select("code label color boundary isActive");

    res.status(200).json({
      success: true,
      count: secteurs.length,
      data: secteurs,
    });
  } catch (error) {
    next(error);
  }
};
