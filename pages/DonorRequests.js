import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

function DonorRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState("list");
  const [eligibility, setEligibility] = useState({
    hadAlcohol: false, hasFever: false, isFasting: false,
    weight: "", lastDonationDate: "",
  });
  const [result, setResult] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`${API}/requests/donor/pending`, {
        headers: { Authorization: token },
      });
      setRequests(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleAccept = async () => {
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await axios.put(`${API}/requests/${selected._id}/accept`, {
          eligibility,
          donorLocation: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        }, { headers: { Authorization: token } });
        setResult(res.data);
        setStep("result");
      } catch (err) {
        setResult({ eligible: false, errors: err.response?.data?.errors || ["Something went wrong"] });
        setStep("result");
      }
      setLocLoading(false);
    }, () => {
      setResult({ eligible: false, errors: ["Location access denied. Please allow location."] });
      setStep("result");
      setLocLoading(false);
    });
  };

  const urgencyColor = { normal: "#1a7a3c", urgent: "#d35400", emergency: "#c0392b" };
  const urgencyBg = { normal: "#e8f8ee", urgent: "#fef3e8", emergency: "#fde8e8" };

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navBrand}>🩸 Blood Requests</span>
        <Link to="/dashboard"><button style={s.navBtn}>← Back</button></Link>
      </div>
      <div style={s.content}>

        {/* LIST */}
        {step === "list" && (
          <>
            {loading ? <div style={s.center}>Loading requests...</div>
            : requests.length === 0 ? (
              <div style={s.emptyState}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>🎉</div>
                <div style={s.emptyTitle}>No pending requests</div>
                <div style={s.emptySub}>You'll be notified when someone nearby needs blood</div>
              </div>
            ) : requests.map(req => (
              <div key={req._id} style={s.reqCard}>
                <div style={s.reqTop}>
                  <span style={{ ...s.urgencyBadge, background: urgencyBg[req.urgency], color: urgencyColor[req.urgency] }}>
                    {req.urgency === "emergency" ? "🔴" : req.urgency === "urgent" ? "🟡" : "🟢"} {req.urgency}
                  </span>
                  <span style={s.bloodBig}>{req.bloodGroup}</span>
                </div>
                <div style={s.reqInfo}>
                  <div style={s.reqRow}><span style={s.reqLabel}>Patient</span><span style={s.reqVal}>{req.patientName || "—"}</span></div>
                  <div style={s.reqRow}><span style={s.reqLabel}>Hospital</span><span style={s.reqVal}>{req.hospital || "—"}</span></div>
                  <div style={s.reqRow}><span style={s.reqLabel}>City</span><span style={s.reqVal}>📍 {req.location}</span></div>
                  <div style={s.reqRow}><span style={s.reqLabel}>Contact</span><span style={s.reqVal}>{req.contactNumber || "—"}</span></div>
                  {req.message && <div style={s.reqRow}><span style={s.reqLabel}>Note</span><span style={s.reqVal}>{req.message}</span></div>}
                </div>
                <button style={s.btnAccept} onClick={() => { setSelected(req); setStep("eligibility"); }}>
                  I can donate →
                </button>
              </div>
            ))}
          </>
        )}

        {/* ELIGIBILITY CHECK */}
        {step === "eligibility" && selected && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={s.eligHeader}>
              <div style={{ fontSize: "32px" }}>📋</div>
              <div>
                <div style={s.eligTitle}>Eligibility check</div>
                <div style={s.eligSub}>Please answer honestly — this ensures donor & patient safety</div>
              </div>
            </div>

            <div style={s.card}>
              <div style={s.question}>
                <div style={s.qText}>🍺 Did you consume alcohol in the last 24 hours?</div>
                <div style={s.yesno}>
                  <button style={{ ...s.ynBtn, ...(eligibility.hadAlcohol === true ? s.ynBtnRed : {}) }}
                    onClick={() => setEligibility({ ...eligibility, hadAlcohol: true })}>Yes</button>
                  <button style={{ ...s.ynBtn, ...(eligibility.hadAlcohol === false ? s.ynBtnGreen : {}) }}
                    onClick={() => setEligibility({ ...eligibility, hadAlcohol: false })}>No</button>
                </div>
              </div>
              <div style={s.divider} />
              <div style={s.question}>
                <div style={s.qText}>🤒 Do you currently have fever, cold or any illness?</div>
                <div style={s.yesno}>
                  <button style={{ ...s.ynBtn, ...(eligibility.hasFever === true ? s.ynBtnRed : {}) }}
                    onClick={() => setEligibility({ ...eligibility, hasFever: true })}>Yes</button>
                  <button style={{ ...s.ynBtn, ...(eligibility.hasFever === false ? s.ynBtnGreen : {}) }}
                    onClick={() => setEligibility({ ...eligibility, hasFever: false })}>No</button>
                </div>
              </div>
              <div style={s.divider} />
              <div style={s.question}>
                <div style={s.qText}>🍽️ Are you currently fasting or haven't eaten in 4+ hours?</div>
                <div style={s.yesno}>
                  <button style={{ ...s.ynBtn, ...(eligibility.isFasting === true ? s.ynBtnRed : {}) }}
                    onClick={() => setEligibility({ ...eligibility, isFasting: true })}>Yes</button>
                  <button style={{ ...s.ynBtn, ...(eligibility.isFasting === false ? s.ynBtnGreen : {}) }}
                    onClick={() => setEligibility({ ...eligibility, isFasting: false })}>No</button>
                </div>
              </div>
              <div style={s.divider} />
              <div style={s.question}>
                <div style={s.qText}>⚖️ What is your current weight? (kg)</div>
                <input style={s.smallInp} type="number" placeholder="e.g. 65"
                  onChange={(e) => setEligibility({ ...eligibility, weight: Number(e.target.value) })} />
              </div>
              <div style={s.divider} />
              <div style={s.question}>
                <div style={s.qText}>🩸 When did you last donate blood?</div>
                <input style={s.smallInp} type="date"
                  onChange={(e) => setEligibility({ ...eligibility, lastDonationDate: e.target.value })} />
                <div style={s.qHint}>Minimum 90 days gap required between donations</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button style={s.btnOutline} onClick={() => setStep("list")}>← Back</button>
              <button style={{ ...s.btnAccept, flex: 1 }} onClick={handleAccept} disabled={locLoading}>
                {locLoading ? "Checking eligibility..." : "Submit & Accept Request"}
              </button>
            </div>
          </div>
        )}

        {/* RESULT */}
        {step === "result" && result && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {result.eligible ? (
              <>
                <div style={s.successBanner}>
                  <div style={{ fontSize: "32px" }}>✅</div>
                  <div>
                    <div style={s.successTitle}>You're eligible! Request accepted.</div>
                    <div style={s.successSub}>Head to the hospital now. The receiver has been notified.</div>
                  </div>
                </div>
                <button style={s.btnAccept}
                  onClick={() => navigate(`/track/${result.request._id}`)}>
                  📍 Open Live Tracking
                </button>
              </>
            ) : (
              <>
                <div style={s.failBanner}>
                  <div style={{ fontSize: "32px" }}>❌</div>
                  <div>
                    <div style={s.failTitle}>Not eligible right now</div>
                    <div style={s.failSub}>Based on your answers, you cannot donate at this time</div>
                  </div>
                </div>
                <div style={s.card}>
                  {result.errors?.map((e, i) => (
                    <div key={i} style={s.errorItem}>⚠️ {e}</div>
                  ))}
                </div>
                <div style={s.card}>
                  <div style={s.cardTitle}>💙 Thank you for your honesty</div>
                  <div style={Object.assign({}, s.cardTitle, { marginBottom: "12px" })}>
                    Your health matters too. You can donate again once these conditions are resolved.
                    Other donors have been notified for this request.
                  </div>
                </div>
                <button style={s.btnOutline} onClick={() => setStep("list")}>← Back to requests</button>
              </>
            )}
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
  content: { padding: "20px", maxWidth: "480px", margin: "0 auto" },
  center: { textAlign: "center", padding: "40px", color: "#888" },
  emptyState: { textAlign: "center", padding: "60px 20px" },
  emptyTitle: { fontSize: "18px", fontWeight: "700", color: "#2d2d2d", marginBottom: "8px" },
  emptySub: { fontSize: "14px", color: "#888" },
  reqCard: { background: "white", borderRadius: "16px", padding: "18px", marginBottom: "14px", border: "1px solid #f0e0e0", boxShadow: "0 2px 12px rgba(192,57,43,0.08)" },
  reqTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" },
  urgencyBadge: { padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" },
  bloodBig: { fontSize: "22px", fontWeight: "800", color: "#c0392b", background: "#fff0f0", padding: "4px 14px", borderRadius: "10px", border: "1px solid #f0c0c0" },
  reqInfo: { marginBottom: "14px" },
  reqRow: { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #fdf0f0" },
  reqLabel: { fontSize: "12px", color: "#aaa", fontWeight: "600" },
  reqVal: { fontSize: "13px", color: "#2d2d2d", fontWeight: "500" },
  btnAccept: { width: "100%", padding: "13px", background: "#c0392b", color: "white", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: "600", cursor: "pointer" },
  btnOutline: { padding: "13px 20px", background: "white", color: "#c0392b", border: "1.5px solid #c0392b", borderRadius: "10px", fontSize: "14px", fontWeight: "600", cursor: "pointer" },
  eligHeader: { display: "flex", gap: "14px", alignItems: "center", background: "#fff0f0", border: "1px solid #f0c0c0", borderRadius: "12px", padding: "16px", marginBottom: "16px" },
  eligTitle: { fontSize: "16px", fontWeight: "700", color: "#c0392b" },
  eligSub: { fontSize: "12px", color: "#a93226", marginTop: "2px" },
  card: { background: "white", borderRadius: "16px", padding: "20px", border: "1px solid #f0e0e0", boxShadow: "0 2px 12px rgba(192,57,43,0.06)", marginBottom: "16px" },
  cardTitle: { fontSize: "15px", fontWeight: "700", color: "#2d2d2d" },
  question: { paddingBottom: "4px" },
  qText: { fontSize: "14px", color: "#2d2d2d", fontWeight: "500", marginBottom: "10px" },
  qHint: { fontSize: "12px", color: "#aaa", marginTop: "4px" },
  yesno: { display: "flex", gap: "8px" },
  ynBtn: { flex: 1, padding: "10px", border: "1.5px solid #e8d5d5", borderRadius: "8px", background: "white", fontSize: "14px", fontWeight: "600", color: "#888", cursor: "pointer" },
  ynBtnRed: { borderColor: "#c0392b", background: "#fff0f0", color: "#c0392b" },
  ynBtnGreen: { borderColor: "#1a7a3c", background: "#e8f8ee", color: "#1a7a3c" },
  smallInp: { width: "100%", padding: "10px 14px", border: "1.5px solid #e8d5d5", borderRadius: "8px", fontSize: "14px", outline: "none", marginTop: "4px" },
  divider: { height: "1px", background: "#fdf0f0", margin: "14px 0" },
  successBanner: { background: "#e8f8ee", border: "1px solid #a8e6bc", borderRadius: "12px", padding: "16px", display: "flex", gap: "14px", alignItems: "center", marginBottom: "16px" },
  successTitle: { fontSize: "16px", fontWeight: "700", color: "#1a7a3c" },
  successSub: { fontSize: "13px", color: "#27ae60", marginTop: "2px" },
  failBanner: { background: "#fde8e8", border: "1px solid #f0c0c0", borderRadius: "12px", padding: "16px", display: "flex", gap: "14px", alignItems: "center", marginBottom: "16px" },
  failTitle: { fontSize: "16px", fontWeight: "700", color: "#c0392b" },
  failSub: { fontSize: "13px", color: "#a93226", marginTop: "2px" },
  errorItem: { fontSize: "14px", color: "#c0392b", padding: "8px 0", borderBottom: "1px solid #fdf0f0" },
};

export default DonorRequests;
