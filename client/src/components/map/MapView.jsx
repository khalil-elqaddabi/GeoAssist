import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
  CircleMarker,
  Popup,
} from "react-leaflet";
import L from "leaflet";

import api from "../../services/api";
import LoadingState from "../ui/LoadingState";
import ErrorMessage from "../ui/ErrorMessage";
import Button from "../ui/Button";
import StatusBadge from "../ui/StatusBadge";

const emptyInterventions = [];

// Fit the map to visible interventions, or to the sector boundaries if empty.
function FitBounds({ sectors, interventions, fitBoundsTrigger }) {
  const map = useMap();

  useEffect(() => {
    const markerBounds = L.latLngBounds([]);
    interventions.forEach((intervention) => {
      const [longitude, latitude] = intervention.location.coordinates;
      markerBounds.extend([latitude, longitude]);
    });

    const bounds = markerBounds.isValid()
      ? markerBounds
      : sectors?.features?.length
        ? L.geoJSON(sectors).getBounds()
        : null;

    if (bounds?.isValid()) {
      map.fitBounds(bounds, {
        padding: [20, 20],
        maxZoom: 12,
      });
    }
  }, [map, sectors, interventions, fitBoundsTrigger]);

  return null;
}

const interventionMarkerStyles = {
  a_prendre_en_charge: { color: "#0D9488", fillColor: "#0D9488" },
  affectee: { color: "#2563EB", fillColor: "#2563EB" },
  en_cours: { color: "#D97706", fillColor: "#F59E0B" },
  terminee: { color: "#64748B", fillColor: "#94A3B8" },
};

const hasValidInterventionLocation = (intervention) => {
  const coordinates = intervention.location?.coordinates;
  return (
    intervention.location?.type === "Point" &&
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1]) &&
    coordinates[0] >= -180 && coordinates[0] <= 180 &&
    coordinates[1] >= -90 && coordinates[1] <= 90
  );
};

export default function MapView({
  sites = [],
  interventions = emptyInterventions,
  onLocationSelect,
  technicianId,
  canTakeIntervention = false,
  onTakeIntervention,
  onStartIntervention,
  onCompleteIntervention,
  busy = false,
  fitBoundsTrigger = 0,
}) {
  const [sectors, setSectors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const validInterventions = useMemo(() => (
    Array.isArray(interventions)
      ? interventions.filter(hasValidInterventionLocation)
      : []
  ), [interventions]);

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

        setSectors(geoJsonData);
      } catch (error) {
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
    fillColor: feature.properties.color || "#0d9488",
    fillOpacity: 0.45,
  });

  return (
    <div>
      {loading && (
        <div className="mb-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2">
          <LoadingState>Loading sector boundaries...</LoadingState>
        </div>
      )}
      {error && (
        <ErrorMessage className="mb-3">
          Sector boundaries could not be loaded. Intervention markers remain available. {error}
        </ErrorMessage>
      )}
      <div className="h-[340px] w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] sm:h-[420px] lg:h-[460px]">
      <MapContainer
        center={[31.63, -8.0]}
        zoom={8}
        style={{
          height: "100%",
          width: "100%",
        }}
      >
        <TileLayer
          attribution='&copy <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds
            sectors={sectors}
            interventions={validInterventions}
            fitBoundsTrigger={fitBoundsTrigger}
          />

        {sectors && (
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
        )}

        {/* Sites Markers */}
        {sites.map((site) => (
          <CircleMarker
            key={site._id}
            center={[
              site.location.coordinates[1],
              site.location.coordinates[0],
            ]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: site.secteur?.color || "#0d9488",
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

        {validInterventions.map((intervention) => {
          const [longitude, latitude] = intervention.location.coordinates;
          const isAvailable =
            intervention.status === "a_prendre_en_charge" && !intervention.technicien;
          const isAssignedToThisTechnician =
            technicianId && intervention.technicien?._id === technicianId;
          const markerStyle = interventionMarkerStyles[intervention.status] ||
            interventionMarkerStyles.a_prendre_en_charge;

          return (
            <CircleMarker
              key={intervention._id}
              center={[latitude, longitude]}
              radius={9}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: markerStyle.fillColor,
                fillOpacity: 1,
              }}
            >
              <Popup>
                <div className="min-w-52 space-y-2 text-sm">
                  <div>
                    <strong className="block text-base">{intervention.title}</strong>
                    <p className="mt-1 whitespace-pre-wrap text-slate-600">
                      {intervention.description}
                    </p>
                  </div>
                  <div><StatusBadge status={intervention.status} /></div>
                  {intervention.secteur?.label && (
                    <p><strong>Sector:</strong> {intervention.secteur.label}</p>
                  )}
                  {intervention.site && (
                    <p>
                      <strong>Site:</strong> {intervention.site.name || "Unknown"}
                      {intervention.site.address ? ` · ${intervention.site.address}` : ""}
                    </p>
                  )}
                  {intervention.technicien?.name && (
                    <p><strong>Technician:</strong> {intervention.technicien.name}</p>
                  )}

                  {isAvailable && (
                    <Button
                      type="button"
                      className="w-full"
                      disabled={busy || !canTakeIntervention}
                      onClick={() => onTakeIntervention?.(intervention._id)}
                    >
                      {busy ? "Working..." : "Take intervention"}
                    </Button>
                  )}
                  {isAssignedToThisTechnician && intervention.status === "affectee" && (
                    <Button
                      type="button"
                      className="w-full"
                      disabled={busy}
                      onClick={() => onStartIntervention?.(intervention._id)}
                    >
                      {busy ? "Working..." : "Start intervention"}
                    </Button>
                  )}
                  {isAssignedToThisTechnician && intervention.status === "en_cours" && (
                    <Button
                      type="button"
                      className="w-full"
                      disabled={busy}
                      onClick={() => onCompleteIntervention?.(intervention._id)}
                    >
                      {busy ? "Working..." : "Complete intervention"}
                    </Button>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      </div>
    </div>
  );
}
