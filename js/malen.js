// Kleine Werkzeuge zum Malen, die überall gebraucht werden.
(function () {
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  // Mischt zwei Farben. anteil 0 = nur a, 1 = nur b.
  function mix(a, b, anteil) {
    var p = rgb(a), q = rgb(b);
    return "#" + p.map(function (v, i) {
      return ("0" + Math.round(v + (q[i] - v) * anteil).toString(16)).slice(-2);
    }).join("");
  }
  function heller(f, t) { return mix(f, "#ffffff", t); }
  function dunkler(f, t) { return mix(f, "#0d1a22", t); }

  function form(g, x, y, b, h, r) {
    r = Math.max(0, Math.min(r, b / 2, h / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + b, y, x + b, y + h, r); g.arcTo(x + b, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + b, y, r);
    g.closePath();
  }
  function kasten(g, x, y, b, h, r, farbe) { form(g, x, y, b, h, r); g.fillStyle = farbe; g.fill(); }
  function oval(g, x, y, rx, ry, farbe) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = farbe; g.fill();
  }
  function schatten(g, x, y, rx, ry) { oval(g, x, y, rx, ry || rx * 0.32, "rgba(38,24,12,.2)"); }
  function vieleck(g, punkte, farbe) {
    g.beginPath();
    punkte.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath(); g.fillStyle = farbe; g.fill();
  }
  function linie(g, punkte, breite, farbe) {
    g.beginPath();
    punkte.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.lineWidth = breite; g.strokeStyle = farbe; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
  }
  function verlauf(g, x1, y1, x2, y2, a, b) {
    var v = g.createLinearGradient(x1, y1, x2, y2);
    v.addColorStop(0, a); v.addColorStop(1, b);
    return v;
  }
  function schrift(g, text, x, y, groesse, farbe, ausrichtung) {
    g.font = "700 " + groesse + "px 'Segoe UI', system-ui, sans-serif";
    g.textAlign = ausrichtung || "center"; g.textBaseline = "middle";
    g.fillStyle = farbe; g.fillText(text, x, y);
  }

  BI.malen = {
    mix: mix, heller: heller, dunkler: dunkler, form: form, kasten: kasten, oval: oval,
    schatten: schatten, vieleck: vieleck, linie: linie, verlauf: verlauf, schrift: schrift
  };
})();
