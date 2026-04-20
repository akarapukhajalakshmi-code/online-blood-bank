import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const bloodGroups = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const compatible = {
  "A+":  ["A+","A-","O+","O-"],
  "A-":  ["A-","O-"],
  "B+":  ["B+","B-","O+","O-"],
  "B-":  ["B-","O-"],
  "AB+": ["A+","A-","B+","B-","AB+","AB-","O+","O-"],
  "AB-": ["A-","B-","AB-","O-"],
  "O+":  ["O+","O-"],
  "O-":  ["O-"],
};

function EmergencyRequest() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    bloodGroup: "", location: "", patientName: "",
    hospital: "", contactNumber: "", urgency: "emergency", message: ""
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.bloodGroup || !form.location) {
      setError("Blood group and city are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post("http://localhost:5000/api/requests", form, {
        headers: { Authorization: token },
      });
      setResult(res.data);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send request");
    }
    setLoading(false);
  };

  const getInitials = (name) => name?.split(" ").map(n => n[0]).join("").toUpperCase();
  const avatarColors = ["#c0392b","#8e44ad","#16a085","#d35400","#2980b9"];
  const getColor = (name) => avatarColors[name?.charCodeAt(0) % avatarColors.length];

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🚨 Emergency Request</span>
        <Link to="/dashboard"><button style={s.navBtn}>← Back</button></Link>
      </div>

      {/* Step indicators */}
      <div style={s.steps}>
        {["Details","Confirm","Result"].map((label, i) => (
          <div key={i} style={s.stepItem}>
            <div style={{ ...s.stepCircle, ...(step > i + 1 ? s.stepDone : step === i + 1 ? s.stepActive : {}) }}>
              {step > i + 1 ? "✓" : i + 1}
            </div>
            <div style={{ ...s.stepLabel, ...(step === i + 1 ? { color: "#c0392b" } : {}) }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={s.content}>

        {/* Step 1 — Fill details */}
        {step === 1 && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={s.emergencyBanner}>
              <span style={{ fontSize: "22px" }}>🚨</span>
              <div>
                <div style={s.bannerTitle}>Emergency blood request</div>
                <div style={s.bannerSub}>Available donors in your city will be notified instantly</div>
              </div>
            </div>
            <div style={s.card}>
              <div style={s.urgencyRow}>
                {["normal","urgent","emergency"].map(u => (
                  <button key={u} style={{ ...s.urgencyBtn, ...(form.urgency === u ? s.urgencyActive : {}) }}
                    onClick={() => setForm({ ...form, urgency: u })}>
                    {u === "normal" ? "🟢" : u === "urgent" ? "🟡" : "🔴"} {u.charAt(0).toUpperCase() + u.slice(1)}
                  </button>
                ))}
              </div>
              <label style={s.label}>BLOOD GROUP NEEDED</label>
              <select name="bloodGroup" onChange={handleChange} style={s.sel}>
                <option value="">Select blood group</option>
                {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
              <label style={s.label}>PATIENT NAME</label>
              <input style={s.inp} name="patientName" placeholder="Patient's full name" onChange={handleChange} />
              <label style={s.label}>HOSPITAL NAME</label>
              <input style={s.inp} name="hospital" placeholder="e.g. Apollo Hospital" onChange={handleChange} />
              <label style={s.label}>CITY</label>
              <input style={s.inp} name="location" placeholder="e.g. Chennai" onChange={handleChange} />
              <label style={s.label}>CONTACT NUMBER</label>
              <input style={s.inp} name="contactNumber" placeholder="+91 9876543210" onChange={handleChange} />
              <label style={s.label}>ADDITIONAL NOTES</label>
              <textarea style={{ ...s.inp, height: "80px", resize: "none" }}
                name="message" placeholder="Units needed, urgency details..." onChange={handleChange} />
              {error && <div style={s.errorMsg}>❌ {error}</div>}
              <button style={s.btnPrimary} onClick={() => { if (!form.bloodGroup || !form.location) { setError("Blood group and city are required."); return; } setError(""); setStep(2); }}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Confirm */}
        {step === 2 && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={s.card}>
              <div style={s.cardHeader}>
                <div style={s.cardIcon}>📋</div>
                <div>
                  <div style={s.cardTitle}>Confirm your request</div>
                  <div style={s.cardSub}>Please verify all details before sending</div>
                </div>
              </div>
              <div style={s.confirmGrid}>
                <div style={s.confirmItem}><div style={s.confirmLabel}>Blood group</div><div style={s.confirmValue}><span style={s.bloodBadge}>{form.bloodGroup}</span></div></div>
                <div style={s.confirmItem}><div style={s.confirmLabel}>Urgency</div><div style={s.confirmValue}>{form.urgency === "emergency" ? "🔴" : form.urgency === "urgent" ? "🟡" : "🟢"} {form.urgency}</div></div>
                <div style={s.confirmItem}><div style={s.confirmLabel}>Patient</div><div style={s.confirmValue}>{form.patientName || "—"}</div></div>
                <div style={s.confirmItem}><div style={s.confirmLabel}>Hospital</div><div style={s.confirmValue}>{form.hospital || "—"}</div></div>
                <div style={s.confirmItem}><div style={s.confirmLabel}>City</div><div style={s.confirmValue}>📍 {form.location}</div></div>
                <div style={s.confirmItem}><div style={s.confirmLabel}>Contact</div><div style={s.confirmValue}>{form.contactNumber || "—"}</div></div>
              </div>
              {form.bloodGroup && (
                <div style={s.compatBox}>
                  <div style={s.compatTitle}>Compatible blood groups also accepted:</div>
                  <div style={s.compatList}>
                    {compatible[form.bloodGroup]?.map(bg => (
                      <span key={bg} style={s.compatBadge}>{bg}</span>
                    ))}
                  </div>
                </div>
              )}
              {error && <div style={s.errorMsg}>❌ {error}</div>}
              <div style={{ display: "flex", gap: "10px" }}>
                <button style={s.btnOutline} onClick={() => setStep(1)}>← Edit</button>
                <button style={{ ...s.btnPrimary, flex: 1 }} onClick={handleSubmit} disabled={loading}>
                  {loading ? "🔍 Searching donors..." : "🚨 Send Emergency Request"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Result */}
        {step === 3 && result && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {result.donorsFound > 0 ? (
              <>
                <div style={s.successBanner}>
                  <div style={{ fontSize: "32px" }}>✅</div>
                  <div>
                    <div style={s.successTitle}>Donors found & notified!</div>
                    <div style={s.successSub}>{result.donorsFound} donor(s) in {form.location} have been notified</div>
                  </div>
                </div>
                <div style={s.sectionTitle}>NOTIFIED DONORS</div>
                {result.donors.map((donor, i) => (
                  <div key={donor._id} style={s.donorCard}>
                    <div style={{ ...s.avatar, background: getColor(donor.name) }}>{getInitials(donor.name)}</div>
                    <div style={s.donorInfo}>
                      <div style={s.donorName}>{donor.name} <span style={s.bloodBadge}>{donor.bloodGroup}</span></div>
                      <div style={s.donorMeta}>📍 {donor.location}</div>
                    </div>
                    <span style={{ ...s.badge, ...s.badgeGreen }}>Notified ✓</span>
                  </div>
                ))}
              </>
            ) : (
              <>
                <div style={s.noDonorBanner}>
                  <div style={{ fontSize: "32px" }}>😔</div>
                  <div>
                    <div style={s.noDonorTitle}>No donors available</div>
                    <div style={s.noDonorSub}>No {form.bloodGroup} donors found in {form.location} right now</div>
                  </div>
                </div>
                <div style={s.card}>
                  <div style={Object.assign({}, s.cardTitle, { marginBottom: "12px" })}>💡 What you can do now</div>
                  <div style={s.suggestion}>
                    <div style={s.suggIcon}>🩸</div>
                    <div><div style={s.suggTitle}>Try compatible blood groups</div>
                    <div style={s.suggSub}>{compatible[form.bloodGroup]?.join(", ")} can also be used</div></div>
                  </div>
                  <div style={s.suggestion}>
                    <div style={s.suggIcon}>📍</div>
                    <div><div style={s.suggTitle}>Try nearby cities</div>
                    <div style={s.suggSub}>Search donors in cities near {form.location}</div></div>
                  </div>
                  <div style={s.suggestion}>
                    <div style={s.suggIcon}>🏥</div>
                    <div><div style={s.suggTitle}>Contact blood banks directly</div>
                    <div style={s.suggSub}>Call your nearest government blood bank</div></div>
                  </div>
                  <div style={s.suggestion}>
                    <div style={s.suggIcon}>📞</div>
                    <div><div style={s.suggTitle}>National helpline</div>
                    <div style={s.suggSub}>Call 104 — Health helpline (India)</div></div>
                  </div>
                </div>
              </>
            )}
            <Link to="/dashboard">
              <button style={{ ...s.btnPrimary, marginTop: "16px" }}>← Back to Dashboard</button>
            </Link>
          </div>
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
  steps: { display: "flex", justifyContent: "center", alignItems: "center", padding: "20px 24px", gap: "8px", background: "white", borderBottom: "1px solid #f0e0e0" },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", flex: 1 },
  stepCircle: { width: "28px", height: "28px", borderRadius: "50%", background: "#f0e0e0", color: "#aaa", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700" },
  stepActive: { background: "#c0392b", color: "white" },
  stepDone: { background: "#1a7a3c", color: "white" },
  stepLabel: { fontSize: "11px", color: "#aaa", fontWeight: "600" },
  content: { padding: "20px", maxWidth: "480px", margin: "0 auto" },
  emergencyBanner: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" },
  bannerTitle: { fontSize: "15px", fontWeight: "700", color: "#c0392b" },
  bannerSub: { fontSize: "13px", color: "#a93226", marginTop: "2px" },
  card: { background: "white", borderRadius: "16px", padding: "20px", border: "1px solid #f0e0e0", boxShadow: "0 2px 16px rgba(192,57,43,0.08)", marginBottom: "16px" },
  cardHeader: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" },
  cardIcon: { width: "44px", height: "44px", borderRadius: "12px", background: "#fff0f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" },
  cardTitle: { fontSize: "16px", fontWeight: "700", color: "#2d2d2d" },
  cardSub: { fontSize: "13px", color: "#888", marginTop: "2px" },
  urgencyRow: { display: "flex", gap: "8px", marginBottom: "16px" },
  urgencyBtn: { flex: 1, padding: "8px", border: "1.5px solid #e8d5d5", borderRadius: "8px", background: "white", fontSize: "12px", fontWeight: "600", color: "#888", cursor: "pointer" },
  urgencyActive: { borderColor: "#c0392b", background: "#fff0f0", color: "#c0392b" },
  label: { display: "block", fontSize: "11px", fontWeight: "700", color: "#888", letterSpacing: "0.8px", marginBottom: "6px", textTransform: "uppercase" },
  inp: { width: "100%", padding: "11px 14px", border: "1.5px solid #e8d5d5", borderRadius: "10px", fontSize: "14px", color: "#2d2d2d", outline: "none", marginBottom: "14px", background: "white" },
  sel: { width: "100%", padding: "11px 14px", border: "1.5px solid #e8d5d5", borderRadius: "10px", fontSize: "14px", color: "#2d2d2d", outline: "none", marginBottom: "14px", background: "white" },
  btnPrimary: { width: "100%", padding: "13px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "600", cursor: "pointer" },
  btnOutline: { padding: "13px 20px", background: "white", color: "#c0392b", border: "1.5px solid #c0392b", borderRadius: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer" },
  errorMsg: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "8px", padding: "10px 14px", color: "#c0392b", fontSize: "13px", marginBottom: "14px" },
  confirmGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" },
  confirmItem: { background: "#fdf2f2", borderRadius: "10px", padding: "12px" },
  confirmLabel: { fontSize: "11px", color: "#aaa", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" },
  confirmValue: { fontSize: "14px", fontWeight: "600", color: "#2d2d2d" },
  bloodBadge: { background: "#fff0f0", color: "#c0392b", fontSize: "13px", fontWeight: "700", padding: "3px 10px", borderRadius: "6px", border: "1px solid #f0c0c0" },
  compatBox: { background: "#f0f8ff", border: "1px solid #c0d8f0", borderRadius: "10px", padding: "12px", marginBottom: "16px" },
  compatTitle: { fontSize: "12px", color: "#2980b9", fontWeight: "600", marginBottom: "8px" },
  compatList: { display: "flex", gap: "6px", flexWrap: "wrap" },
  compatBadge: { background: "#e0f0ff", color: "#1a5276", fontSize: "12px", fontWeight: "700", padding: "3px 10px", borderRadius: "6px" },
  successBanner: { background: "#e8f8ee", border: "1px solid #a8e6bc", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" },
  successTitle: { fontSize: "16px", fontWeight: "700", color: "#1a7a3c" },
  successSub: { fontSize: "13px", color: "#2ecc71", marginTop: "2px" },
  noDonorBanner: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "12px", padding: "16px", display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" },
  noDonorTitle: { fontSize: "16px", fontWeight: "700", color: "#c0392b" },
  noDonorSub: { fontSize: "13px", color: "#a93226", marginTop: "2px" },
  sectionTitle: { fontSize: "11px", fontWeight: "700", color: "#aaa", letterSpacing: "1px", marginBottom: "12px" },
  donorCard: { background: "white", borderRadius: "14px", padding: "14px", marginBottom: "10px", border: "1px solid #f0e0e0", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 1px 8px rgba(192,57,43,0.06)" },
  avatar: { width: "44px", height: "44px", borderRadius: "50%", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "700", flexShrink: 0 },
  donorInfo: { flex: 1 },
  donorName: { fontSize: "14px", fontWeight: "600", color: "#2d2d2d", display: "flex", alignItems: "center", gap: "8px" },
  donorMeta: { fontSize: "12px", color: "#888", marginTop: "3px" },
  badge: { padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", whiteSpace: "nowrap" },
  badgeGreen: { background: "#e8f8ee", color: "#1a7a3c" },
  suggestion: { display: "flex", alignItems: "flex-start", gap: "12px", padding: "12px 0", borderBottom: "1px solid #f5f0f0" },
  suggIcon: { fontSize: "22px", flexShrink: 0 },
  suggTitle: { fontSize: "14px", fontWeight: "600", color: "#2d2d2d" },
  suggSub: { fontSize: "12px", color: "#888", marginTop: "2px" },
};

export default EmergencyRequest;