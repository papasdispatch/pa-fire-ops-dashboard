import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  GeoJSON,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import {
  INCIDENTS_URL,
  PERIMETERS_URL,
} from "./services/wildfireService";

function StatCard({ title, value }) {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "12px",
        minWidth: "160px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      }}
    >
      <div
        style={{
          fontSize: "0.8rem",
          color: "#666",
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: "1.3rem",
          fontWeight: "bold",
          marginTop: "4px",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function MapEvents({ onMapChange }) {
  useMapEvents({
    moveend: (e) => {
      const map = e.target;

      onMapChange({
        bounds: map.getBounds(),
        zoom: map.getZoom(),
      });
    },

    zoomend: (e) => {
      const map = e.target;

      onMapChange({
        bounds: map.getBounds(),
        zoom: map.getZoom(),
      });
    },
  });

  return null;
}
function App() {
  const [fires, setFires] = useState([]);
  const [perimeterGeoJson, setPerimeterGeoJson] = useState(null);
  const [selectedFire, setSelectedFire] = useState(null);
  const [showPAOnly, setShowPAOnly] = useState(false);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showPerimeters, setShowPerimeters] = useState(true);
  const [mapZoom, setMapZoom] = useState(5);
  const [mapBounds, setMapBounds] = useState(null);

  useEffect(() => {
    fetch(INCIDENTS_URL)
      .then((response) => response.json())
      .then((data) => {
        setFires(data.features || []);
      })
      .catch((error) =>
        console.error("Error loading incidents:", error)
      );

    fetch(PERIMETERS_URL)
      .then((response) => response.json())
      .then((data) => {
        console.log("Perimeter data:", data);
        console.log("Perimeter count:", data.features?.length);
        console.log("First perimeter:", data.features?.[0]);
        
console.log(
  "First perimeter coordinates:",
  data.features?.[0]?.geometry?.coordinates?.[0]?.[0]
);

        setPerimeters(data.features || []);
      })
      .catch((error) =>
        console.error("Error loading perimeters:", error)
      );

  }, []);

  const displayedFires = showPAOnly
    ? fires.filter(
        (fire) => fire.properties?.POOState === "PA"
      )
    : fires;

  const paFires = fires.filter(
    (fire) => fire.properties?.POOState === "PA"
  );

  const totalAcres = displayedFires.reduce(
    (sum, fire) =>
      sum + (Number(fire.properties?.DailyAcres) || 0),
    0
  );

  const largestFire =
    displayedFires.length > 0
      ? displayedFires.reduce((largest, fire) =>
          (Number(fire.properties?.DailyAcres) || 0) >
          (Number(largest?.properties?.DailyAcres) || 0)
            ? fire
            : largest
        )
      : null;

  
const visiblePerimeters =
  perimeterGeoJson?.features || [];


  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}

      <header
        style={{
          backgroundColor: "#1f2937",
          color: "white",
          padding: "12px 20px",
        }}
      >
        <h1 style={{ margin: 0 }}>
          Pennsylvania Fire Operations Dashboard
        </h1>

        <div
          style={{
            opacity: 0.8,
            marginTop: "4px",
          }}
        >
          Situational Awareness • Active Incidents
        </div>
      </header>

      {/* KPI Cards */}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          padding: "12px",
          backgroundColor: "#f3f4f6",
        }}
      >
        <StatCard
          title="Displayed Fires"
          value={displayedFires.length}
        />

        <StatCard
          title="PA Fires"
          value={paFires.length}
        />

        <StatCard
          title="Total Acres"
          value={Math.round(totalAcres).toLocaleString()}
        />

        <StatCard
          title="Largest Fire"
          value={
            largestFire?.properties?.IncidentName ||
            "--"
          }
        />

        <StatCard
          title="Largest Fire Acres"
          value={
            largestFire?.properties?.DailyAcres
              ? Math.round(
                  largestFire.properties.DailyAcres
                ).toLocaleString()
              : "--"
          }
        />

        <StatCard
          title="Visible Perimeters"
          value={visiblePerimeters.length}
        />

      </div>

      {/* Controls */}

      <div
        style={{
          padding: "10px 15px",
          backgroundColor: "#f9fafb",
          borderBottom: "1px solid #ddd",
          display: "flex",
          gap: "20px",
        }}
      >
        <label>
          <input
            type="checkbox"
            checked={showIncidents}
            onChange={() =>
              setShowIncidents(!showIncidents)
            }
          />{" "}
          Active Incidents
        </label>

        <label>
          <input
            type="checkbox"
            checked={showPerimeters}
            onChange={() =>
              setShowPerimeters(!showPerimeters)
            }
          />{" "}
          Fire Perimeters
        </label>

        <label>
          <input
            type="checkbox"
            checked={showPAOnly}
            onChange={() =>
              setShowPAOnly(!showPAOnly)
            }
          />{" "}
          PA Only
        </label>
      </div>

      {/* Main Layout */}

      <div
        style={{
          flex: 1,
          display: "flex",
        }}
      >
        {/* Map */}

        <div style={{ flex: 1 }}>
          <MapContainer
            
center={[35.707643, -101.56137]}
  zoom={13}

            style={{
              height: "100%",
              width: "100%",
            }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapEvents
              onMapChange={({ bounds, zoom }) => {
              setMapBounds(bounds);
              setMapZoom(zoom);
              }}
            />
            {showPerimeters && (
              <GeoJSON
                data={{
                  type: "FeatureCollection",
                  features: visiblePerimeters,
                }}
                style={() => ({
  color: "#FF00FF",
  weight: 5,
  fillColor: "#FF00FF",
  fillOpacity: 0.7,
})}
                onEachFeature={(feature, layer) => {
                  layer.on({
                    click: () =>
                      setSelectedFire({
                        properties: feature.properties,
                      }),
                  });
                }}
              />
            )}

            {showIncidents &&
              displayedFires.map((fire, index) => {
                const coords =
                  fire.geometry?.coordinates;

                if (!coords) return null;

                return (
                  <Marker
                    key={index}
                    position={[
                      coords[1],
                      coords[0],
                    ]}
                    eventHandlers={{
                      click: () =>
                        setSelectedFire(fire),
                    }}
                  />
                );
              })}
          </MapContainer>
        </div>

        {/* Details Panel */}

        <div
          style={{
            width: "350px",
            padding: "15px",
            backgroundColor: "#f9fafb",
            borderLeft: "1px solid #ddd",
            overflowY: "auto",
          }}
        >
          <h2>Incident Details</h2>

          {!selectedFire && (
            <p>Select a fire on the map.</p>
          )}

          {selectedFire && (
            <>
              <p>
                <strong>Name:</strong>{" "}
                {selectedFire.properties
                  ?.IncidentName || "Unknown"}
              </p>

              <p>
                <strong>Incident ID:</strong>{" "}
                {selectedFire.properties
                  ?.UniqueFireIdentifier ||
                  "Not Available"}
              </p>

              <p>
                <strong>Type:</strong>{" "}
                {selectedFire.properties
                  ?.IncidentTypeCategory ||
                  selectedFire.properties
                    ?.FeatureCategory ||
                  "Unknown"}
              </p>

              <p>
                <strong>State:</strong>{" "}
                {selectedFire.properties
                  ?.POOState || "Unknown"}
              </p>

              <p>
                <strong>County:</strong>{" "}
                {selectedFire.properties
                  ?.POOCounty || "Unknown"}
              </p>

              <p>
                <strong>Acres:</strong>{" "}
                {(
                  selectedFire.properties
                    ?.DailyAcres ||
                  selectedFire.properties
                    ?.GISAcres ||
                  0
                ).toLocaleString()}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;