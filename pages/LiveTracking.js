import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import "leaflet/dist/leaflet.css";

const API = "http://localhost:5000/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const donorMapIcon = new L.DivIcon({
  html: '<div style="background:#c0392b;width:44px;height:44px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 12px rgba(0,0,0,0.35)">🩸</div>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  className: "",
});

const hospitalMapIcon = new L.DivIcon({
  html: '<div style="background:#1a73e8;width:44px;height:44px;border-radius:10px;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 12px rgba(0,0,0,0.35)">🏥</div>',
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  className: "",
});

const receiverMapIcon = new L.DivIcon({
  html: '<div style="background:#8e44ad;width:44px;height:44px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 4px 12px rgba(0,0,0,0.35)">👤</div>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  className: "",
});

function FitBounds(props) {
  var map = useMap();
  useEffect(function() {
    if (props.positions && props.positions.length >= 2) {
      try {
        map.fitBounds(props.positions, { padding: [60, 60] });
      } catch (e) {
        console.error(e);
      }
    }
  }, [props.positions]);
  return null;
}

function LiveTracking() {
  var params = useParams();
  var requestId = params.requestId;
  var token = localStorage.getItem("token");
  var userStr = localStorage.getItem("user");
  var user = userStr ? JSON.parse(userStr) : null;
  var isDonor = user && user.role === "donor";

  var [request, setRequest] = useState(null);
  var [donorPos, setDonorPos] = useState(null);
  var [receiverPos, setReceiverPos] = useState(null);
  var [hospitalPos, setHospitalPos] = useState(null);
  var [donorRoute, setDonorRoute] = useState([]);
  var [receiverRoute, setReceiverRoute] = useState([]);
  var [steps, setSteps] = useState([]);
  var [currentStep, setCurrentStep] = useState(0);
  var [distance, setDistance] = useState(null);
  var [duration, setDuration] = useState(null);
  var [pageStatus, setPageStatus] = useState("loading");
  var [showSteps, setShowSteps] = useState(false);
  var [mapKey, setMapKey] = useState(1);
  var intervalRef = useRef(null);

  useEffect(function() {
    doFetchRequest();
    doUpdateLocation();
    intervalRef.current = setInterval(function() {
      doUpdateLocation();
      doFetchRequest();
    }, 5000);
    return function() {
      clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(function() {
    if (donorPos && hospitalPos) {
      doFetchRoute(donorPos, hospitalPos, "donor");
    }
  }, [donorPos, hospitalPos]);

  useEffect(function() {
    if (receiverPos && hospitalPos) {
      doFetchRoute(receiverPos, hospitalPos, "receiver");
    }
  }, [receiverPos, hospitalPos]);

  function doFetchRequest() {
    axios
      .get(API + "/requests/" + requestId, {
        headers: { Authorization: token },
      })
      .then(function(res) {
        var data = res.data;
        setRequest(data);
        if (data.donorLocation && data.donorLocation.lat) {
          setDonorPos([data.donorLocation.lat, data.donorLocation.lng]);
        }
        if (data.receiverLocation && data.receiverLocation.lat) {
          setReceiverPos([data.receiverLocation.lat, data.receiverLocation.lng]);
        }
        if (data.hospital && data.location) {
          geocodeHospital(data.hospital + " " + data.location);
        }
        setPageStatus("ready");
      })
      .catch(function(err) {
        console.error(err);
        setPageStatus("ready");
      });
  }

  function geocodeHospital(hospitalName) {
    var url =
      "https://nominatim.openstreetmap.org/search?format=json&q=" +
      encodeURIComponent(hospitalName) +
      "&limit=1";
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(results) {
        if (results && results.length > 0) {
          var lat = parseFloat(results[0].lat);
          var lon = parseFloat(results[0].lon);
          setHospitalPos([lat, lon]);
        }
      })
      .catch(function(err) { console.error("Geocode error:", err); });
  }

  function doUpdateLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lng = pos.coords.longitude;
        var type = isDonor ? "donor" : "receiver";
        if (type === "donor") {
          setDonorPos([lat, lng]);
        } else {
          setReceiverPos([lat, lng]);
        }
        axios
          .put(
            API + "/requests/" + requestId + "/location",
            { lat: lat, lng: lng, type: type },
            { headers: { Authorization: token } }
          )
          .catch(function(err) { console.error(err); });
      },
      function(err) { console.error("Location error:", err); }
    );
  }

  function doFetchRoute(from, to, type) {
    var url =
      "https://router.project-osrm.org/route/v1/driving/" +
      from[1] + "," + from[0] + ";" +
      to[1] + "," + to[0] +
      "?overview=full&geometries=geojson&steps=true";

    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (data.routes && data.routes.length > 0) {
          var r = data.routes[0];
          var coords = r.geometry.coordinates.map(function(c) {
            return [c[1], c[0]];
          });
          if (type === "donor") {
            setDonorRoute(coords);
            setDistance((r.distance / 1000).toFixed(1));
            setDuration(Math.ceil(r.duration / 60));
            var allSteps = r.legs[0].steps.map(function(step) {
              return {
                instruction: step.maneuver.type,
                name: step.name || "Continue",
                distance: (step.distance / 1000).toFixed(2),
                modifier: step.maneuver.modifier || "",
              };
            });
            setSteps(allSteps);
          } else {
            setReceiverRoute(coords);
          }
        }
      })
      .catch(function(err) {
        console.error("Route error:", err);
      });
  }

  function getArrow(instruction, modifier) {
    if (instruction === "turn") {
      if (modifier === "left") return "↰";
      if (modifier === "right") return "↱";
      if (modifier === "slight left") return "↖";
      if (modifier === "slight right") return "↗";
      if (modifier === "sharp left") return "⟵";
      if (modifier === "sharp right") return "⟶";
    }
    if (instruction === "roundabout") return "⟳";
    if (instruction === "arrive") return "🏥";
    if (instruction === "depart") return "🩸";
    return "↑";
  }

  function openGoogleMaps() {
    if (!hospitalPos) return;
    var url =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      hospitalPos[0] + "," + hospitalPos[1] +
      "&travelmode=driving";
    window.open(url, "_blank");
  }

  function callPatient() {
    if (!request || !request.contactNumber) return;
    window.location.href = "tel:" + request.contactNumber;
  }

  function prevStep() { setCurrentStep(Math.max(0, currentStep - 1)); }
  function nextStep() { setCurrentStep(Math.min(steps.length - 1, currentStep + 1)); }

  if (pageStatus === "loading") {
    return (
      <div style={s.loadingPage}>
        <div style={{ fontSize: "52px", marginBottom: "16px" }}>🩸</div>
        <div style={{ fontSize: "16px", color: "#888" }}>Setting up live tracking...</div>
        <div style={{ fontSize: "13px", color: "#bbb", marginTop: "8px" }}>
          Please allow location access when prompted
        </div>
      </div>
    );
  }

  var allPositions = [];
  if (donorPos) allPositions.push(donorPos);
  if (receiverPos) allPositions.push(receiverPos);
  if (hospitalPos) allPositions.push(hospitalPos);

  var mapCenter = hospitalPos
    ? hospitalPos
    : donorPos
    ? donorPos
    : receiverPos
    ? receiverPos
    : [13.0827, 80.2707];

  var donorName = request && request.acceptedDonor ? request.acceptedDonor.name : "Waiting...";
  var donorBlood = request && request.acceptedDonor ? request.acceptedDonor.bloodGroup : "";
  var hospitalName = request ? request.hospital || "Hospital" : "Hospital";
  var reqLocation = request ? request.location : "";
  var reqBlood = request ? request.bloodGroup : "";
  var reqUrgency = request ? request.urgency : "";
  var reqContact = request ? request.contactNumber : "";
  var reqStatus = request ? request.status : "";
  var donorAccepted = request && request.acceptedDonor;
  var currentStepObj = steps.length > 0 ? steps[currentStep] : null;

  return (
    <div style={s.page}>

      <div style={s.nav}>
        <span style={s.navBrand}>📍 Live Tracking</span>
        <div style={s.navRight}>
          {steps.length > 0 && isDonor && (
            <button
              style={s.navBtn}
              onClick={function() { setShowSteps(!showSteps); }}
            >
              {showSteps ? "🗺️ Map" : "📋 Steps"}
            </button>
          )}
          <Link to="/dashboard">
            <button style={s.navBtn}>✕ Exit</button>
          </Link>
        </div>
      </div>

      <div style={s.statusStrip}>
        <div style={s.statusLeft}>
          <div style={reqStatus === "approved" ? s.statusDotGreen : s.statusDotOrange} />
          <div>
            <div style={s.statusTitle}>
              {reqStatus === "approved"
                ? isDonor ? "Head to hospital now!" : "Donor is on the way!"
                : "Waiting for donor to accept..."}
            </div>
            <div style={s.statusSub}>
              {hospitalPos ? "Hospital location found on map" : "Locating hospital..."}
              {" • Updates every 5s"}
            </div>
          </div>
        </div>
        {distance && duration ? (
          <div style={s.etaBox}>
            <div style={s.etaNum}>{duration}</div>
            <div style={s.etaMin}>min</div>
            <div style={s.etaKm}>{distance} km</div>
          </div>
        ) : null}
      </div>

      <div style={s.legendRow}>
        <div style={s.legendItem}>
          <div style={s.legendDot1} />
          <span style={s.legendText}>🩸 Donor</span>
        </div>
        <div style={s.legendItem}>
          <div style={s.legendDot2} />
          <span style={s.legendText}>👤 You</span>
        </div>
        <div style={s.legendItem}>
          <div style={s.legendDot3} />
          <span style={s.legendText}>🏥 Hospital</span>
        </div>
        <div style={s.legendItem}>
          <div style={s.legendLine1} />
          <span style={s.legendText}>Donor path</span>
        </div>
        {!isDonor && (
          <div style={s.legendItem}>
            <div style={s.legendLine2} />
            <span style={s.legendText}>Your path</span>
          </div>
        )}
      </div>

      {currentStepObj && isDonor && !showSteps ? (
        <div style={s.stepBanner}>
          <div style={s.stepArrow}>
            {getArrow(currentStepObj.instruction, currentStepObj.modifier)}
          </div>
          <div style={s.stepInfo}>
            <div style={s.stepName}>{currentStepObj.name}</div>
            <div style={s.stepDist}>In {currentStepObj.distance} km</div>
          </div>
          <div style={s.stepNavRow}>
            <button style={s.stepNavBtn} onClick={prevStep}>‹</button>
            <span style={s.stepCount}>{currentStep + 1}/{steps.length}</span>
            <button style={s.stepNavBtn} onClick={nextStep}>›</button>
          </div>
        </div>
      ) : null}

      {!showSteps ? (
        <div style={s.mapWrap}>
          <MapContainer
            key={mapKey}
            center={mapCenter}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="© OpenStreetMap contributors"
            />

            {allPositions.length >= 2 ? (
              <FitBounds positions={allPositions} />
            ) : null}

            {donorPos ? (
              <Marker position={donorPos} icon={donorMapIcon}>
                <Popup>
                  <div style={{ textAlign: "center" }}>
                    <strong>🩸 Donor</strong><br />
                    {donorName}<br />
                    {"Blood: " + donorBlood}<br />
                    <span style={{ color: "#1a7a3c", fontWeight: "bold" }}>
                      {distance ? distance + " km from hospital" : ""}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ) : null}

            {receiverPos ? (
              <Marker position={receiverPos} icon={receiverMapIcon}>
                <Popup>
                  <div style={{ textAlign: "center" }}>
                    <strong>👤 {isDonor ? "Patient / Receiver" : "Your Location"}</strong><br />
                    {reqLocation}
                  </div>
                </Popup>
              </Marker>
            ) : null}

            {hospitalPos ? (
              <Marker position={hospitalPos} icon={hospitalMapIcon}>
                <Popup>
                  <div style={{ textAlign: "center" }}>
                    <strong>{"🏥 " + hospitalName}</strong><br />
                    {reqLocation}<br />
                    {"Needs: " + reqBlood}<br />
                    <span style={{ color: "#c0392b", fontWeight: "bold" }}>
                      {reqUrgency}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ) : null}

            {donorRoute.length > 1 ? (
              <Polyline
                positions={donorRoute}
                color="#c0392b"
                weight={5}
                opacity={0.9}
                dashArray={isDonor ? null : "8 6"}
              />
            ) : null}

            {receiverRoute.length > 1 && !isDonor ? (
              <Polyline
                positions={receiverRoute}
                color="#8e44ad"
                weight={4}
                opacity={0.7}
                dashArray="10 8"
              />
            ) : null}

          </MapContainer>
        </div>
      ) : null}

      {showSteps && isDonor ? (
        <div style={s.stepsContainer}>
          <div style={s.stepsHeader}>
            Turn-by-turn directions to {hospitalName}
          </div>
          {steps.map(function(step, i) {
            var rowStyle = i === currentStep
              ? Object.assign({}, s.stepRow, s.stepRowActive)
              : s.stepRow;
            return (
              <div
                key={i}
                style={rowStyle}
                onClick={function() { setCurrentStep(i); }}
              >
                <div style={s.stepRowArrow}>
                  {getArrow(step.instruction, step.modifier)}
                </div>
                <div style={s.stepRowInfo}>
                  <div style={s.stepRowName}>{step.name || "Continue straight"}</div>
                  <div style={s.stepRowDist}>{step.distance} km</div>
                </div>
                {i === currentStep ? (
                  <div style={s.stepRowCurrent}>◀ Now</div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      <div style={s.bottomSection}>

        <div style={s.infoCard}>
          <div style={s.infoIcon}>🩸</div>
          <div style={s.infoBody}>
            <div style={s.infoTitle}>{donorName}</div>
            <div style={s.infoSub}>
              {"Donor" +
                (donorBlood ? " • " + donorBlood : "") +
                (donorPos ? " • 🟢 Live location" : " • ⚪ Location pending")}
            </div>
          </div>
          <span style={donorAccepted
            ? Object.assign({}, s.pill, s.pillGreen)
            : Object.assign({}, s.pill, s.pillGray)}>
            {donorAccepted ? "On way ✓" : "Pending"}
          </span>
        </div>

        <div style={s.infoCard}>
          <div style={s.infoIcon}>🏥</div>
          <div style={s.infoBody}>
            <div style={s.infoTitle}>{hospitalName}</div>
            <div style={s.infoSub}>
              {reqLocation + " • Needs " + reqBlood}
              {hospitalPos ? " • 🟢 Found on map" : " • ⚪ Locating..."}
            </div>
          </div>
          <span style={Object.assign({}, s.pill, s.pillRed)}>{reqUrgency}</span>
        </div>

        {distance && duration ? (
          <div style={s.etaCard}>
            <div style={s.etaCardItem}>
              <div style={s.etaCardNum}>{duration}</div>
              <div style={s.etaCardLabel}>min ETA</div>
            </div>
            <div style={s.etaCardDivider} />
            <div style={s.etaCardItem}>
              <div style={s.etaCardNum}>{distance}</div>
              <div style={s.etaCardLabel}>km away</div>
            </div>
            <div style={s.etaCardDivider} />
            <div style={s.etaCardItem}>
              <div style={s.etaCardNum}>{steps.length}</div>
              <div style={s.etaCardLabel}>turns</div>
            </div>
          </div>
        ) : null}

        {isDonor && hospitalPos ? (
          <button style={s.mapsBtn} onClick={openGoogleMaps}>
            🗺️ Open Google Maps — Navigate to Hospital
          </button>
        ) : null}

        {reqContact ? (
          <button style={s.callBtn} onClick={callPatient}>
            {"📞 Call Patient — " + reqContact}
          </button>
        ) : null}

      </div>
    </div>
  );
}

const s = {
  loadingPage: { textAlign: "center", padding: "80px 20px", background: "#fdf2f2", minHeight: "100vh" },
  page: { minHeight: "100vh", background: "#fdf2f2" },
  nav: { background: "#c0392b", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  navBrand: { color: "white", fontSize: "18px", fontWeight: "700" },
  navRight: { display: "flex", gap: "8px" },
  navBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "white", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", cursor: "pointer" },
  statusStrip: { background: "white", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f0e0e0" },
  statusLeft: { display: "flex", alignItems: "center", gap: "10px" },
  statusDotGreen: { width: "12px", height: "12px", borderRadius: "50%", background: "#27ae60", flexShrink: 0 },
  statusDotOrange: { width: "12px", height: "12px", borderRadius: "50%", background: "#e67e22", flexShrink: 0 },
  statusTitle: { fontSize: "14px", fontWeight: "700", color: "#2d2d2d" },
  statusSub: { fontSize: "11px", color: "#aaa", marginTop: "2px" },
  etaBox: { background: "#c0392b", borderRadius: "12px", padding: "8px 14px", textAlign: "center" },
  etaNum: { fontSize: "22px", fontWeight: "800", color: "white", lineHeight: 1 },
  etaMin: { fontSize: "10px", color: "rgba(255,255,255,0.8)" },
  etaKm: { fontSize: "11px", color: "rgba(255,255,255,0.8)", marginTop: "2px" },
  legendRow: { background: "white", padding: "8px 16px", display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap", borderBottom: "1px solid #f0e0e0" },
  legendItem: { display: "flex", alignItems: "center", gap: "5px" },
  legendDot1: { width: "12px", height: "12px", borderRadius: "50%", background: "#c0392b" },
  legendDot2: { width: "12px", height: "12px", borderRadius: "50%", background: "#8e44ad" },
  legendDot3: { width: "12px", height: "12px", borderRadius: "6px", background: "#1a73e8" },
  legendLine1: { width: "20px", height: "3px", background: "#c0392b", borderRadius: "2px" },
  legendLine2: { width: "20px", height: "3px", background: "#8e44ad", borderRadius: "2px", borderTop: "3px dashed #8e44ad" },
  legendText: { fontSize: "11px", color: "#666" },
  stepBanner: { background: "#c0392b", padding: "12px 20px", display: "flex", alignItems: "center", gap: "14px" },
  stepArrow: { fontSize: "28px", color: "white", flexShrink: 0, width: "36px", textAlign: "center" },
  stepInfo: { flex: 1 },
  stepName: { fontSize: "15px", fontWeight: "700", color: "white" },
  stepDist: { fontSize: "12px", color: "rgba(255,255,255,0.75)", marginTop: "2px" },
  stepNavRow: { display: "flex", alignItems: "center", gap: "6px" },
  stepNavBtn: { background: "rgba(255,255,255,0.2)", border: "none", color: "white", width: "28px", height: "28px", borderRadius: "50%", fontSize: "16px", cursor: "pointer" },
  stepCount: { fontSize: "12px", color: "rgba(255,255,255,0.8)", minWidth: "36px", textAlign: "center" },
  mapWrap: { height: "50vh" },
  stepsContainer: { background: "white", maxHeight: "55vh", overflowY: "auto", borderBottom: "1px solid #f0e0e0" },
  stepsHeader: { padding: "14px 20px", fontSize: "13px", fontWeight: "700", color: "#888", textTransform: "uppercase", letterSpacing: "0.8px", borderBottom: "1px solid #f0e0e0", background: "#fdf2f2" },
  stepRow: { display: "flex", alignItems: "center", gap: "14px", padding: "14px 20px", borderBottom: "1px solid #fdf0f0", cursor: "pointer" },
  stepRowActive: { background: "#fff0f0", borderLeft: "3px solid #c0392b" },
  stepRowArrow: { fontSize: "22px", width: "30px", textAlign: "center", flexShrink: 0 },
  stepRowInfo: { flex: 1 },
  stepRowName: { fontSize: "14px", fontWeight: "600", color: "#2d2d2d" },
  stepRowDist: { fontSize: "12px", color: "#888", marginTop: "2px" },
  stepRowCurrent: { fontSize: "11px", color: "#c0392b", fontWeight: "700" },
  bottomSection: { padding: "14px 20px", maxWidth: "520px", margin: "0 auto" },
  infoCard: { background: "white", borderRadius: "14px", padding: "14px 16px", marginBottom: "10px", border: "1px solid #f0e0e0", display: "flex", alignItems: "center", gap: "12px", boxShadow: "0 1px 8px rgba(192,57,43,0.06)" },
  infoIcon: { fontSize: "26px", flexShrink: 0 },
  infoBody: { flex: 1 },
  infoTitle: { fontSize: "15px", fontWeight: "700", color: "#2d2d2d" },
  infoSub: { fontSize: "12px", color: "#888", marginTop: "2px" },
  pill: { padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", whiteSpace: "nowrap" },
  pillGreen: { background: "#e8f8ee", color: "#1a7a3c" },
  pillGray: { background: "#f0f0f0", color: "#888" },
  pillRed: { background: "#fde8e8", color: "#c0392b" },
  etaCard: { background: "white", borderRadius: "14px", padding: "16px", marginBottom: "10px", border: "1px solid #f0e0e0", display: "flex", alignItems: "center", justifyContent: "space-around" },
  etaCardItem: { textAlign: "center" },
  etaCardNum: { fontSize: "22px", fontWeight: "800", color: "#c0392b" },
  etaCardLabel: { fontSize: "11px", color: "#888", marginTop: "2px" },
  etaCardDivider: { width: "1px", height: "36px", background: "#f0e0e0" },
  mapsBtn: { width: "100%", padding: "14px", background: "#1a73e8", color: "white", border: "none", borderRadius: "12px", fontSize: "15px", fontWeight: "600", cursor: "pointer", marginBottom: "10px", display: "block" },
  callBtn: { width: "100%", padding: "14px", background: "#c0392b", color: "white", border: "none", borderRadius: "12px", fontSize: "15px", fontWeight: "600", cursor: "pointer", display: "block" },
};

export default LiveTracking;