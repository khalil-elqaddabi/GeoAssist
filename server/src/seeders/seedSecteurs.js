
import "dotenv/config";
import fs from "node:fs/promises";
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import Secteur from "../models/Secteur.js";

const filePath = new URL(
  "../data/marrakech-safi.geojson",
  import.meta.url
);

const secteursConfig = [
  { name: "Marrakech", color: "#2563EB" },
  { name: "Youssoufia", color: "#DC2626" },
  { name: "Safi", color: "#16A34A" },
  { name: "Essaouira", color: "#D97706" },
  { name: "Ben Guerir", color: "#9333EA" },
  { name: "Chichaoua", color: "#0891B2" },
  { name: "Kelâat Sraghna", color: "#DB2777" },
  { name: "Tahannaout", color: "#65A30D" },
  { name: "Ait Ourir", color: "#EA580C" },
  { name: "Echemmaia", color: "#4F46E5" },
];

const seedSecteurs = async () => {
  try {
    await connectDB();

    const fileContent = await fs.readFile(filePath, "utf-8");
    const geoData = JSON.parse(fileContent);

    if (!Array.isArray(geoData.features)) {
      throw new Error("Invalid GeoJSON FeatureCollection");
    }

    for (const config of secteursConfig) {
      const feature = geoData.features.find(
        (item) =>
          item.properties?.name_fr?.toLowerCase() ===
          config.name.toLowerCase()
      );

      if (!feature) {
        console.warn(`Commune not found: ${config.name}`);
        continue;
      }

      if (
        !["Polygon", "MultiPolygon"].includes(
          feature.geometry?.type
        )
      ) {
        console.warn(`Invalid geometry: ${config.name}`);
        continue;
      }

      const secteurData = {
        code: feature.properties.code,
        label: config.name,
        color: config.color,
        boundary: {
          type: feature.geometry.type,
          coordinates: feature.geometry.coordinates,
        },
        isActive: true,
      };

      await Secteur.findOneAndUpdate(
        { code: secteurData.code },
        { $set: secteurData },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );

      console.log(`Sector seeded: ${config.name}`);
    }

    console.log("Sectors seeding completed!");
  } catch (error) {
    console.error("Sectors seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedSecteurs();
