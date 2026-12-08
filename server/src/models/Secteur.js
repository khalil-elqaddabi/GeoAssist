import mongoose from "mongoose";

const secteurSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Sector code is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },

    label: {
      type: String,
      required: [true, "Sector label is required"],
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const Secteur = mongoose.model("Secteur", secteurSchema);

export default Secteur;
