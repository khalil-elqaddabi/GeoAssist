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
    color: {
      type: String,
      required: [true, "Secteur color is required"],
      match: /^#[0-9A-Fa-f]{6}$/,
    },

    boundary: {
      type: {
        type: String,
        enum: ["Polygon", "MultiPolygon"],
        required: true,
      },
      coordinates: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
      },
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
