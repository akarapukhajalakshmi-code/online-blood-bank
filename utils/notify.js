export function requestNotificationPermission() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}

export function showNotification(title, body, icon) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    var n = new Notification(title, {
      body: body,
      icon: icon || "/favicon.ico",
      badge: "/favicon.ico",
      vibrate: [200, 100, 200],
    });
    n.onclick = function() {
      window.focus();
      n.close();
    };
    setTimeout(function() { n.close(); }, 6000);
  }
}