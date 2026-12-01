import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

function StatCard({ title, value }) {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "12px",
        minWidth: "140px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      }}
    >
      <div style={{ fontSize: "0.8rem", color: "#666" }}>
        {title}
      </div>
      <div
        style={{
          fontSize: "1.6rem",
          fontWeight: "bold",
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

  useEffect(() => {
    const url =
      "https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/USA_Wildfires_v1/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson";

    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        setFires(data.features || []);
      })
      .catch((error) =>
        console.error("Error loading incidents:", error)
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
  (sum, fire) => sum + (Number(fire.properties?.DailyAcres) || 0),
  0
);

const largestFire =
  displayedFires.length > 0
    ? displayedFires.reduce(
        (largest, fire) =>
          (Number(fire.properties?.DailyAcres) || 0) >
          (Number(largest?.properties?.DailyAcres) || 0)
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
            marginTop: "4px",
            opacity: 0.8,
          }}
        >
          Situational Awareness • Active Incidents
        </div>
      </header>

      <div
  style={{
    display: "flex",
    gap: "12px",
    padding: "12px",
    backgroundColor: "#f3f4f6",
    flexWrap: "wrap",
    alignItems: "center",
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
    largestFire?.properties?.IncidentName || "--"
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


  <button
    onClick={() => setShowPAOnly(!showPAOnly)}
    style={{
      padding: "10px 16px",
      borderRadius: "6px",
      border: "1px solid #ccc",
      cursor: "pointer",
      backgroundColor: showPAOnly
        ? "#dc2626"
        : "white",
      color: showPAOnly
        ? "white"
        : "black",
    }}
  >
    PA Only: {showPAOnly ? "ON" : "OFF"}
  </button>
</div>

      <div
  style={{
    flex: 1,
    display: "flex",
  }}
>
  <div style={{ flex: 3 }}>
    <MapContainer
      center={[40.9, -77.8]}
      zoom={7}
      style={{
        height: "100%",
        width: "100%",
      }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {displayedFires.map((fire, index) => {
        const coords =
          fire.geometry?.coordinates;

        if (!coords) return null;

        return (
          <Marker
            key={index}
            position={[coords[1], coords[0]]}
            eventHandlers={{
              click: () => setSelectedFire(fire),
            }}
          />
        );
      })}
    </MapContainer>
  </div>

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
      <p>
        Select a fire on the map.
      </p>
    )}

    {selectedFire && (
  <>
    <p>
      <strong>Name:</strong>{" "}
      {selectedFire.properties?.IncidentName || "Unknown"}
    </p>

    <p>
      <strong>Incident ID:</strong>{" "}
      {selectedFire.properties?.UniqueFireIdentifier || "Unknown"}
    </p>

    <p>
      <strong>Type:</strong>{" "}
      {selectedFire.properties?.IncidentTypeCategory || "Unknown"}
    </p>

    <p>
      <strong>State:</strong>{" "}
      {selectedFire.properties?.POOState || "Unknown"}
    </p>

    <p>
      <strong>County:</strong>{" "}
      {selectedFire.properties?.POOCounty || "Unknown"}
    </p>

    <p>
      <strong>Acres:</strong>{" "}
      {selectedFire.properties?.DailyAcres?.toLocaleString() || "0"}
    </p>
  </>
)}
  </div>
  </div>
    </div>
  );
}

export default App;