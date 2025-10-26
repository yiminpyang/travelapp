import { useState, useCallback, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const locationIcon = L.icon({
  iconUrl: "http://localhost:5173/location.png",
  iconRetinaUrl: "http://localhost:5173/location.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const locationIconSelected = L.icon({
  iconUrl: "http://localhost:5173/location.png",
  iconRetinaUrl: "http://localhost:5173/location.png",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

// Popup content component
function AttractionPopup({ attr, active, onAdd, onRemove }) {
  const map = useMap();
  const handleAdd = () => {
    if (active) return;
    onAdd(attr);
    setTimeout(() => map.closePopup(), 0);
  };
  const handleRemove = () => {
    if (!active) return;
    onRemove(attr.id);
    setTimeout(() => map.closePopup(), 0);
  };
  return (
    <div style={{ fontSize: "0.8rem", minWidth: 160 }}>
      <strong>{attr.name}</strong>
      <div style={{ marginTop: 8, display: "flex", gap: 6 }}>
        <button
          disabled={active}
          onClick={handleAdd}
          style={{
            ...styles.popupBtn,
            background: active ? "#9ca3af" : "#2563eb",
            cursor: active ? "not-allowed" : "pointer",
          }}
        >
          Add
        </button>
        <button
          disabled={!active}
          onClick={handleRemove}
          style={{
            ...styles.popupBtn,
            background: !active ? "#9ca3af" : "#dc2626",
            cursor: !active ? "not-allowed" : "pointer",
          }}
        >
          Remove
        </button>
      </div>
      {active && (
        <div style={{ marginTop: 6, fontSize: "0.65rem", color: "#059669" }}>
          Already selected
        </div>
      )}
    </div>
  );
}

export default function Destination() {
  const [selected, setSelected] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Fetch attractions from API
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setLoadError("");
        const res = await fetch("http://localhost:3001/api/attractions");
        if (!res.ok) throw new Error("Failed to load attractions");
        const data = await res.json();
        if (!cancelled) setAttractions(data);
      } catch (e) {
        if (!cancelled) setLoadError(e.message || "Error loading data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

    const addAttraction = useCallback((attr) => {
        for (let i = 0; i < selected.length; i++) {
        if (selected[i].id === attr.id) {
            return;;
        }
        }
        const updated = [...selected, attr];
        setSelected(updated);
  }, [selected]);

  const removeSelected = useCallback((id) => {
    setSelected((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <div style={styles.page}>
      <h2 style={{ marginLeft: "2.5%" }}>New York</h2>

      <div style={styles.content}>
        <div style={styles.mapPanel}>
          <MapContainer
            center={[40.7128, -74.006]}
            zoom={12}
            style={styles.mapContainer}
            scrollWheelZoom
          >
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {!loading &&
              !loadError &&
              attractions.map((a) => {
                const active = !!selected.find((s) => s.id === a.id);
                return (
                  <Marker
                    key={a.id}
                    position={[a.lat, a.lng]}
                    icon={active ? locationIconSelected : locationIcon}
                  >
                    <Popup>
                      <AttractionPopup
                        attr={a}
                        active={active}
                        onAdd={addAttraction}
                        onRemove={removeSelected}
                      />
                    </Popup>
                  </Marker>
                );
              })}
          </MapContainer>
          <div style={styles.legend}>
            {loading && <span style={{ fontSize: "0.7rem" }}>Loading attractions…</span>}
            {loadError && (
              <span style={{ fontSize: "0.7rem", color: "#dc2626" }}>
                {loadError}
              </span>
            )}
            {!loading && !loadError && (
              <strong style={{ fontSize: "0.7rem" }}>
                Open a marker → Add or Remove.
              </strong>
            )}
          </div>
        </div>

        <div style={styles.attractionsPanel}>
          <h3 style={{ marginTop: "10px" }}>Selected Attractions</h3>
            {selected.length === 0 && !loading && (
              <p style={styles.empty}>No attractions selected yet.</p>
            )}
          <ul style={styles.selectedList}>
            {selected.map((a) => (
              <li key={a.id} style={styles.selectedItem}>
                <span>{a.name}</span>
                <button
                  style={styles.removeBtn}
                  onClick={() => removeSelected(a.id)}
                  title="Remove"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: "flex", flexDirection: "column", minHeight: "100vh", color: "#111827", width: "100%" },
  content: { display: "flex", flex: 1, minHeight: 0, width: "95%", margin: "0 auto" },
  mapPanel: {
    flex: 1.2,
    borderRight: "1px solid #e5e7eb",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
  },
  mapContainer: { flex: 1, width: "100%" },
  legend: {
    padding: "0.5rem 0.75rem",
    borderTop: "1px solid #e5e7eb",
    fontSize: "0.7rem",
    background: "#f9fafb",
    minHeight: "36px",
    display: "flex",
    alignItems: "center",
  },
  attractionsPanel: { flex: 1, padding: "0rem 1.25rem", overflowY: "auto" },
  empty: { fontSize: "0.85rem", color: "#6b7280", marginBottom: "0.75rem" },
  selectedList: { listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.5rem" },
  selectedItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#f3f4f6",
    padding: "0.5rem 0.75rem",
    borderRadius: 8,
    fontSize: "0.85rem",
  },
  removeBtn: {
    border: "none",
    background: "#ef4444",
    color: "#fff",
    width: 22,
    height: 22,
    borderRadius: 6,
    cursor: "pointer",
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
  },
  popupBtn: {
    border: "none",
    color: "#fff",
    padding: "4px 8px",
    fontSize: "0.7rem",
    borderRadius: 6,
    cursor: "pointer",
    flex: 1,
  },
};