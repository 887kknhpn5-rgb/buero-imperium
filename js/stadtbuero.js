// So sieht das Bürogebäude in der Stadt innen aus: Marmor, dunkles Holz, Gold und oben ein Laufband mit Börsenkursen.
// Etage 1 = Empfang, Etage 2 = Börsensaal, Etage 3 = Chefetage. Weitere Etagen sehen aus wie die dritte.
(function () {
  var M = BI.malen, K = M.kasten;
  var GOLD = "#e0b04a", DUNKEL = "#1b2c3a", NUSS = "#6a4630";
  var GRUEN = "#7dffa0", ROT = "#ff8674";

  function art(r) { return r.etage === 0 ? "empfang" : r.etage === 1 ? "boerse" : "lounge"; }

  // ---------- Boden ----------
  function marmor(g, x, y, b, h) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = "#ece6da"; g.fillRect(x, y, b, h);
    for (var r = 0; r * 74 < h; r++) for (var s = 0; s * 104 < b; s++) {
      var px = x + s * 104, py = y + r * 74, ton = (r * 5 + s * 3) % 4;
      g.fillStyle = ["#efe9dd", "#e6dfd0", "#f3eee4", "#e9e2d5"][ton]; g.fillRect(px, py, 102.6, 72.6);
      M.linie(g, [[px + 8 + ton * 12, py + 6], [px + 34 + ton * 8, py + 30], [px + 46 + ton * 14, py + 66]], 1, "rgba(120,105,80,.16)");
      M.vieleck(g, [[px, py - 7], [px + 9, py], [px, py + 7], [px - 9, py]], "#43525c");
    }
    g.restore();
  }
  function teppichboden(g, x, y, b, h) {   // Börsensaal: dunkelblauer Teppich mit feinem Muster
    g.fillStyle = "#3d5266"; g.fillRect(x, y, b, h);
    for (var r = 0; r * 30 < h; r++) for (var s = 0; s * 30 < b; s++) {
      if ((r + s) % 2) { g.fillStyle = "rgba(255,255,255,.035)"; g.fillRect(x + s * 30, y + r * 30, 30, 30); }
      g.fillStyle = "rgba(224,176,74,.3)"; g.fillRect(x + s * 30 + 13, y + r * 30 + 13, 3, 3);
    }
  }

  // ---------- Wände ----------
  function waende(g, r) {
    var w = r.wand, i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#31495b", "#22364a"); g.fillRect(0, 0, r.breite, w);
    // Holztafeln im Flur, dunkles Grün beim Chef
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#80563a", NUSS); g.fillRect(r.halle.x, 0, r.halle.b, w);
    for (i = 0; i < r.halle.b; i += 11) { g.fillStyle = "rgba(40,20,8,.26)"; g.fillRect(r.halle.x + i, 0, 3, w); }
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#2c5650", "#1f423e"); g.fillRect(r.chef.x, 0, r.chef.b, w);
    g.fillStyle = "#14222d"; g.fillRect(0, w - 9, r.breite, 9); g.fillStyle = GOLD; g.fillRect(0, w - 11, r.breite, 2.6);
    g.fillStyle = "rgba(20,15,10,.2)"; g.fillRect(0, w, r.breite, 7);
  }
  function saeule(g, x, r) {   // Marmorsäule mit Glaswand dahinter
    var ende = r.streifen;
    g.fillStyle = "rgba(20,15,10,.16)"; g.fillRect(x + 7, r.wand, 11, ende - r.wand);
    g.fillStyle = "#b9ced8"; g.fillRect(x - 4, 0, 8, ende - 40); g.fillStyle = "#e9f4f8"; g.fillRect(x - 4, 0, 2.5, ende - 40);
    K(g, x - 9, ende - 98, 18, 98, 2, M.verlauf(g, x - 9, 0, x + 9, 0, "#fffaf0", "#cbc0ab"));
    [-3, 2].forEach(function (k) { g.fillStyle = "rgba(110,90,60,.2)"; g.fillRect(x + k, ende - 88, 1.6, 78); });
    K(g, x - 12, ende - 104, 24, 9, 2, GOLD); K(g, x - 12, ende - 9, 24, 9, 2, GOLD);
  }

  // ---------- Empfang ----------
  function schriftzug(g, x, y, b) {
    K(g, x + 2, y + 4, b, 58, 4, "rgba(20,10,5,.3)"); K(g, x, y, b, 58, 4, GOLD); K(g, x + 3, y + 3, b - 6, 52, 3, DUNKEL);
    M.schrift(g, "BÜRO-IMPERIUM", x + b / 2, y + 24, 23, "#ffd97a");
    g.fillStyle = GOLD; g.fillRect(x + b / 2 - 62, y + 40, 124, 2);
    M.schrift(g, "EMPFANG", x + b / 2, y + 48, 9, "#f3e6c4");
  }
  function empfangstresen(g, x, y) {
    M.schatten(g, x, y + 2, 104, 11);
    K(g, x - 98, y - 44, 196, 46, 5, M.verlauf(g, 0, y - 44, 0, y, "#7a5238", "#53351f"));
    for (var i = -86; i < 90; i += 16) { g.fillStyle = "rgba(20,10,4,.22)"; g.fillRect(x + i, y - 38, 3, 36); }
    K(g, x - 104, y - 53, 208, 12, 4, "#f6f0e3"); g.fillStyle = "#cfc4ae"; g.fillRect(x - 102, y - 43, 204, 2.5);
    g.fillStyle = GOLD; g.fillRect(x - 98, y - 7, 196, 3);
    M.oval(g, x, y - 23, 14, 14, GOLD); M.oval(g, x, y - 23, 11, 11, DUNKEL); M.schrift(g, "B", x, y - 22, 15, "#ffd97a");
    K(g, x - 66, y - 80, 42, 28, 3, "#1d282d"); K(g, x - 63, y - 77, 36, 21, 1, "#4f86a3"); K(g, x - 49, y - 55, 8, 5, 1, "#1d282d");
    M.oval(g, x + 32, y - 54, 9, 3, "#8a6a22"); M.vieleck(g, [[x + 24, y - 55], [x + 40, y - 55], [x + 36, y - 63], [x + 28, y - 63]], GOLD); M.oval(g, x + 32, y - 65, 2, 2, "#fff1c4");   // Klingel
    K(g, x + 66, y - 70, 14, 19, 4, "#9fd3e8");
    [[-9, -84, "#e2574a"], [0, -91, "#ffd75e"], [9, -85, "#f5a3b5"]].forEach(function (b) { M.linie(g, [[x + 73, y - 68], [x + 73 + b[0], y + b[1]]], 2, "#4d8a4a"); M.oval(g, x + 73 + b[0], y + b[1], 6, 6, b[2]); });
  }
  // Der goldene Bulle auf seinem Sockel, x = Mitte, y = Boden
  function bulle(g, x, y) {
    var v = M.verlauf(g, 0, -92, 0, -30, "#ffe08a", "#c08a28"), d = "#a87420";
    g.save(); g.translate(x, y);
    M.schatten(g, 0, 1, 66, 8);
    K(g, -58, -20, 116, 21, 2, "#33434d"); K(g, -62, -24, 124, 6, 2, "#4c5f6a"); K(g, -20, -15, 40, 10, 1, GOLD); M.schrift(g, "GEWINN", 0, -9.5, 8, "#3d2a08");
    [[-20, -40], [34, -42]].forEach(function (b) { M.linie(g, [[b[0], b[1]], [b[0] + 5, b[1] + 8], [b[0] + 2, -26]], 8, d); });   // hintere Beine
    M.linie(g, [[44, -64], [55, -74], [50, -86], [57, -92]], 3.5, d); M.oval(g, 58, -93, 4, 3, d);   // Schwanz
    // Rumpf: vorne hoher, breiter Nacken, hinten schmaler
    g.beginPath(); g.moveTo(-44, -58); g.bezierCurveTo(-46, -82, -26, -96, -10, -88); g.bezierCurveTo(4, -80, 22, -76, 38, -74); g.bezierCurveTo(52, -70, 50, -52, 42, -46);
    g.bezierCurveTo(28, -44, 14, -46, 0, -42); g.bezierCurveTo(-16, -34, -36, -38, -44, -58); g.fillStyle = v; g.fill();
    [[-30, -46], [40, -54]].forEach(function (b) { M.linie(g, [[b[0], b[1]], [b[0] + (b[0] < 0 ? -5 : 4), b[1] + 11], [b[0] - 1, -26]], 10, "#dba640"); K(g, b[0] - 7, -28, 12, 5, 1.5, "#8a5f18"); });
    // Kopf, gesenkt zum Angriff
    M.vieleck(g, [[-36, -76], [-52, -70], [-62, -48], [-60, -40], [-51, -39], [-40, -50], [-30, -56]], "#e6b549"); M.oval(g, -56, -43, 7, 5.5, "#f3cf74");
    [[-50, -70, -66, -72, -70, -84], [-42, -74, -52, -84, -50, -96]].forEach(function (h) { g.beginPath(); g.moveTo(h[0], h[1]); g.quadraticCurveTo(h[2], h[3], h[4], h[5]); g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = "#fff3cf"; g.stroke(); });
    M.vieleck(g, [[-38, -72], [-28, -74], [-33, -64]], d); M.oval(g, -50, -59, 2.2, 2.2, "#3d2a08"); M.linie(g, [[-54, -63], [-47, -61]], 2, "#8a5f18"); M.oval(g, -59, -43, 1.6, 1.6, "#7a5312");
    M.linie(g, [[-30, -86], [-14, -86], [4, -78], [28, -73]], 2.4, "rgba(255,255,255,.5)");
    g.restore();
  }
  function hecke(g, x, y, b) {   // niedriger Pflanzkasten
    M.schatten(g, x, y + 1, b / 2 + 4, 6);
    for (var i = 0; i * 13 < b - 8; i++) M.oval(g, x - b / 2 + 10 + i * 13, y - 23 - (i * 7) % 5, 11, 10, i % 2 ? "#3f8a53" : "#56a263");
    K(g, x - b / 2, y - 18, b, 19, 3, "#33434d"); K(g, x - b / 2, y - 18, b, 4, 2, GOLD);
  }

  // ---------- Börsensaal ----------
  function kurse(g, x, y, b, h, saat) {   // Bildschirm mit Kerzen
    K(g, x + 2, y + 3, b, h, 4, "rgba(20,10,5,.3)"); K(g, x, y, b, h, 4, "#0f1a22"); K(g, x + 3, y + 3, b - 6, h - 6, 2, "#152a38");
    for (var i = 1; i < 4; i++) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x + 4, y + i * h / 4, b - 8, 1); }
    var n = Math.floor((b - 16) / 11), alt = 0.25;
    for (i = 0; i < n; i++) {
      var neu = Math.max(0.12, Math.min(0.88, 0.2 + i / n * 0.6 + Math.sin(i * 1.9 + saat) * 0.13)), oben = Math.max(alt, neu), hoch = Math.max(3, Math.abs(neu - alt) * h * 0.8), f = neu >= alt ? "#56d383" : "#f0634f";
      var kx = x + 9 + i * 11, ky = y + h - 5 - oben * (h - 12);
      g.fillStyle = f; g.fillRect(kx + 2.6, ky - 4, 1.4, hoch + 8); g.fillRect(kx, ky, 6.6, hoch); alt = neu;
    }
  }
  function handelsinsel(g, x, y) {   // runder Stand mit Bildschirmen
    M.schatten(g, x, y + 4, 92, 12);
    [-54, 0, 54].forEach(function (k, i) { K(g, x + k - 3, y - 48, 6, 16, 1, "#1d282d"); kurse(g, x + k - 25, y - 82 - (i === 1 ? 6 : 0), 50, 36, i * 2.3); });
    M.oval(g, x, y - 6, 90, 18, "#4c321f"); g.fillStyle = "#5d3e28"; g.fillRect(x - 90, y - 30, 180, 24); M.oval(g, x, y - 30, 90, 18, "#f0e8d8"); M.oval(g, x, y - 32, 76, 13, "#ddd2bd");
    g.fillStyle = GOLD; g.fillRect(x - 90, y - 18, 180, 2.5);
    [[-40, -34], [4, -29], [46, -35]].forEach(function (p) { K(g, x + p[0], y + p[1], 17, 8, 1, "#ffffff"); });
  }

  // ---------- Zimmer rechts ----------
  function besprechung(g, r) {   // langer Glastisch
    var c = r.chef, mx = c.x + c.b / 2, y = r.wand + 136, b = Math.min(270, c.b - 60), i;
    function sessel(x, yy) { M.schatten(g, x, yy + 3, 15, 4); K(g, x - 13, yy - 46, 26, 38, 7, "#22313c"); K(g, x - 10, yy - 42, 20, 24, 5, "#384c5a"); K(g, x - 13, yy - 12, 26, 12, 5, "#1a262f"); }
    for (i = -1.5; i < 2; i++) sessel(mx + i * b * 0.23, y - 14);
    M.schatten(g, mx, y + 34, b * 0.44, 9);
    [-1, 1].forEach(function (k) { K(g, mx + k * b * 0.32 - 6, y, 12, 34, 2, GOLD); });
    K(g, mx - b / 2, y - 12, b, 28, 13, "#7fa9bb"); K(g, mx - b / 2, y - 16, b, 28, 13, "#bfe0ea");
    M.vieleck(g, [[mx - b * 0.3, y - 16], [mx - b * 0.2, y - 16], [mx - b * 0.27, y + 12], [mx - b * 0.37, y + 12]], "rgba(255,255,255,.45)");
    for (i = -1; i < 2; i++) { K(g, mx + i * b * 0.26 - 11, y - 9, 22, 13, 1, "#ffffff"); g.fillStyle = "#9aa9ad"; g.fillRect(mx + i * b * 0.26 - 7, y - 5, 13, 1.6); g.fillRect(mx + i * b * 0.26 - 7, y - 1, 9, 1.6); }
  }
  function lounge(g, r, W) {   // Ledersofas und eine kleine Bar
    var c = r.chef, mx = c.x + c.b / 2, y = r.wand + 142;
    M.oval(g, mx, y + 6, c.b * 0.36, 52, "#8a6b2c"); M.oval(g, mx, y + 6, c.b * 0.36 - 6, 46, "#d9c59a");
    W.sofa(mx, y - 16);
    M.schatten(g, mx, y + 34, 44, 7); K(g, mx - 34, y + 14, 5, 20, 1, GOLD); K(g, mx + 29, y + 14, 5, 20, 1, GOLD);
    M.oval(g, mx, y + 14, 44, 12, "#46331f"); M.oval(g, mx, y + 11, 44, 12, "#7a5638");
    [[-15, 0], [10, 2]].forEach(function (p) { K(g, mx + p[0], y + p[1] - 6, 7, 11, 2, "rgba(220,240,248,.85)"); K(g, mx + p[0], y + p[1], 7, 5, 1, "#e0a02a"); });
    if (!r.quer) return;
    var bx = c.x + 43, by = r.wand + 30, i;   // Bar
    K(g, bx - 33, by - 112, 66, 60, 3, "#4a2f1d");
    for (i = 0; i < 10; i++) K(g, bx - 29 + (i % 5) * 12.5, by - 106 + Math.floor(i / 5) * 28 + (i % 3) * 3, 8, 22 - (i % 3) * 3, 2, ["#7dc49a", "#e0a02a", "#b8433a", "#9fd3e8", "#d9b88c"][(i * 3) % 5]);
    g.fillStyle = GOLD; g.fillRect(bx - 30, by - 84, 60, 2.4); g.fillRect(bx - 30, by - 55, 60, 2.4);
    M.schatten(g, bx, by + 2, 48, 7); K(g, bx - 33, by - 36, 72, 38, 3, M.verlauf(g, 0, by - 36, 0, by, "#7a5238", "#53351f")); K(g, bx - 34, by - 42, 77, 8, 3, "#f6f0e3");
  }

  // ---------- Unten im Bild: Fensterfront mit Blick über die Stadt ----------
  function aussicht(g, r) {
    var y = r.quer ? 794 : 1096, h = r.hoehe - y, hoeher = (r.etage - 1) * 8, i;
    g.fillStyle = M.verlauf(g, 0, y, 0, r.hoehe, "#8fd0f0", "#d9eff8"); g.fillRect(0, y, r.breite, h);
    for (i = 0; i * 46 < r.breite; i++) {
      var hh = h * (0.4 + ((i * 37) % 11) / 20) - hoeher, x = i * 46, b = 30 + (i * 13) % 18;
      g.fillStyle = ["#6f94a8", "#86a9ba", "#5d8398", "#9dbccb"][i % 4]; g.fillRect(x, r.hoehe - hh, b, hh);
      g.fillStyle = "rgba(255,244,190,.8)"; for (var f = 0; f < 6; f++) if ((f + i) % 3) g.fillRect(x + 5 + (f % 3) * 9, r.hoehe - hh + 5 + Math.floor(f / 3) * 9, 4, 4);
    }
    g.fillStyle = "rgba(255,255,255,.16)"; for (i = 0; i < r.breite; i += 173) M.vieleck(g, [[i + 30, y], [i + 62, y], [i + 32, r.hoehe], [i, r.hoehe]], "rgba(255,255,255,.2)");
    var teile = Math.round(r.breite / 173);
    for (i = 0; i <= teile; i++) K(g, i * r.breite / teile - 3, y, 6, h, 0, "#2b3f4c");
    K(g, 0, y - 5, r.breite, 8, 1, "#2b3f4c"); g.fillStyle = GOLD; g.fillRect(0, y - 6, r.breite, 2.4);
  }

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var a = art(r), w = r.wand;
    if (a === "empfang") marmor(g, 0, w, r.breite, r.hoehe - w);
    else if (a === "boerse") teppichboden(g, 0, w, r.breite, r.hoehe - w);
    else W.dielen(0, w, r.breite, r.hoehe - w, "#8b5f41");
    W.kacheln(0, w, r.kueche.b, r.streifen - w);
    W.dielen(r.chef.x, w, r.chef.b, r.streifen - w, a === "lounge" ? "#5d3d29" : "#74492f");
    waende(g, r);
    K(g, r.tuer.x - 36, w + 12, 72, 24, 3, "#7c2f36"); M.form(g, r.tuer.x - 32, w + 15, 64, 18, 2); g.lineWidth = 1.6; g.strokeStyle = GOLD; g.stroke();
    W.kueche(r);
    if (a === "empfang") { W.chefbuero(r); W.bild(r.quer ? 1302 : 598, 32, r.quer ? 70 : 46, r.quer ? 52 : 40, "kurve"); }
    else { (a === "boerse" ? besprechung : lounge)(g, r, W); if (a === "boerse") kurse(g, r.quer ? 1289 : 599, 28, r.quer ? 98 : 88, 62, 1); else W.bild(r.quer ? 1302 : 602, 30, r.quer ? 70 : 60, 54, "berg"); }
    if (r.quer) {
      if (a === "empfang") { aufzug(g, r.aufzug.x, w, 0, 1); schriftzug(g, 456, 28, 212); empfangstresen(g, 560, 262); }
      else if (a === "boerse") { kurse(g, 456, 24, 214, 82, 0); handelsinsel(g, 566, 290); W.regal(r.regal.x, r.regal.y, 78, 92); }
      else { M.oval(g, 566, 226, 100, 32, "#cbb68b"); W.sofa(r.sofa.x, r.sofa.y); bulle(g, 1016, 338); W.regal(r.regal.x, r.regal.y, 78, 92); }
    }
    saeule(g, r.halle.x, r); saeule(g, r.chef.x, r);
    BI.config.abteilungen.forEach(function (k) { W.teppich(r.zonen[k.id], k.farbe); });
    if (a !== "empfang") M.umPulte(g, r, 788, "#2b3f4c", function () { aussicht(g, r); });
    else if (r.quer) { bulle(g, 525, 842); hecke(g, 110, 838, 150); hecke(g, 1035, 838, 170); hecke(g, 1465, 838, 130); }
  }

  // ---------- Was sich bewegt ----------
  function aufzug(g, x, w, offen, zahl) {
    K(g, x - 35, w - 108, 70, 108, 2, GOLD); K(g, x - 31, w - 104, 62, 104, 1, "#8a6420");
    g.fillStyle = "#fff0c4"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = "#8d3a40"; g.fillRect(x - 27, w - 10, 54, 10);
    var b = 27 * (1 - 0.85 * offen);
    [x - 27, x + 27 - b].forEach(function (t) { g.fillStyle = M.verlauf(g, t, 0, t + b, 0, "#f3dc9c", "#c79a40"); g.fillRect(t, w - 100, b, 100); });
    if (offen < 0.05) { g.fillStyle = "#8a6420"; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 17, w - 123, 34, 14, 3, DUNKEL); M.schrift(g, "▲ " + zahl, x, w - 116, 11, "#ffd75e");
  }
  // Unten eine Drehtür aus Glas, oben der Aufzug.
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand, i;
    if (r.etage) { aufzug(g, x, w, offen, r.etage + 1); return; }
    K(g, x - 38, w - 114, 76, 114, 4, GOLD);
    g.fillStyle = M.verlauf(g, 0, w - 106, 0, w, "#cfeaf7", "#a9bcc4"); g.fillRect(x - 31, w - 106, 62, 106);   // die Straße draußen
    g.fillStyle = "#6f7f88"; g.fillRect(x - 31, w - 22, 62, 22); K(g, x - 24, w - 36, 26, 11, 3, "#f0c23a"); K(g, x - 19, w - 42, 15, 8, 3, "#f0c23a"); M.oval(g, x - 18, w - 25, 3.4, 3.4, "#22313a"); M.oval(g, x - 4, w - 25, 3.4, 3.4, "#22313a");
    for (i = 0; i < 4; i++) {   // vier Flügel drehen sich
      var k = Math.sin(offen * Math.PI / 2 + i * Math.PI / 2 + 0.5) * 29;
      g.fillStyle = "rgba(225,245,252,.34)"; g.fillRect(Math.min(x, x + k), w - 98, Math.abs(k), 98);
      g.fillStyle = "#a87c2c"; g.fillRect(x + k - 1.2, w - 98, 2.4, 98);
    }
    K(g, x - 2, w - 104, 4, 104, 1, "#a87c2c"); K(g, x - 38, w - 118, 76, 14, 4, DUNKEL); g.fillStyle = GOLD; g.fillRect(x - 38, w - 106, 76, 2);
  }

  // Laufband mit erfundenen Kursen, ganz oben an der Wand. Alle Texte stehen fest, deshalb wird nur einmal gemessen.
  var KURSE = [["KAFFEE", 2.4], ["PAPIER", -0.8], ["IMPERIUM", 12.5], ["DONUTS", 5.1], ["BÜROKLAMMERN", -1.3], ["ROHRPOST", 7.7], ["PFLANZEN", 0.9], ["MONTAGE", -6.6], ["FEIERABEND", 3.2]];
  var stuecke = null, laenge = 0;
  function messen(g) {
    laenge = 0;
    stuecke = KURSE.map(function (k) {
      var auf = k[1] > 0, t = { name: k[0], wert: (auf ? "▲ " : "▼ ") + Math.abs(k[1]).toLocaleString("de-DE", { minimumFractionDigits: 1 }) + " %", farbe: auf ? GRUEN : ROT, x: laenge };
      t.wertX = t.x + g.measureText(t.name).width + 7; laenge = t.wertX + g.measureText(t.wert).width + 30;
      return t;
    });
  }
  function bewegt(g, r, takt) {
    g.fillStyle = "#0f1a22"; g.fillRect(0, 0, r.breite, 16); g.fillStyle = GOLD; g.fillRect(0, 16, r.breite, 1.8);
    g.font = "700 11.5px 'Segoe UI', system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    if (!stuecke) messen(g);
    for (var start = -(takt * 26) % laenge; start < r.breite; start += laenge) stuecke.forEach(function (t) {
      if (start + t.x > r.breite || start + t.x < -190) return;
      g.fillStyle = "#f3e6c4"; g.fillText(t.name, start + t.x, 8.5); g.fillStyle = t.farbe; g.fillText(t.wert, start + t.wertX, 8.5);
    });
  }

  // Wo unten der Schriftzug und im Börsensaal die große Kurstafel hängt, gibt es keine Fenster.
  function fensterDa(r, x) { return r.etage > 1 || !r.quer || x < 400 || x > 690; }

  BI.looks = BI.looks || {};
  BI.looks.stadtbuero = { fest: fest, tuer: tuer, fensterDa: fensterDa, bewegt: bewegt };
})();
