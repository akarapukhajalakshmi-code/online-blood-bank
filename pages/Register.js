import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const bloodGroups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "receiver", bloodGroup: "", location: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🩸 BloodBank</span>
        <Link to="/"><button style={s.navBtn}>Login</button></Link>
      </div>
      <div style={s.content}>
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardIcon}>👤</div>
            <div>
              <div style={s.cardTitle}>Create account</div>
              <div style={s.cardSub}>Join our donor network</div>
            </div>
          </div>
          {error && <div style={s.errorMsg}>{error}</div>}
          {success && <div style={s.successMsg}>✅ {success}</div>}
          <label style={s.label}>FULL NAME</label>
          <input name="name" placeholder="Your full name" onChange={handleChange} />
          <label style={s.label}>EMAIL</label>
          <input name="email" placeholder="your@email.com" onChange={handleChange} />
          <label style={s.label}>PASSWORD</label>
          <input name="password" type="password" placeholder="••••••••" onChange={handleChange} />
          <label style={s.label}>ROLE</label>
          <select name="role" onChange={handleChange}>
            <option value="receiver">Receiver</option>
            <option value="donor">Donor</option>
          </select>
          <label style={s.label}>BLOOD GROUP</label>
          <select name="bloodGroup" onChange={handleChange}>
            <option value="">Select blood group</option>
            {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
          </select>
          <label style={s.label}>CITY</label>
          <input name="location" placeholder="e.g. Chennai" onChange={handleChange} />
          <button style={s.btnPrimary} onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fdf2f2" },
  nav: { background: "#c0392b", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  navBrand: { color: "white", fontSize: "18px", fontWeight: "700" },
  navBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "12px" },
  content: { padding: "24px", maxWidth: "440px", margin: "0 auto" },
  card: { background: "white", borderRadius: "16px", padding: "24px", border: "1px solid #f0e0e0", boxShadow: "0 2px 16px rgba(192,57,43,0.08)" },
  cardHeader: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" },
  cardIcon: { width: "44px", height: "44px", borderRadius: "12px", background: "#fff0f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" },
  cardTitle: { fontSize: "16px", fontWeight: "700", color: "#2d2d2d" },
  cardSub: { fontSize: "13px", color: "#888", marginTop: "2px" },
  label: { display: "block", fontSize: "11px", fontWeight: "700", color: "#888", letterSpacing: "0.8px", marginBottom: "6px", textTransform: "uppercase" },
  btnPrimary: { width: "100%", padding: "13px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "600" },
  errorMsg: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "8px", padding: "10px 14px", color: "#c0392b", fontSize: "13px", marginBottom: "14px" },
  successMsg: { background: "#e8f8ee", border: "1px solid #a8e6bc", borderRadius: "8px", padding: "10px 14px", color: "#1a7a3c", fontSize: "13px", marginBottom: "14px" },
};

export default Register;