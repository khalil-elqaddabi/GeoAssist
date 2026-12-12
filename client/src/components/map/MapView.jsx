import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
  CircleMarker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import api from "../../services/api";

// Automatically adjust map to display all sectors
function FitBounds({ sectors }) {
  const map = useMap();

  useEffect(() => {
    if (!sectors?.features?.length) return;

    const bounds = L.geoJSON(sectors).getBounds();
    console.log("12w", bounds);

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [20, 20],
      });
    }
  }, [map, sectors]);

  return null;
}

export default function MapView({ sites = [], onLocationSelect }) {
  const [sectors, setSectors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load sectors from Backend API
  useEffect(() => {
    const loadSectors = async () => {
      try {
        const result = await api("/secteurs", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        // Convert MongoDB sectors into GeoJSON Features
        const features = result.data.map((sector) => ({
          type: "Feature",
          properties: {
            _id: sector._id,
            code: sector.code,
            name: sector.label,
            color: sector.color,
          },
          geometry: sector.boundary,
        }));

        const geoJsonData = {
          type: "FeatureCollection",
          features,
        };

        console.log("Number of sectors:", features.length);
        console.log("GeoJSON data:", geoJsonData);

        setSectors(geoJsonData);
      } catch (error) {
        console.error("Error loading sectors:", error);
        setError(error.message || "Failed to load sectors");
      } finally {
        setLoading(false);
      }
    };

    loadSectors();
  }, []);

  // Define sector appearance
  const getSectorStyle = (feature) => ({
    color: "#ffffff",
    weight: 2,
    fillColor: feature.properties.color || "#3388ff",
    fillOpacity: 0.5,
  });

  // Loading state
  if (loading) {
    return <p>Loading map sectors...</p>;
  }

  // Error state
  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <MapContainer
      center={[31.63, -8.0]}
      zoom={8}
      style={{
        height: "600px",
        width: "100%",
        borderRadius: "12px",
      }}
    >
      <LocationPicker onLocationSelect={onLocationSelect} />
      <TileLayer
        attribution='&copy <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {sectors && (
        <>
          <FitBounds sectors={sectors} />

          <GeoJSON
            data={sectors}
            style={getSectorStyle}
            onEachFeature={(feature, layer) => {
              const name = feature.properties.name || "Unknown sector";

              layer.bindPopup(`
              <strong>${name}</strong>
              <br />
              Code: ${feature.properties.code}
              `);

              layer.bindTooltip(name);

              layer.on("click", (e) => {
                onLocationSelect?.({
                  longitude: e.latlng.lng,
                  latitude: e.latlng.lat,
                  secteurId: feature.properties._id,
                });
              });
            }}
          />
        </>
      )}

      {/* Sites Markers */}
      {sites.map((site) => (
        <CircleMarker
          key={site._id}
          center={[site.location.coordinates[1], site.location.coordinates[0]]}
          radius={8}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: site.secteur?.color || "#2563eb",
            fillOpacity: 1,
          }}
        >
          <Popup>
            <strong>{site.name}</strong>
            <br />
            {site.address}
            <br />
            Sector: {site.secteur?.label}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
function LocationPicker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect({
        longitude: e.latlng.lng,
        latitude: e.latlng.lat,
      });
    },
  });

  return null;
}
