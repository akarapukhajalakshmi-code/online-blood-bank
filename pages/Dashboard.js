import React from "react";
import { useNavigate, Link } from "react-router-dom";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase();

  const logout = () => { localStorage.clear(); navigate("/"); };

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🩸 BloodBank</span>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={s.navUser}>{user?.name}</span>
          <button style={s.navBtn} onClick={logout}>Logout</button>
        </div>
      </div>
      <div style={s.hero}>
        <div style={s.avatar}>{initials}</div>
        <h2 style={s.heroTitle}>Welcome back!</h2>
        <p style={s.heroSub}>{user?.role} &nbsp;|&nbsp; {user?.bloodGroup} &nbsp;|&nbsp; {user?.location}</p>
        <div style={s.stats}>
          <div style={s.stat}><div style={s.statNum}>248</div><div style={s.statLabel}>Donors</div></div>
          <div style={s.statDivider}/>
          <div style={s.stat}><div style={s.statNum}>12</div><div style={s.statLabel}>Requests</div></div>
          <div style={s.statDivider}/>
          <div style={s.stat}><div style={s.statNum}>5</div><div style={s.statLabel}>Cities</div></div>
        </div>
      </div>
      <div style={s.content}>
        <div style={s.sectionTitle}>QUICK ACTIONS</div>
        <div style={s.grid}>
          <Link to="/donors" style={{ textDecoration: "none" }}>
            <div style={s.qaCard}>
              <div style={s.qaIcon}>🔍</div>
              <div style={s.qaLabel}>Find donors</div>
            </div>
          </Link>
          {user?.role === "donor" && (
  <Link to="/donor-requests" style={{ textDecoration: "none" }}>
    <div style={{ ...s.qaCard, border: "1.5px solid #c0392b", background: "#fff0f0" }}>
      <div style={s.qaIcon}>📋</div>
      <div style={{ ...s.qaLabel, color: "#c0392b" }}>Blood requests</div>
    </div>
  </Link>
)}
<Link to="/emergency" style={{ textDecoration: "none" }}>
  <div style={{ ...s.qaCard, border: "1.5px solid #c0392b", background: "#fff0f0" }}>
    <div style={s.qaIcon}>🚨</div>
    <div style={{ ...s.qaLabel, color: "#c0392b" }}>Emergency</div>
  </div>
</Link>
          
          {user?.role === "receiver" && (
            <Link to="/request" style={{ textDecoration: "none" }}>
              <div style={s.qaCard}>
                <div style={s.qaIcon}>🩸</div>
                <div style={s.qaLabel}>Request blood</div>
              </div>
            </Link>
            
          )}
          <div style={s.qaCard}>
            <div style={s.qaIcon}>📋</div>
            <div style={s.qaLabel}>My requests</div>
          </div>
          <div style={s.qaCard}>
            <div style={s.qaIcon}>⚙️</div>
            <div style={s.qaLabel}>Settings</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#fdf2f2" },
  nav: { background: "#c0392b", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  navBrand: { color: "white", fontSize: "18px", fontWeight: "700" },
  navUser: { color: "white", fontSize: "13px", opacity: "0.9" },
  navBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "12px" },
  hero: { background: "linear-gradient(135deg,#c0392b,#e74c3c)", padding: "32px 24px", textAlign: "center", color: "white" },
  avatar: { width: "72px", height: "72px", borderRadius: "50%", background: "rgba(255,255,255,0.25)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", fontWeight: "700", margin: "0 auto 12px" },
  heroTitle: { fontSize: "22px", fontWeight: "700" },
  heroSub: { fontSize: "13px", opacity: "0.85", marginTop: "6px" },
  stats: { display: "flex", justifyContent: "center", alignItems: "center", gap: "24px", marginTop: "20px", background: "rgba(255,255,255,0.15)", borderRadius: "12px", padding: "14px" },
  stat: { textAlign: "center" },
  statNum: { fontSize: "22px", fontWeight: "700" },
  statLabel: { fontSize: "11px", opacity: "0.8", marginTop: "2px" },
  statDivider: { width: "1px", height: "32px", background: "rgba(255,255,255,0.3)" },
  content: { padding: "24px", maxWidth: "480px", margin: "0 auto" },
  sectionTitle: { fontSize: "11px", fontWeight: "700", color: "#aaa", letterSpacing: "1px", marginBottom: "12px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  qaCard: { background: "white", borderRadius: "14px", padding: "20px 16px", border: "1px solid #f0e0e0", textAlign: "center", boxShadow: "0 1px 8px rgba(192,57,43,0.06)", cursor: "pointer" },
  qaIcon: { fontSize: "28px", marginBottom: "8px" },
  qaLabel: { fontSize: "13px", fontWeight: "600", color: "#2d2d2d" },
};

export default Dashboard;