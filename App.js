import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DonorList from "./pages/DonorList";
import RequestBlood from "./pages/RequestBlood";
import EmergencyRequest from "./pages/EmergencyRequest";
import DonorRequests from "./pages/DonorRequests";
import LiveTracking from "./pages/LiveTracking";
import { requestNotificationPermission } from "./utils/notify";
import { useNotifications } from "./utils/useNotifications";
import { Toast } from "./components/Toast";

function AppContent() {
  var user = JSON.parse(localStorage.getItem("user"));
  var token = localStorage.getItem("token");

  useEffect(function() {
    requestNotificationPermission();
  }, []);

  useNotifications(token, user);

  return (
    <div>
      <Toast />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/donors" element={user ? <DonorList /> : <Navigate to="/" />} />
        <Route path="/request" element={user ? <RequestBlood /> : <Navigate to="/" />} />
        <Route path="/emergency" element={user ? <EmergencyRequest /> : <Navigate to="/" />} />
        <Route path="/donor-requests" element={user ? <DonorRequests /> : <Navigate to="/" />} />
        <Route path="/track/:requestId" element={user ? <LiveTracking /> : <Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;