import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function MySchedules() {
  const user = JSON.parse(localStorage.getItem("authUser") || "null");
  const [list, setList] = useState([]);

  useEffect(() => {
    if (!user) return;
    fetch(`http://localhost:3001/api/schedules?userId=${user.id}`)
      .then(r => r.json())
      .then(setList);
  }, []);

  return (
    <div style={{ padding: "1rem", width: "70%", margin: "0 auto"}}>
      <h2>My Schedules</h2>
      <Link to="/new_schedule" style={{ fontSize: 14 }}>+ New Schedule</Link>
      <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
        {list.map((s) => (
          <li
            key={s.id}
            style={{
              border: "1px solid #ddd",
              padding: "0.75rem",
              marginBottom: 8,
              borderRadius: 6
            }}
          >
            <strong>{s.planned_date || "No date"}</strong>
            <div style={{ fontSize: 13, margin: "4px 0" }}>{s.notes || "(no notes)"}</div>
            <Link to={`/schedule/${s.id}`} style={{ fontSize: 12 }}>View details</Link>
          </li>
        ))}
        {list.length === 0 && <p style={{ fontSize: 14 }}>No schedules yet.</p>}
      </ul>
    </div>
  );
}