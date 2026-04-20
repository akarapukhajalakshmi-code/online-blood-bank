import { useEffect, useRef } from "react";
import axios from "axios";
import { showNotification } from "./notify";

var API = "http://localhost:5000/api";

export function useNotifications(token, user) {
  var prevStatusRef = useRef({});
  var prevDonorPosRef = useRef(null);

  useEffect(function() {
    if (!token || !user) return;

    var interval = setInterval(function() {
      checkNotifications();
    }, 6000);

    return function() { clearInterval(interval); };
  }, [token, user]);

  function checkNotifications() {
    if (!user) return;

    if (user.role === "receiver") {
      checkReceiverNotifications();
    }

    if (user.role === "donor") {
      checkDonorNotifications();
    }
  }

  function checkReceiverNotifications() {
    axios
      .get(API + "/requests/my", { headers: { Authorization: token } })
      .then(function(res) {
        var requests = res.data;
        requests.forEach(function(req) {
          var prevStatus = prevStatusRef.current[req._id];

          // New request created
          if (!prevStatus && req.status === "pending") {
            showNotification(
              "🩸 Blood Request Sent!",
              "Your request for " + req.bloodGroup + " blood has been sent to donors in " + req.location,
              "/favicon.ico"
            );
          }

          // Donor just accepted
          if (prevStatus === "pending" && req.status === "approved") {
            showNotification(
              "✅ Donor Found! They are on the way!",
              (req.acceptedDonor ? req.acceptedDonor.name : "A donor") +
                " has accepted your request and is heading to " +
                (req.hospital || req.location),
              "/favicon.ico"
            );
          }

          // Donor location updated — notify receiver
          if (req.status === "approved" && req.donorLocation && req.donorLocation.lat) {
            var newLat = req.donorLocation.lat;
            var prevLat = prevDonorPosRef.current;
            if (prevLat && Math.abs(newLat - prevLat) > 0.001) {
              showNotification(
                "📍 Donor Location Updated",
                (req.acceptedDonor ? req.acceptedDonor.name : "Your donor") +
                  " is moving towards " +
                  (req.hospital || req.location) +
                  ". Check the map!",
                "/favicon.ico"
              );
            }
            prevDonorPosRef.current = newLat;
          }

          // Request completed
          if (prevStatus === "approved" && req.status === "completed") {
            showNotification(
              "💉 Donation Completed!",
              "The blood donation has been completed. Thank you!",
              "/favicon.ico"
            );
          }

          prevStatusRef.current[req._id] = req.status;
        });
      })
      .catch(function(err) { console.error(err); });
  }

  function checkDonorNotifications() {
    axios
      .get(API + "/requests/donor/pending", { headers: { Authorization: token } })
      .then(function(res) {
        var requests = res.data;
        var prevCount = prevStatusRef.current["donorPendingCount"] || 0;
        var newCount = requests.length;

        if (newCount > prevCount) {
          var diff = newCount - prevCount;
          requests.slice(0, diff).forEach(function(req) {
            var urgencyEmoji = req.urgency === "emergency" ? "🚨" : req.urgency === "urgent" ? "🟡" : "🟢";
            showNotification(
              urgencyEmoji + " New Blood Request!",
              req.bloodGroup + " blood needed at " +
                (req.hospital || req.location) +
                " — Patient: " + (req.patientName || "Unknown"),
              "/favicon.ico"
            );
          });
        }

        prevStatusRef.current["donorPendingCount"] = newCount;
      })
      .catch(function(err) { console.error(err); });
  }
}