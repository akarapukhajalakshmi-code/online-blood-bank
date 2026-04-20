import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const bloodGroups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

function RequestBlood() {
  const [form, setForm] = useState({ bloodGroup: "", location: "", message: "" });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/api/requests", form, {
        headers: { Authorization: token },
      });
      setSuccess("Blood request submitted! Donors will be notified.");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit request");
    }
    setLoading(false);
  };

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🩸 Request Blood</span>
        <Link to="/dashboard"><button style={s.navBtn}>← Back</button></Link>
      </div>
      <div style={s.content}>
        {success && <div style={s.successMsg}>✅ {success}</div>}
        {error && <div style={s.errorMsg}>❌ {error}</div>}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardIcon}>🩸</div>
            <div>
              <div style={s.cardTitle}>Blood request</div>
              <div style={s.cardSub}>Fill in your requirements</div>
            </div>
          </div>
          <label style={s.label}>BLOOD GROUP NEEDED</label>
          <select name="bloodGroup" onChange={handleChange}>
            <option value="">Select blood group</option>
            {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
          </select>
          <label style={s.label}>YOUR CITY</label>
          <input name="location" placeholder="e.g. Chennai" onChange={handleChange} />
          <label style={s.label}>HOSPITAL / ADDITIONAL MESSAGE</label>
          <textarea name="message" placeholder="Optional details about urgency, hospital..." onChange={handleChange} style={{ height: "90px", resize: "none" }} />
          <button style={s.btnPrimary} onClick={handleSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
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
  btnPrimary: { width: "100%", padding: "13px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "600", marginTop: "6px" },
  successMsg: { background: "#e8f8ee", border: "1px solid #a8e6bc", borderRadius: "10px", padding: "12px 16px", color: "#1a7a3c", fontSize: "14px", marginBottom: "16px" },
  errorMsg: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "10px", padding: "12px 16px", color: "#c0392b", fontSize: "14px", marginBottom: "16px" },
};

export default RequestBlood;
