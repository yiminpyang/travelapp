import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const iconBase = "http://localhost:5173/location.png";
const locationIcon = L.icon({
  iconUrl: iconBase,
  iconRetinaUrl: iconBase,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});
const locationIconSelected = L.icon({
  iconUrl: iconBase,
  iconRetinaUrl: iconBase,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

function AttractionPopup({ attr, active, onAdd, onRemove }) {
  const map = useMap();
  const add = () => {
    if (!active) onAdd(attr);
    setTimeout(() => map.closePopup(), 0);
  };
  const remove = () => {
    if (active) onRemove(attr.id);
    setTimeout(() => map.closePopup(), 0);
  };
  return (
    <div style={{ fontSize: "0.75rem", minWidth: 150 }}>
      <strong>{attr.name}</strong>
      <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
        <button
            onClick={add}
            disabled={active}
            style={{
              ...styles.popupBtn,
              background: active ? "#9ca3af" : "#2563eb",
              cursor: active ? "not-allowed" : "pointer"
            }}
        >
          Add
        </button>
        <button
          onClick={remove}
          disabled={!active}
          style={{
            ...styles.popupBtn,
            background: !active ? "#9ca3af" : "#dc2626",
            cursor: !active ? "not-allowed" : "pointer"
          }}
        >
          Remove
        </button>
      </div>
      {active && <div style={{ marginTop: 4, color: "#059669" }}>Selected</div>}
    </div>
  );
}

export default function EditSchedule() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("authUser") || "null");

  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [attractions, setAttractions] = useState([]);
  const [selected, setSelected] = useState([]); // [{id,name,...}]
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");

  // Load schedule + all attractions
  const load = useCallback(async () => {
    setLoading(true);
    setLoadErr("");
    try {
      const [schRes, attrRes] = await Promise.all([
        fetch(`http://localhost:3001/api/schedule/${id}`),
        fetch("http://localhost:3001/api/attractions"),
      ]);
      if (!schRes.ok) throw new Error("Schedule load failed");
      if (!attrRes.ok) throw new Error("Attractions load failed");

      const schData = await schRes.json();
      const attrData = await attrRes.json();

      setAttractions(attrData);

      // Prefill schedule
      setNotes(schData.schedule.notes || "");
      setDate(schData.schedule.planned_date || "");
      setSelected(schData.attractions || []);
    } catch (e) {
      setLoadErr(e.message || "Error loading");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isSelected = (attrId) => selected.some(a => a.id === attrId);

  const addAttractionLocal = (attr) => {
    if (isSelected(attr.id)) return;
    setSelected(prev => [...prev, attr]);
  };
  const removeAttractionLocal = (id) => {
    setSelected(prev => prev.filter(a => a.id !== id));
  };

  const addAttractionRemote = async (attr) => {
    setSaveStatus("Adding attraction...");
    try {
      const res = await fetch(`http://localhost:3001/api/schedule/${id}/attractions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attractionId: attr.id })
      });
      if (!res.ok) throw new Error();
      addAttractionLocal(attr);
      setSaveStatus("Attraction added");
    } catch {
      setSaveStatus("Add failed");
    }
  };

  const removeAttractionRemote = async (attrId) => {
    setSaveStatus("Removing attraction...");
    try {
      const res = await fetch(`http://localhost:3001/api/schedule/${id}/attractions/${attrId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error();
      removeAttractionLocal(attrId);
      setSaveStatus("Attraction removed");
    } catch {
      setSaveStatus("Remove failed");
    }
  };

  const saveSchedule = async (e) => {
    e.preventDefault();
    if (!user) {
      setSaveStatus("Login required");
      return;
    }
    setSaveStatus("Saving...");
    // PUT update (add this endpoint server-side if missing)
    try {
      const res = await fetch(`http://localhost:3001/api/schedule/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, planned_date: date || null, userId: user.id })
      });
      if (!res.ok) throw new Error();
      setSaveStatus("Saved");
    } catch {
      setSaveStatus("Save failed");
    }
  };

  const deleteSchedule = async () => {
    if (!confirm("Delete schedule?")) return;
    try {
      await fetch(`http://localhost:3001/api/schedule/${id}`, { 
        method: "DELETE", 
        body: JSON.stringify({ userId: user?.id }) 
      });
      nav("/my_schedules");
    } catch {
      alert("Delete failed");
    }
  };

  if (loading) return <div style={{ padding: "1rem" }}>Loading…</div>;
  if (loadErr) return <div style={{ padding: "1rem", color: "#dc2626" }}>{loadErr}</div>;

  return (
    <div style={styles.page}>
      <h2 style={{ marginLeft: "2.5%" }}>Edit Schedule</h2>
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
            {attractions.map(a => {
              const active = isSelected(a.id);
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
                      onAdd={(attr) => addAttractionRemote(attr)}
                      onRemove={(attrId) => removeAttractionRemote(attrId)}
                    />
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
          <div style={styles.legend}>
            <strong style={{ fontSize: "0.7rem" }}>Click markers → Add / Remove</strong>
          </div>
        </div>

        <div style={styles.editPanel}>
          <form onSubmit={saveSchedule}>
            <label style={styles.label}>Planned Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={styles.input}
            />
            <label style={styles.label}>Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{ ...styles.input, resize: "vertical" }}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                type="submit"
                style={{
                  ...styles.actionBtn,
                  background: "#2563eb"
                }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={deleteSchedule}
                style={{
                  ...styles.actionBtn,
                  background: "#dc2626"
                }}
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => nav(`/schedule/${id}`)}
                style={{
                  ...styles.actionBtn,
                  background: "#334155"
                }}
              >
                Back
              </button>
            </div>
            {saveStatus && (
              <p style={{ fontSize: "0.65rem", marginTop: 6 }}>{saveStatus}</p>
            )}
            {!user && (
              <p style={{ fontSize: "0.65rem", marginTop: 6, color: "#dc2626" }}>
                Login required to save.
              </p>
            )}
          </form>

          <h3 style={{ marginTop: 20, fontSize: "0.9rem" }}>Selected Attractions</h3>
          {selected.length === 0 && (
            <p style={styles.empty}>None selected.</p>
          )}
          <ul style={styles.selectedList}>
            {selected.map(a => (
              <li key={a.id} style={styles.selectedItem}>
                <span>{a.name}</span>
                <button
                  onClick={() => removeAttractionRemote(a.id)}
                  style={styles.removeBtn}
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
    minHeight: 0
  },
  mapContainer: { flex: 1, width: "100%" },
  legend: {
    padding: "0.5rem 0.75rem",
    borderTop: "1px solid #e5e7eb",
    fontSize: "0.7rem",
    background: "#f9fafb",
    minHeight: "36px",
    display: "flex",
    alignItems: "center"
  },
  editPanel: { flex: 1, padding: "0rem 1.25rem", overflowY: "auto" },
  label: {
    display: "block",
    fontSize: "0.6rem",
    marginTop: 12,
    marginBottom: 4,
    fontWeight: 600,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    color: "#374151"
  },
  input: {
    width: "100%",
    padding: "0.45rem 0.55rem",
    boxSizing: "border-box",
    fontSize: "0.75rem",
    border: "1px solid #d1d5db",
    borderRadius: 6,
    background: "#fff"
  },
  actionBtn: {
    border: "none",
    color: "#fff",
    padding: "0.45rem 0.8rem",
    fontSize: "0.7rem",
    borderRadius: 6,
    cursor: "pointer"
  },
  empty: { fontSize: "0.75rem", color: "#6b7280", marginTop: 6 },
  selectedList: { listStyle: "none", margin: "8px 0 0", padding: 0, display: "grid", gap: "0.5rem" },
  selectedItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#f3f4f6",
    padding: "0.5rem 0.75rem",
    borderRadius: 8,
    fontSize: "0.75rem"
  },
  removeBtn: {
    border: "none",
    background: "#ef4444",
    color: "#fff",
    width: 20,
    height: 20,
    borderRadius: 6,
    cursor: "pointer",
    fontSize: "0.75rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0
  },
  popupBtn: {
    border: "none",
    color: "#fff",
    padding: "4px 8px",
    fontSize: "0.65rem",
    borderRadius: 6,
    cursor: "pointer",
    flex: 1
  }
};