import React, { useState, useEffect } from "react";

var toastListeners = [];

export function showToast(message, type, duration) {
  toastListeners.forEach(function(fn) {
    fn({ message: message, type: type || "info", duration: duration || 4000 });
  });
}

export function Toast() {
  var [toasts, setToasts] = useState([]);

  useEffect(function() {
    function handleToast(toast) {
      var id = Date.now();
      setToasts(function(prev) { return [...prev, { ...toast, id: id }]; });
      setTimeout(function() {
        setToasts(function(prev) { return prev.filter(function(t) { return t.id !== id; }); });
      }, toast.duration || 4000);
    }
    toastListeners.push(handleToast);
    return function() {
      toastListeners = toastListeners.filter(function(fn) { return fn !== handleToast; });
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div style={s.container}>
      {toasts.map(function(toast) {
        var bg = toast.type === "success"
          ? "#1a7a3c"
          : toast.type === "error"
          ? "#c0392b"
          : toast.type === "warning"
          ? "#d35400"
          : "#2980b9";
        return (
          <div key={toast.id} style={Object.assign({}, s.toast, { background: bg })}>
            <div style={s.toastMsg}>{toast.message}</div>
          </div>
        );
      })}
    </div>
  );
}

var s = {
  container: {
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: 99999,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxWidth: "320px",
  },
  toast: {
    padding: "14px 18px",
    borderRadius: "12px",
    color: "white",
    fontSize: "14px",
    fontWeight: "500",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
    animation: "slideIn 0.3s ease",
  },
  toastMsg: { lineHeight: "1.5" },
};