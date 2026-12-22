// So sieht die Lagerhalle innen aus: Betonboden, Blech und Ziegel, Stahlträger, Rolltor, Paletten und Gabelstapler.
// Ein weiteres Gebäude bekommt genauso einen eigenen Eintrag in BI.looks und in config.js den passenden "look".
// Was ein Eintrag nicht mitbringt, wird wie im Büro gemalt.
(function () {
  var M = BI.malen, K = M.kasten;
  var STAHL = "#46606c", GELB = "#f0b429", ORANGE = "#e08a35";

  // ---------- Boden ----------
  function beton(g, x, y, b, h) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = "#bdbab2"; g.fillRect(x, y, b, h);
    for (var r = 0; r * 92 < h; r++) for (var s = 0; s * 130 < b; s++) {
      var ton = ((r * 5 + s * 11) % 7) / 7;
      g.fillStyle = ton > 0.5 ? "rgba(255,255,255," + (ton - 0.4) * 0.16 + ")" : "rgba(40,45,50," + (0.6 - ton) * 0.08 + ")"; g.fillRect(x + s * 130, y + r * 92, 130, 92);
      g.fillStyle = "rgba(50,50,50,.16)"; g.fillRect(x + s * 130, y + r * 92, 130, 1.4); g.fillRect(x + s * 130, y + r * 92, 1.4, 92);
      if ((r * 3 + s * 7) % 5 === 0) M.oval(g, x + s * 130 + 70, y + r * 92 + 50, 26, 9, "rgba(60,55,45,.06)");
    }
    g.restore();
  }
  function fahrweg(g, r) {   // gelbe Linien am Gang, wie in echten Hallen
    g.fillStyle = "rgba(240,180,41,.85)";
    if (r.quer) { g.fillRect(0, r.gangY - 28, r.breite, 4); g.fillRect(0, r.gangY + 26, r.breite, 4); }
    else { g.fillRect(0, r.gangY - 26, r.breite, 4); g.fillRect(74, r.gangY + 22, r.breite - 74, 4); g.fillRect(74, r.gangY + 22, 4, r.hoehe); }
  }
  function warnstreifen(g, x, y, b, h) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = GELB; g.fillRect(x, y, b, h);
    for (var i = -h; i < b; i += 14) M.vieleck(g, [[x + i, y + h], [x + i + 7, y + h], [x + i + 7 + h, y], [x + i + h, y]], "#2b3a42");
    g.restore();
  }

  // ---------- Wände ----------
  function blech(g, x, b, w) {
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#b9c8ce", "#98abb4"); g.fillRect(x, 0, b, w);
    for (var i = 0; i < b; i += 13) { g.fillStyle = "rgba(40,65,78,.17)"; g.fillRect(x + i, 0, 3, w); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x + i + 3, 0, 1.6, w); }
  }
  function ziegel(g, x, b, w) {
    g.save(); g.beginPath(); g.rect(x, 0, b, w); g.clip();
    g.fillStyle = "#d3b7a1"; g.fillRect(x, 0, b, w);
    for (var r = 0; r * 11 < w; r++) for (var s = -1; s * 27 < b; s++) {
      g.fillStyle = ["#b4684c", "#bd7356", "#a95f45", "#c07c5e"][(r * 7 + s * 5 + 8) % 4]; g.fillRect(x + s * 27 + (r % 2) * 13, r * 11, 25.4, 9.6);
    }
    g.restore();
  }
  function traeger(g, r) {   // Stahlträger mit Verstrebung unter der Decke
    g.fillStyle = "rgba(20,30,36,.18)"; g.fillRect(0, 17, r.breite, 4);
    for (var x = 0; x < r.breite; x += 30) { M.linie(g, [[x, 15], [x + 15, 4], [x + 30, 15]], 2.6, "#5f7a86"); }
    g.fillStyle = STAHL; g.fillRect(0, 0, r.breite, 5); g.fillRect(0, 13, r.breite, 5);
  }
  function lampe(g, x) {
    M.linie(g, [[x, 16], [x, 30]], 2, "#2b3a42");
    M.vieleck(g, [[x - 22, 100], [x + 22, 100], [x + 9, 42], [x - 9, 42]], "rgba(255,232,160,.2)");
    M.vieleck(g, [[x - 5, 29], [x + 5, 29], [x + 13, 42], [x - 13, 42]], ORANGE); M.oval(g, x, 42.5, 10, 3, "#fff3c4");
  }
  function waende(g, r) {
    var w = r.wand, unten = !r.etage;
    (unten ? blech : ziegel)(g, 0, r.breite, w);
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#4d6c7c", "#3a5562"); g.fillRect(r.chef.x, 0, r.chef.b, w);
    traeger(g, r);
    g.fillStyle = STAHL; g.fillRect(0, w - 7, r.breite, 7);
    g.fillStyle = "rgba(20,25,30,.18)"; g.fillRect(0, w, r.breite, 7);
  }
  function trennwand(g, x, r) {   // Stahlstütze mit Blechwand
    var ende = r.streifen;
    g.fillStyle = "rgba(20,25,30,.15)"; g.fillRect(x + 6, r.wand, 10, ende - r.wand);
    g.fillStyle = "#8ba0aa"; g.fillRect(x - 5, 0, 10, ende - 62); g.fillStyle = "#6d848f"; g.fillRect(x - 5, ende - 62, 10, 62);
    K(g, x - 9, ende - 66, 18, 66, 1, STAHL); g.fillStyle = "#5f7a86"; g.fillRect(x - 4, ende - 66, 3, 66);
    warnstreifen(g, x - 9, ende - 18, 18, 14);
  }

  // ---------- Einrichtung ----------
  function kiste(g, x, y, b, h, farbe) {
    K(g, x - b / 2, y - h, b, h, 1.5, farbe); g.fillStyle = M.dunkler(farbe, 0.12); g.fillRect(x + b * 0.2, y - h, b * 0.3 - 1, h);
    g.fillStyle = M.heller(farbe, 0.35); g.fillRect(x - b * 0.12, y - h, b * 0.16, h);
    K(g, x - b * 0.42, y - h * 0.62, b * 0.22, h * 0.24, 0.5, "#fff8ea");
  }
  function palette(g, x, y, art) {
    M.schatten(g, x, y + 1, 44, 6);
    for (var i = -1; i < 2; i++) K(g, x + i * 30 - 6, y - 8, 12, 8, 1, "#8a5e3b");
    K(g, x - 40, y - 12, 80, 5, 1, "#c79660"); K(g, x - 40, y - 3, 80, 3, 1, "#a97845");
    if (art === 1) { kiste(g, x - 19, y - 12, 38, 30, "#c99556"); kiste(g, x + 20, y - 12, 36, 26, "#d7a768"); kiste(g, x - 4, y - 40, 34, 24, "#bf8a4c"); }
    else if (art === 2) { kiste(g, x - 20, y - 12, 36, 22, "#d7a768"); kiste(g, x + 18, y - 12, 38, 34, "#c99556"); }
    else [[-26, "#3f8fb0"], [0, "#d9583b"], [26, "#3f8fb0"]].forEach(function (f) {   // Fässer
      K(g, x + f[0] - 11, y - 44, 22, 32, 4, M.verlauf(g, x + f[0] - 11, 0, x + f[0] + 11, 0, M.heller(f[1], 0.18), M.dunkler(f[1], 0.18)));
      M.oval(g, x + f[0], y - 43, 11, 3.6, M.heller(f[1], 0.28)); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + f[0] - 11, y - 34, 22, 2); g.fillRect(x + f[0] - 11, y - 23, 22, 2);
    });
  }
  function stapler(g, x, y) {   // Gabelstapler von der Seite, Gabel nach links
    g.save(); g.translate(x, y);
    M.schatten(g, -4, 1, 56, 7);
    K(g, -30, -72, 5, 70, 1, "#2b3a42"); K(g, -36, -72, 4, 70, 1, STAHL);
    K(g, -74, -7, 42, 4, 1, "#2b3a42"); kiste(g, -55, -7, 36, 28, "#c99556");
    M.linie(g, [[-20, -34], [-14, -72], [22, -72], [30, -34]], 4, "#2b3a42"); K(g, -18, -76, 44, 5, 2, "#2b3a42");
    K(g, 2, -46, 7, 24, 3, "#2b3a42"); K(g, -4, -30, 18, 7, 3, "#2b3a42"); M.linie(g, [[-14, -28], [-8, -42]], 3, "#2b3a42");
    M.vieleck(g, [[-25, -30], [-10, -30], [-4, -22], [14, -22], [18, -36], [42, -36], [46, -28], [46, -8], [-25, -8]], GELB);
    K(g, -25, -14, 71, 6, 1, "#d99a1c"); warnstreifen(g, 26, -28, 18, 9);
    [[-13, 10], [32, 9]].forEach(function (r) { M.oval(g, r[0], -r[1] + 1, r[1], r[1], "#22313a"); M.oval(g, r[0], -r[1] + 1, r[1] * 0.45, r[1] * 0.45, "#c7d3d7"); });
    g.restore();
  }
  function rolltor(g, x, b, w) {
    K(g, x - 7, 24, b + 14, w - 24, 2, STAHL);
    g.fillStyle = M.verlauf(g, 0, 32, 0, w, "#eb9a48", "#cf7827"); g.fillRect(x, 32, b, w - 32);
    for (var y = 42; y < w; y += 11) { g.fillStyle = "rgba(90,45,5,.28)"; g.fillRect(x, y, b, 2); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(x, y + 2, b, 1.4); }
    K(g, x - 7, 20, b + 14, 13, 3, "#5f7a86");
    K(g, x + b / 2 - 46, 58, 92, 34, 3, "#fff6e6"); M.schrift(g, "TOR 1", x + b / 2, 76, 22, "#8a4a12");
    warnstreifen(g, x, w - 9, b, 9);
  }
  function fahrstuhl(g, x, w, offen, zahl) {
    K(g, x - 34, w - 108, 68, 108, 2, STAHL);
    g.fillStyle = "#fff0c4"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = "#c9a869"; g.fillRect(x - 27, w - 10, 54, 10);
    var b = 27 * (1 - 0.85 * offen);
    [[x - 27, 1], [x + 27 - b, -1]].forEach(function (t) { g.fillStyle = M.verlauf(g, t[0], 0, t[0] + b, 0, "#d3dde1", "#a3b3ba"); g.fillRect(t[0], w - 100, b, 100); });
    if (offen < 0.05) { g.fillStyle = "#6d808a"; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 17, w - 125, 34, 15, 3, "#1d282d"); M.schrift(g, "▲ " + zahl, x, w - 117, 11, "#ffd75e");
    K(g, x + 38, w - 60, 7, 14, 2, "#dfe6e8"); M.oval(g, x + 41.5, w - 53, 2, 2, "#5fcf6b");
  }

  // Oben gibt es statt des Chefbüros einen Besprechungsraum.
  function besprechung(g, r) {
    var c = r.chef, mx = c.x + c.b / 2, y = r.wand + 132, b = Math.min(230, c.b - 80), i;
    M.oval(g, mx, y + 4, b * 0.72, 58, "#4d7186"); M.oval(g, mx, y + 4, b * 0.72 - 7, 52, "#5b8299");
    function stuhl(x, yy) { M.schatten(g, x, yy + 3, 15, 4); K(g, x - 13, yy - 40, 26, 32, 7, "#e08a35"); K(g, x - 13, yy - 12, 26, 12, 5, "#c26f20"); }
    for (i = -1; i < 2; i++) stuhl(mx + i * b * 0.3, y - 20);
    M.schatten(g, mx, y + 32, b * 0.42, 8);
    [-1, 1].forEach(function (k) { K(g, mx + k * b * 0.3 - 5, y, 10, 32, 2, "#5a656a"); });
    M.oval(g, mx, y + 5, b / 2, 23, "#a87549"); M.oval(g, mx, y, b / 2, 23, "#d9ac74");
    for (i = -1; i < 2; i++) { K(g, mx + i * b * 0.28 - 11, y - 9, 22, 13, 1, "#ffffff"); g.fillStyle = "#9aa9ad"; g.fillRect(mx + i * b * 0.28 - 7, y - 5, 13, 1.6); g.fillRect(mx + i * b * 0.28 - 7, y - 1, 9, 1.6); }
    // Bildschirm mit Umsatzkurve
    var sb = r.quer ? 100 : 88, sx = r.quer ? 1287 : 599;
    K(g, sx, 30, sb, 62, 4, "#1d282d"); K(g, sx + 4, 34, sb - 8, 54, 2, "#24516a");
    for (i = 0; i < 5; i++) K(g, sx + 12 + i * (sb - 20) / 5, 82 - 8 - i * 7, 9, 8 + i * 7, 1, i === 4 ? "#ffd75e" : "#6fb4cf");
    M.linie(g, [[sx + 13, 66], [sx + sb * 0.4, 58], [sx + sb * 0.62, 52], [sx + sb - 14, 40]], 2.4, "#8dff9e");
  }

  // Oben: Geländer und dahinter der Blick hinunter in die Halle.
  function gelaender(g, r) {
    var y = r.quer ? 794 : 1096, h = r.quer ? 32 : 22, x;
    g.fillStyle = M.verlauf(g, 0, y, 0, r.hoehe, "#33464f", "#5b6f78"); g.fillRect(0, y, r.breite, r.hoehe - y);
    for (x = 30; x < r.breite; x += 118) { K(g, x, y + 20, 60, 16, 1, "#8a6a45"); K(g, x + 6, y + 10, 20, 11, 1, "#a98352"); K(g, x + 32, y + 8, 22, 13, 1, "#94703f"); }
    g.fillStyle = "rgba(29,45,53,.35)"; g.fillRect(0, y, r.breite, r.hoehe - y);
    warnstreifen(g, 0, y - 3, r.breite, 6);
    g.fillStyle = "rgba(190,226,238,.28)"; g.fillRect(0, y - h, r.breite, h);
    for (x = 0; x <= r.breite; x += r.breite / Math.round(r.breite / 87)) K(g, x - 2.5, y - h - 2, 5, h + 4, 1, STAHL);
    K(g, 0, y - h - 5, r.breite, 6, 2, GELB);
  }

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var unten = !r.etage, w = r.wand;
    beton(g, 0, w, r.breite, r.hoehe - w);
    W.kacheln(0, w, r.kueche.b, r.streifen - w);
    W.dielen(r.chef.x, w, r.chef.b, r.streifen - w, "#8a6242");
    fahrweg(g, r);
    waende(g, r);
    if (r.quer) [728, 908].forEach(function (x) { lampe(g, x); });
    if (unten && r.quer) {
      rolltor(g, 456, 212, w);
      palette(g, 500, 226, 1); palette(g, 612, 216, 3);
      fahrstuhl(g, r.aufzug.x, w, 0, 1);
    }
    if (!unten && r.quer) { M.oval(g, r.sofa.x + 6, r.sofa.y + 22, 96, 30, "#e6d9c2"); W.sofa(r.sofa.x, r.sofa.y); W.regal(r.regal.x, r.regal.y, 78, 92); }
    K(g, r.tuer.x - 34, w + 12, 68, 24, 4, "#3c4b53");
    W.kueche(r);
    if (unten) { W.chefbuero(r); W.bild(r.quer ? 1302 : 598, 32, r.quer ? 70 : 46, r.quer ? 52 : 40, "kurve"); } else besprechung(g, r);
    trennwand(g, r.halle.x, r); trennwand(g, r.chef.x, r);
    BI.config.abteilungen.forEach(function (a) { W.teppich(r.zonen[a.id], a.farbe); });
    if (!unten) gelaender(g, r);
    else if (r.quer) {
      palette(g, 90, 838, 1); palette(g, 196, 842, 2); stapler(g, 420, 842); palette(g, 640, 840, 3); palette(g, 1010, 840, 2); palette(g, 1116, 838, 1); palette(g, 1440, 840, 3);
    }
  }

  // Die Tür: unten ein kleines Rolltor, das hochfährt, oben der Aufzug.
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand;
    if (r.etage) { fahrstuhl(g, x, w, offen, r.etage + 1); return; }
    K(g, x - 36, w - 112, 72, 112, 2, STAHL);
    g.fillStyle = M.verlauf(g, 0, w - 100, 0, w, "#d8effa", "#a9cf9a"); g.fillRect(x - 29, w - 100, 58, 100);   // draußen
    g.fillStyle = "#8f9a9e"; g.fillRect(x - 29, w - 14, 58, 14);
    var h = 100 * (1 - 0.86 * offen);
    g.fillStyle = "#6f8a96"; g.fillRect(x - 29, w - 100, 58, h);
    for (var y = 8; y < h; y += 10) { g.fillStyle = "rgba(20,40,50,.3)"; g.fillRect(x - 29, w - 100 + y, 58, 1.8); }
    warnstreifen(g, x - 29, w - 100 + h - 6, 58, 6);
    K(g, x - 36, w - 116, 72, 12, 3, "#5f7a86");
  }

  // Wo unten das große Tor ist, gibt es keine Fenster.
  function fensterDa(r, x) { return r.etage || !r.quer || x < 400 || x > 690; }

  BI.looks = BI.looks || {};
  BI.looks.lagerhalle = { fest: fest, tuer: tuer, fensterDa: fensterDa };
})();
