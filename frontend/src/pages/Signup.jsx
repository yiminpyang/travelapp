import { useState } from "react";

export default function Signup({ onSignup }) {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstname, lastname, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Signup failed");
      } else {
        localStorage.setItem("authUser", JSON.stringify(data.user));
        onSignup && onSignup(data.user);
        location.href = "/";
      }
    } catch {
      setErr("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      style={{
        maxWidth: 400,
        margin: "4rem auto",
        padding: "1.5rem",
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#fff",
      }}
    >
      <h2 style={{ marginBottom: "1rem" }}>Create Account</h2>
      {err && (
        <div
          style={{
            background: "#ffe5e5",
            color: "#b30000",
            padding: "0.5rem 0.75rem",
            borderRadius: 4,
            marginBottom: 12,
            fontSize: 14,
          }}
        >
          {err}
        </div>
      )}

      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>First name</label>
      <input
        value={firstname}
        onChange={(e) => setFirstname(e.target.value)}
        required
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: 12,
          border: "1px solid #ccc",
          borderRadius: 4,
          boxSizing: "border-box",
        }}
      />

      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Last name</label>
      <input
        value={lastname}
        onChange={(e) => setLastname(e.target.value)}
        required
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: 12,
          border: "1px solid #ccc",
          borderRadius: 4,
          boxSizing: "border-box",
        }}
      />

      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: 12,
          border: "1px solid #ccc",
          borderRadius: 4,
          boxSizing: "border-box",
        }}
      />

      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Password</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={4}
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: 16,
          border: "1px solid #ccc",
          borderRadius: 4,
          boxSizing: "border-box",
        }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          padding: "0.6rem",
          background: "#2563eb",
          color: "#fff",
          border: "none",
          borderRadius: 4,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {loading ? "Creating..." : "Sign Up"}
      </button>

      <p style={{ marginTop: 12, fontSize: 13 }}>
        Already have an account? <a href="/login">Login</a>
      </p>
    </form>
  );
}