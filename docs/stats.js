// Anonymous website statistics for pircis.fisheggs.au.
//
// Counts page visits only, so we know how many people reach the site. It is
// privacy-respecting: no accounts, no cookies, no advertising, no personal
// data. A random id is kept only in this browser's localStorage (the web
// stand-in for an app's install id), the only identifier sent; the shared
// Fisheggs stats service (https://stats.fisheggs.au) adds the country from the
// connection and no finer location, and keeps no IP address. Do Not Track and
// Global Privacy Control are honoured: with either on, nothing is sent.
//
// This is the WEBSITE only. The pIRCIS app and the in-browser interpreter
// collect nothing (see privacy.html).
(function () {
  "use strict";
  var APP = "pircis";
  var ENDPOINT = "https://stats.fisheggs.au/e";

  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" ||
      navigator.msDoNotTrack === "1" || navigator.globalPrivacyControl === true) return;

  var KEY = "fe.stats.install", id, fresh = false;
  try {
    id = localStorage.getItem(KEY);
    if (!id) { id = uuid(); localStorage.setItem(KEY, id); fresh = true; }
  } catch (e) { return; }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }
  function send(events) {
    try {
      fetch(ENDPOINT, {
        method: "POST", mode: "cors", keepalive: true,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          app: APP, install: id, platform: "web",
          locale: navigator.language || "", tz: -new Date().getTimezoneOffset(),
          events: events,
        }),
      });
    } catch (e) { /* statistics never get in the way */ }
  }
  function page() {
    var p = location.pathname.replace(/\/+$/, "") || "/";
    if (p === "/" || p === "/index.html") return "home";
    return (p.replace(/^\//, "").replace(/\.html$/, "").replace(/[^\w.:/-]/g, "-").slice(0, 40)) || "home";
  }

  var now = Date.now(), open = [];
  if (fresh) open.push({ name: "first_open", ts: now });
  open.push({ name: "session_start", ts: now });
  open.push({ name: "screen_view", ts: now, params: { screen: page() } });
  send(open);
})();
