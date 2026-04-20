import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

const handleSubmit = async () => {
  setLoading(true);
  try {
    const res = await axios.post("http://localhost:5000/api/auth/login", form);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    // Ask for notification permission right after login
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    navigate("/dashboard");
  } catch (err) {
    setError(err.response?.data?.message || "Login failed");
  }
  setLoading(false);
};

  return (
    <div style={s.page}>
      <div style={s.hero}>
        <div style={s.heroIcon}>🩸</div>
        <h1 style={s.heroTitle}>BloodBank</h1>
        <p style={s.heroSub}>Connecting donors with lives</p>
      </div>
      <div style={s.content}>
        <div style={s.card}>
          {error && <div style={s.errorMsg}>{error}</div>}
          <label style={s.label}>EMAIL</label>
          <input name="email" placeholder="your@email.com" onChange={handleChange} />
          <label style={s.label}>PASSWORD</label>
          <input name="password" type="password" placeholder="••••••••" onChange={handleChange} />
          <button style={s.btnPrimary} onClick={handleSubmit} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
          <Link to="/register">
            <button style={s.btnOutline}>Create account</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fdf2f2" },
  hero: { background: "linear-gradient(135deg,#c0392b,#e74c3c)", padding: "48px 24px 32px", textAlign: "center", color: "white" },
  heroIcon: { fontSize: "48px", marginBottom: "12px" },
  heroTitle: { fontSize: "28px", fontWeight: "700" },
  heroSub: { fontSize: "14px", opacity: "0.85", marginTop: "6px" },
  content: { padding: "24px", maxWidth: "440px", margin: "0 auto" },
  card: { background: "white", borderRadius: "16px", padding: "24px", border: "1px solid #f0e0e0", boxShadow: "0 2px 16px rgba(192,57,43,0.08)" },
  label: { display: "block", fontSize: "11px", fontWeight: "700", color: "#888", letterSpacing: "0.8px", marginBottom: "6px", textTransform: "uppercase" },
  btnPrimary: { width: "100%", padding: "13px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "600", marginBottom: "10px" },
  btnOutline: { width: "100%", padding: "11px", background: "white", color: "#c0392b", border: "1.5px solid #c0392b", borderRadius: "10px", fontSize: "14px", fontWeight: "600" },
  errorMsg: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "8px", padding: "10px 14px", color: "#c0392b", fontSize: "13px", marginBottom: "14px" },
};

export default Login;