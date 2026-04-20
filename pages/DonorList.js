import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const bloodGroups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const colors = ["#c0392b","#8e44ad","#16a085","#d35400","#2980b9","#27ae60"];

function DonorList() {
  const [donors, setDonors] = useState([]);
  const [bloodGroup, setBloodGroup] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/donors", { params: { bloodGroup, location } });
      setDonors(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchDonors(); }, []);

  const getInitials = (name) => name?.split(" ").map(n => n[0]).join("").toUpperCase();
  const getColor = (name) => colors[name?.charCodeAt(0) % colors.length];

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🔍 Find Donors</span>
        <Link to="/dashboard"><button style={s.navBtn}>← Back</button></Link>
      </div>
      <div style={s.content}>
        <div style={s.searchRow}>
          <select style={s.sel} onChange={(e) => setBloodGroup(e.target.value)}>
            <option value="">All groups</option>
            {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
          </select>
          <input style={s.inp} placeholder="City..." onChange={(e) => setLocation(e.target.value)} />
          <button style={s.searchBtn} onClick={fetchDonors}>Search</button>
        </div>
        {loading ? (
          <div style={s.loading}>Searching donors...</div>
        ) : donors.length === 0 ? (
          <div style={s.empty}>😔 No donors found. Try a different search.</div>
        ) : (
          donors.map((donor, i) => (
            <div key={donor._id} style={s.donorCard}>
              <div style={{ ...s.avatar, background: getColor(donor.name) }}>{getInitials(donor.name)}</div>
              <div style={s.donorInfo}>
                <div style={s.donorName}>
                  {donor.name}
                  <span style={s.bloodBadge}>{donor.bloodGroup}</span>
                </div>
                <div style={s.donorMeta}>📍 {donor.location}</div>
              </div>
              <span style={{ ...s.badge, ...(donor.availability ? s.badgeGreen : s.badgeRed) }}>
                {donor.availability ? "Available" : "Unavailable"}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fdf2f2" },
  nav: { background: "#c0392b", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  navBrand: { color: "white", fontSize: "18px", fontWeight: "700" },
  navBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "12px" },
  content: { padding: "20px", maxWidth: "520px", margin: "0 auto" },
  searchRow: { display: "flex", gap: "8px", marginBottom: "20px" },
  sel: { flex: "1", padding: "10px 12px", border: "1.5px solid #e8d5d5", borderRadius: "10px", fontSize: "13px", background: "white", outline: "none" },
  inp: { flex: "1", padding: "10px 12px", border: "1.5px solid #e8d5d5", borderRadius: "10px", fontSize: "13px", outline: "none", marginBottom: "0" },
  searchBtn: { padding: "10px 16px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" },
  donorCard: { background: "white", borderRadius: "14px", padding: "16px", marginBottom: "12px", border: "1px solid #f0e0e0", display: "flex", alignItems: "center", gap: "14px", boxShadow: "0 1px 8px rgba(192,57,43,0.06)", animation: "fadeIn 0.3s ease" },
  avatar: { width: "48px", height: "48px", borderRadius: "50%", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700", flexShrink: "0" },
  donorInfo: { flex: "1" },
  donorName: { fontSize: "15px", fontWeight: "600", color: "#2d2d2d", display: "flex", alignItems: "center", gap: "8px" },
  bloodBadge: { background: "#fff0f0", color: "#c0392b", fontSize: "12px", fontWeight: "700", padding: "2px 8px", borderRadius: "6px", border: "1px solid #f0c0c0" },
  donorMeta: { fontSize: "13px", color: "#888", marginTop: "4px" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", whiteSpace: "nowrap" },
  badgeGreen: { background: "#e8f8ee", color: "#1a7a3c" },
  badgeRed: { background: "#fde8e8", color: "#c0392b" },
  loading: { textAlign: "center", color: "#888", padding: "40px", fontSize: "15px" },
  empty: { textAlign: "center", color: "#888", padding: "40px", fontSize: "15px" },
};

export default DonorList;