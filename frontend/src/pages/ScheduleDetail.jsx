import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

export default function ScheduleDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [allAttractions, setAllAttractions] = useState([]);
  const user = JSON.parse(localStorage.getItem("authUser") || "null");

  const editSchedule = () => {
    nav(`/schedule/${id}/edit`);
  };

  const load = () =>
    fetch(`http://localhost:3001/api/schedule/${id}`)
      .then(r => r.json())
      .then(setData);

  useEffect(() => {
    load();
    fetch("http://localhost:3001/api/attractions")
      .then(r => r.json())
      .then(setAllAttractions);
  }, [id]);

  const deleteSchedule = async () => {
    if (!confirm("Delete schedule?")) return;
    try {
      await fetch(`http://localhost:3001/api/schedule/${id}?userId=`+user?.id, { 
        method: "DELETE"
      });
      nav("/my_schedules");
    } catch {
      alert("Delete failed");
    }
  };

  if (!data) return <p style={{ padding: "1rem" }}>Loading...</p>;

  return (
    <div style={{ padding: "1rem", width: "70%", margin: "0 auto" }}>
      <h2>Schedule Detail</h2>
      <p>
        <strong>Date:</strong> {data.schedule.planned_date || "No date"}
      </p>
      <p>
        <strong>Notes:</strong> {data.schedule.notes || "(none)"}
      </p>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          onClick={editSchedule}
          style={{
            background: "#2563eb",
            color: "#fff",
            border: "none",
            padding: "0.4rem 0.9rem",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 12
          }}
        >
          Edit
        </button>
        <button
          onClick={deleteSchedule}
          style={{
            background: "#dc2626",
            color: "#fff",
            border: "none",
            padding: "0.4rem 0.75rem",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 12
          }}
        >
          Delete
        </button>
      </div>

      <h3>Attractions</h3>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {data.attractions.map((a) => (
          <li
            key={a.id}
            style={{
              border: "1px solid #ddd",
              padding: "0.5rem",
              marginBottom: 6,
              borderRadius: 4,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <span>{a.name}</span>
          </li>
        ))}
        {data.attractions.length === 0 && <p style={{ fontSize: 13 }}>None yet.</p>}
      </ul>

      <p style={{ marginTop: 20 }}>
        <Link to="/my_schedules" style={{ fontSize: 13 }}>
          ← Back
        </Link>
      </p>
    </div>
  );
}