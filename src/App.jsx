import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function StatCard({ title, value }) {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "12px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
        minWidth: "140px",
      }}
    >
      <div
        style={{
          fontSize: "0.8rem",
          color: "#666",
          marginBottom: "6px",
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: "1.8rem",
          fontWeight: "bold",
          color: "#1f2937",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function App() {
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
            marginTop: "4px",
            opacity: 0.8,
            fontSize: "0.9rem",
          }}
        >
          Situational Awareness • Active Incidents • Resource Status
        </div>
      </header>

      {/* KPI Strip */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          padding: "12px",
          backgroundColor: "#f3f4f6",
          flexWrap: "wrap",
        }}
      >
        <StatCard title="Active Fires (US)" value="--" />
        <StatCard title="Active Fires (PA)" value="--" />
        <StatCard title="Acres Burning" value="--" />
        <StatCard title="New Fires (24h)" value="--" />
        <StatCard title="Largest Fire" value="--" />
      </div>

      {/* Map */}
      <div style={{ flex: 1 }}>
        <MapContainer
          center={[40.9, -77.8]}
          zoom={7}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        </MapContainer>
      </div>
    </div>
  );
}

export default App;