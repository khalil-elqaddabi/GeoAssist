
import mongoose from "mongoose";

const interventionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Intervention title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Intervention description is required"],
      trim: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },

    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) =>
            coordinates.length === 2 &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: "Invalid GeoJSON coordinates",
        },
      },
    },

    status: {
      type: String,
      enum: [
        "a_prendre_en_charge",
        "affectee",
        "en_cours",
        "terminee",
      ],
      default: "a_prendre_en_charge",
      required: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    // Notes embedded inside the intervention
    notes: [
      {
        text: {
          type: String,
          required: true,
          trim: true,
          minlength: 1,
          maxlength: 1000,
        },

        auteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Status history embedded inside the intervention
    historique: [
      {
        statut: {
          type: String,
          enum: [
            "a_prendre_en_charge",
            "affectee",
            "en_cours",
            "terminee",
          ],
          required: true,
        },

        acteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Geospatial index
interventionSchema.index({ location: "2dsphere" });

const Intervention = mongoose.model(
  "Intervention",
  interventionSchema
);

export default Intervention;
