import { useState } from "react";

export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Backend expects username; we reuse email input
        body: JSON.stringify({ email: email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data.error || "Login failed");
      } else {
        const userObj = data.user;
        localStorage.setItem("authUser", JSON.stringify(userObj));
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
        maxWidth: 360,
        margin: "4rem auto",
        padding: "1.5rem",
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#fff",
      }}
    >
      <h2 style={{ marginBottom: "1rem" }}>Sign In</h2>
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
      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
        Email
      </label>
      <input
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
      <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
        Password
      </label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={{
          width: "100%",
          padding: "0.5rem",
          marginBottom: 16,
          border: "1px solid #ccc",
          borderRadius: 4,
          boxSizing: "border-box", // added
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
        {loading ? "Signing in..." : "Login"}
      </button>
       <p style={{ marginTop: 12, fontSize: 13 }}>
       Have no account? <a href="/signup">Sgin up</a>
      </p>
    </form>
  );
}