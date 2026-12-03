import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  INCIDENTS_URL,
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

function App() {
  const [fires, setFires] = useState([]);
  const [selectedFire, setSelectedFire] = useState(null);

  const [showPAOnly, setShowPAOnly] = useState(false);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showPerimeters, setShowPerimeters] = useState(true);

  useEffect(() => {
    fetch(INCIDENTS_URL)
      .then((response) => response.json())
      .then((data) => {
        setFires(data.features || []);
      })
      .catch((error) =>
        console.error(
          "Error loading incidents:",
          error
        )
      );
  }, []);

  const displayedFires = showPAOnly
    ? fires.filter(
        (fire) =>
          fire.properties?.POOState === "US-PA"
      )
    : fires;

  const paFires = fires.filter(
    (fire) =>
      fire.properties?.POOState === "US-PA"
  );

  const totalAcres = displayedFires.reduce(
    (sum, fire) =>
      sum +
      (Number(
        fire.properties?.DailyAcres
      ) || 0),
    0
  );

  const largestFire =
    displayedFires.length > 0
      ? displayedFires.reduce(
          (largest, fire) =>
            (Number(
              fire.properties?.DailyAcres
            ) || 0) >
            (Number(
              largest?.properties?.DailyAcres
            ) || 0)
              ? fire
              : largest
        )
      : null;

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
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
          value={Math.round(
            totalAcres
          ).toLocaleString()}
        />

        <StatCard
          title="Largest Fire"
          value={
            largestFire?.properties
              ?.IncidentName || "--"
          }
        />

        <StatCard
          title="Largest Fire Acres"
          value={
            largestFire?.properties
              ?.DailyAcres
              ? Math.round(
                  largestFire.properties
                    .DailyAcres
                ).toLocaleString()
              : "--"
          }
        />
      </div>

      <div
        style={{
          padding: "10px 15px",
          backgroundColor: "#f9fafb",
          borderBottom: "1px solid #ddd",
          display: "flex",
          gap: "20px",
          alignItems: "center",
        }}
      >
        <label>
          <input
            type="checkbox"
            checked={showIncidents}
            onChange={() =>
              setShowIncidents(
                !showIncidents
              )
            }
          />{" "}
          Active Incidents
        </label>

        <label>
          <input
            type="checkbox"
            checked={showPerimeters}
            onChange={() =>
              setShowPerimeters(
                !showPerimeters
              )
            }
          />{" "}
          Fire Perimeters
        </label>

        <button
          onClick={() =>
            setShowPAOnly(!showPAOnly)
          }
          style={{
            padding: "8px 14px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            cursor: "pointer",
            backgroundColor:
              showPAOnly
                ? "#dc2626"
                : "white",
            color:
              showPAOnly
                ? "white"
                : "black",
            fontWeight: "bold",
          }}
        >
          PA Only:{" "}
          {showPAOnly ? "ON" : "OFF"}
        </button>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
        }}
      >
        <div style={{ flex: 1 }}>
          <MapContainer
            center={[40.5, -78.5]}
            zoom={5}
            style={{
              height: "100%",
              width: "100%",
            }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {showIncidents &&
              displayedFires.map(
                (fire, index) => {
                  const coords =
                    fire.geometry
                      ?.coordinates;

                  if (!coords) {
                    return null;
                  }

                  return (
                    <Marker
                      key={index}
                      position={[
                        coords[1],
                        coords[0],
                      ]}
                      eventHandlers={{
                        click: () =>
                          setSelectedFire(
                            fire
                          ),
                      }}
                    />
                  );
                }
              )}
          </MapContainer>
        </div>

        <div
          style={{
            width: "350px",
            padding: "15px",
            backgroundColor:
              "#f9fafb",
            borderLeft:
              "1px solid #ddd",
            overflowY: "auto",
          }}
        >
          <h2>Incident Details</h2>

          {!selectedFire && (
            <p>
              Select a fire on the map.
            </p>
          )}

          {selectedFire && (
            <>
              <p>
                <strong>Name:</strong>{" "}
                {
                  selectedFire
                    .properties
                    ?.IncidentName
                }
              </p>

              <p>
                <strong>
                  Incident ID:
                </strong>{" "}
                {
                  selectedFire
                    .properties
                    ?.UniqueFireIdentifier
                }
              </p>

              <p>
                <strong>
                  Type:
                </strong>{" "}
                {
                  selectedFire
                    .properties
                    ?.IncidentTypeCategory
                }
              </p>

              <p>
                <strong>
                  State:
                </strong>{" "}
                {
                  selectedFire
                    .properties
                    ?.POOState
                }
              </p>

              <p>
                <strong>
                  County:
                </strong>{" "}
                {
                  selectedFire
                    .properties
                    ?.POOCounty
                }
              </p>

              <p>
                <strong>
                  Acres:
                </strong>{" "}
                {(
                  selectedFire
                    .properties
                    ?.DailyAcres || 0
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