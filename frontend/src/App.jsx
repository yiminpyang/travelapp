import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import LoginForm from "./pages/Login";
import Signup from "./pages/Signup";
import NewSchedule from "./pages/NewSchedule";
import EditSchedule from "./pages/EditSchedule";
import MySchedules from "./pages/MySchedules";
import ScheduleDetail from "./pages/ScheduleDetail";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("authUser");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const logout = () => {
    localStorage.removeItem("authUser");
    setUser(null);
  };

  const Private = ({ children }) => {
    if (!user) return <LoginForm />;
    return children;
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "0.75rem 1rem",
          borderBottom: "1px solid #ddd",
        }}
      >
        <strong>Travel App</strong>
        {user ? 
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 14 }}>Hi, {user?.firstname}</span>
          <button
            onClick={logout}
            style={{
              background: "#334155",
              border: "none",
              color: "#fff",
              padding: "0.4rem 0.75rem",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            Logout
          </button>
        </div>
        :
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <a href="/login" style={{ fontSize: 14 }}>Login</a>
        </div>
        }
      </div>
      <Routes>
        <Route
          path="/new_schedule"
          element={
            <Private>
              <NewSchedule />
            </Private>
          }
        />
        <Route
          path="/my_schedules"
          element={
            <Private>
              <MySchedules />
            </Private>
          }
        />
        <Route
          path="/schedule/:id"
          element={
            <Private>
              <ScheduleDetail />
            </Private>
          }
        />
        <Route
          path="/schedule/:id/edit"
          element={
            <Private>
              <EditSchedule />
            </Private>
          }
        />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </div>
  );
}