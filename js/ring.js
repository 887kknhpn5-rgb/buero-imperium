// So sieht der Imperium-Ring innen aus: helles Holz, weißer Stein und ringsum Glas. Draußen liegt der Park im Innenhof.
// Fünf Arten von Räumen, vier Jahreszeiten: Etage 1 bis 5 Frühling, 6 bis 10 Sommer, 11 bis 15 Herbst, 16 bis 20 Winter.
(function () {
  var M = BI.malen, K = M.kasten, T = BI.looks.wolkenkratzer.teile, mitte = T.mitte;
  var HOLZ = "#c89a68", GOLD = "#e6b84c", DUNKEL = "#33413f", WEISS = "#fbfaf5";
  var ZEITEN = [   // Himmel oben und unten, Wiese hell und dunkel, Laub, Akzent
    { himmel: ["#8fd3f2", "#eaf8f4"], wiese: ["#a5d987", "#82bf6a"], laub: ["#f3a6c4", "#fbd0e0", "#e889ae"], farbe: "#ef8fb4" },
    { himmel: ["#4fb4ee", "#d8f2fb"], wiese: ["#86c95f", "#5fa94a"], laub: ["#3f9a4c", "#6cc05c", "#2f7f42"], farbe: "#ffc93f" },
    { himmel: ["#f0b27a", "#fdeccb"], wiese: ["#c9bb62", "#a89a48"], laub: ["#e07b2f", "#f2ab3d", "#c4502c"], farbe: "#e8772e" },
    { himmel: ["#a9c4dc", "#eef4f8"], wiese: ["#f4f8fb", "#dbe6ee"], laub: ["#ffffff", "#e3edf4", "#c9d9e4"], farbe: "#5fa8d8" }];
  var RAEUME = ["atrium", "kantine", "sport", "buehne", "werkstatt"];
  function nummer(r) { return Math.floor(r.etage / 5) % 4; }
  function zeit(r) { return ZEITEN[nummer(r)]; }
  function art(r) { return RAEUME[r.etage % 5]; }
  function streuen(i, n) { return i * n % 1; }   // gleichmäßig verteilt, sieht aber zufällig aus

  // ---------- Bäume und Park ----------
  function baum(g, x, y, m, z, winter) {
    g.save(); g.translate(x, y); g.scale(m, m); M.schatten(g, 0, 2, 40, 8);
    M.vieleck(g, [[-8, 0], [-5, -60], [5, -60], [9, 0]], "#80593a"); M.linie(g, [[0, -48], [-20, -76]], 5, "#80593a"); M.linie(g, [[0, -52], [22, -80]], 5, "#80593a");
    [[-28, -84, 26, 0], [28, -88, 27, 0], [0, -106, 34, 0], [-12, -94, 24, 1], [18, -104, 19, 1], [2, -76, 22, 2], [-16, -112, 12, 1]].forEach(function (k) { M.oval(g, k[0], k[1], k[2], k[2] * 0.76, z.laub[k[3]]); });
    if (winter) [[-24, -72], [2, -66], [28, -76], [12, -92], [-12, -90]].forEach(function (k, i) { M.oval(g, k[0], k[1], 3.4, 3.4, ["#ffd75e", "#ff7a6b", "#7fc8ff"][i % 3]); });   // Lichterkette
    g.restore();
  }
  // Der Blick in den Innenhof. Hinten schließt sich der Ring.
  function park(g, x, y, b, h, z) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = M.verlauf(g, 0, y, 0, y + h, z.himmel[0], z.himmel[1]); g.fillRect(x, y, b, h);
    var u = y + h * 0.52, i;
    K(g, x - 10, u - 15, b + 20, 22, 0, "#f7fafa"); for (i = 0; i < 3; i++) { g.fillStyle = "#7fb9cf"; g.fillRect(x, u - 11 + i * 6, b, 3.4); } K(g, x - 10, u - 18, b + 20, 4, 0, GOLD);
    g.fillStyle = M.verlauf(g, 0, u, 0, y + h, z.wiese[0], z.wiese[1]); g.fillRect(x, u + 6, b, h);
    for (i = 0; i * 47 < b + 40; i++) { var k = 0.2 + streuen(i, 0.618) * 0.18; baum(g, x + 12 + i * 47, u + 13 + streuen(i, 0.37) * 16, k, z); }
    M.linie(g, [[x - 10, y + h - 5], [x + b * 0.35, y + h - 13], [x + b * 0.7, y + h - 6], [x + b + 10, y + h - 14]], 6, "rgba(250,240,215,.85)");
    g.restore();
  }

  // ---------- Boden und Wände ----------
  function boden(g, r, a, z, W) {
    var y = r.wand, i;
    if (a === "sport") { T.platten(g, r, 110, 110, ["#5d7f86", "#587a81", "#62858c"], "#4b6a70"); }
    else if (a === "kantine") T.platten(g, r, 74, 74, ["#f5f1e7", "#ece6d8", "#f8f5ed"], "#d6ccb6");
    else if (a === "werkstatt") T.platten(g, r, 128, 82, ["#e3e6e4", "#dde1df", "#e8ebe9"], "#c5ccc9");
    else W.dielen(0, y, r.breite, r.hoehe - y, a === "buehne" ? "#9a6f4b" : "#dcb98a");
    for (i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r.breite / 2, r.hoehe + 900, r.breite * 0.9 + i * 34, 1500 + i * 34, 0, Math.PI, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,.2)"; g.stroke(); }   // sanfter Bogen, das Haus ist rund
    W.kacheln(0, y, r.kueche.b, r.streifen - y);
  }
  function waende(g, r, z) {
    var w = r.wand, x = r.halle.x, b = r.breite - x, i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#f7f5ee", "#e2ddcf"); g.fillRect(0, 0, r.kueche.b, w);
    park(g, x, 0, b, w - 8, z);   // eine einzige lange Glaswand
    for (i = 0; i <= Math.ceil(b / 112); i++) { K(g, x + i * 112 - 2, 0, 4, w - 8, 0, WEISS); M.vieleck(g, [[x + i * 112 + 22, 0], [x + i * 112 + 40, 0], [x + i * 112 + 14, w - 8], [x + i * 112 - 2, w - 8]], "rgba(255,255,255,.16)"); }
    K(g, x, 0, b, 7, 0, WEISS); K(g, 0, w - 10, r.breite, 10, 0, HOLZ); g.fillStyle = z.farbe; g.fillRect(0, w - 11, r.breite, 2.6); g.fillStyle = "rgba(50,40,20,.15)"; g.fillRect(0, w, r.breite, 7);
  }
  function saeule(g, x, r, z) {
    var e = r.streifen;
    g.fillStyle = "rgba(50,40,20,.15)"; g.fillRect(x + 7, r.wand, 10, e - r.wand);
    K(g, x - 10, 0, 20, e, 9, M.verlauf(g, x - 10, 0, x + 10, 0, "#ffffff", "#d8d8cf")); K(g, x - 13, e - 14, 26, 14, 6, HOLZ); K(g, x - 10, e - 30, 20, 4, 0, z.farbe);
  }

  // ---------- Möbel ----------
  function tafel(g, x, y, b, zeilen, farbe) {   // Schild an der Glaswand
    var h = zeilen.length > 1 ? 74 : 50; K(g, x - b / 2, y, b, h, 9, "rgba(255,255,255,.94)"); K(g, x - b / 2, y + h - 6, b, 6, 3, farbe);
    M.schrift(g, zeilen[0], x, y + 24, 25, DUNKEL); if (zeilen[1]) M.schrift(g, zeilen[1], x, y + 50, 13, "#6d7a76");
  }
  function kuebel(g, x, y, b, z, m, winter) { M.oval(g, x, y + 5, b, b * 0.25, "rgba(50,40,20,.2)"); K(g, x - b, y - 16, b * 2, 17, 5, "#ffffff"); M.oval(g, x, y, b, b * 0.24, "#ffffff"); M.oval(g, x, y - 16, b, b * 0.24, "#ece7da"); M.oval(g, x, y - 17, b - 9, b * 0.24 - 4, "#7a5a3c"); baum(g, x, y - 14, m, z, winter); }
  function tisch(g, x, y, z, teller) {
    [-46, 46].forEach(function (k) { M.schatten(g, x + k, y + 5, 15, 4); K(g, x + k - 2, y - 14, 4, 18, 1, DUNKEL); M.oval(g, x + k, y - 15, 15, 6, z.farbe); });
    M.schatten(g, x, y + 7, 34, 7); K(g, x - 4, y - 24, 8, 30, 1, DUNKEL); M.oval(g, x, y - 25, 40, 14, "#b98a58"); M.oval(g, x, y - 28, 40, 14, "#e9c99c");
    if (teller) [-17, 17].forEach(function (k) { M.oval(g, x + k, y - 29, 11, 4.4, "#ffffff"); M.oval(g, x + k, y - 31, 6.5, 3.4, k < 0 ? "#6cb35c" : "#e2643c"); });
  }
  function buffet(g, x, y, b, z) {
    M.schatten(g, x, y + 4, b / 2 + 6, 9); K(g, x - b / 2, y - 42, b, 45, 5, HOLZ); for (var i = 0; i * 18 < b - 12; i++) K(g, x - b / 2 + 7 + i * 18, y - 35, 11, 34, 2, "#b98753"); K(g, x - b / 2 - 5, y - 50, b + 10, 10, 4, WEISS);
    for (i = 0; i * 34 < b - 30; i++) { var px = x - b / 2 + 20 + i * 34; M.oval(g, px, y - 50, 14, 5, "#dfe5e6"); M.oval(g, px, y - 54, 11, 6, ["#e2643c", "#7dbb58", "#f2c14a", "#c65a7a", "#f0e2c0"][i % 5]); M.oval(g, px - 3, y - 57, 4, 2.4, "rgba(255,255,255,.5)"); }
    K(g, x - b / 2, y - 86, b, 14, 4, z.farbe); for (i = 0; i * 26 < b - 4; i++) K(g, x - b / 2 + i * 26, y - 86, 13, 14, 3, "#ffffff"); [-1, 1].forEach(function (k) { K(g, x + k * (b / 2 - 5) - 2, y - 74, 4, 26, 0, DUNKEL); });
  }
  function laufband(g, x, y, z) {
    M.schatten(g, x, y + 4, 46, 7); M.vieleck(g, [[x - 42, y + 2], [x - 32, y - 12], [x + 38, y - 12], [x + 44, y + 2]], "#24302f"); M.vieleck(g, [[x - 33, y - 1], [x - 27, y - 10], [x + 32, y - 10], [x + 35, y - 1]], "#4a5a58");
    M.linie(g, [[x + 32, y - 10], [x + 24, y - 60]], 5, "#d8dedd"); M.linie(g, [[x + 25, y - 48], [x, y - 44]], 4, "#d8dedd"); K(g, x + 10, y - 74, 28, 18, 4, "#24302f"); K(g, x + 13, y - 71, 22, 12, 2, z.farbe);
  }
  function hanteln(g, x, y) {
    M.schatten(g, x, y + 3, 62, 7); K(g, x - 58, y - 52, 5, 54, 1, DUNKEL); K(g, x + 53, y - 52, 5, 54, 1, DUNKEL);
    [0, 24].forEach(function (d, z) { K(g, x - 58, y - 42 + d, 116, 5, 1, "#8c9a97"); for (var i = 0; i < 4; i++) { var px = x - 41 + i * 27, f = ["#e2643c", "#5fa8d8", "#7dbb58", "#f2c14a"][(i + z) % 4]; K(g, px - 9, y - 49 + d, 18, 4, 1, "#c9d2d0"); K(g, px - 11, y - 54 + d, 6, 13, 2, f); K(g, px + 5, y - 54 + d, 6, 13, 2, f); } });
  }
  function matte(g, x, y, farbe) { M.vieleck(g, [[x - 40, y], [x - 30, y - 20], [x + 42, y - 20], [x + 36, y]], farbe); K(g, x + 34, y - 22, 11, 23, 5, M.dunkler(farbe, 0.2)); }
  function ball(g, x, y, r, farbe) { M.schatten(g, x, y + 2, r, r * 0.25); M.oval(g, x, y - r, r, r, farbe); M.oval(g, x - r * 0.3, y - r * 1.4, r * 0.35, r * 0.25, "rgba(255,255,255,.5)"); }
  function reihe(g, x, y, n, farbe) { for (var i = 0; i < n; i++) { var px = x + (i - (n - 1) / 2) * 34; K(g, px - 14, y - 34, 28, 30, 7, farbe); K(g, px - 15, y - 13, 30, 12, 4, M.dunkler(farbe, 0.2)); } M.schatten(g, x, y, n * 17, 4); }
  function modell(g, x, y, m) {   // der Ring als Architekturmodell
    [[1, "#b9c4c2", 0], [1, "#ffffff", -5]].forEach(function (k) { g.beginPath(); g.ellipse(x, y + k[2] * m, 40 * m, 15 * m, 0, 0, Math.PI * 2); g.ellipse(x, y + k[2] * m, 24 * m, 8 * m, 0, 0, Math.PI * 2, true); g.fillStyle = k[1]; g.fill(); }); M.oval(g, x, y - 1, 13 * m, 4 * m, "#7dbb58");
  }
  function werktisch(g, x, y, b, was) {
    M.schatten(g, x, y + 4, b / 2 + 4, 8); [-1, 1].forEach(function (k) { K(g, x + k * (b / 2 - 10) - 4, y - 36, 8, 40, 1, HOLZ); }); K(g, x - b / 2, y - 46, b, 12, 4, "#e9c99c"); K(g, x - b / 2, y - 37, b, 3, 1, "#b98753");
    if (was === "modell") modell(g, x, y - 56, 1.1);
    else { K(g, x - 34, y - 66, 26, 20, 2, "#2f3d3b"); K(g, x - 31, y - 63, 20, 14, 1, "#8fd0ea"); M.vieleck(g, [[x + 2, y - 47], [x + 9, y - 56], [x + 38, y - 56], [x + 32, y - 47]], "#ffffff"); M.linie(g, [[x + 12, y - 50], [x + 26, y - 54]], 1.6, "#5fa8d8"); }
  }

  // ---------- Zimmer rechts, in beiden Ansichten zu sehen ----------
  var ZIMMER = {
    atrium: function (g, r, z, x, y) { M.oval(g, x, y + 14, r.chef.b * 0.34, 46, "rgba(255,255,255,.55)"); T.sessel(g, x - 82, y + 24, z.farbe); T.sessel(g, x + 82, y + 24, z.farbe); kuebel(g, x, y + 24, 40, z, 0.72, nummer(r) === 3); },
    kantine: function (g, r, z, x, y) { tisch(g, x - 66, y - 18, z, true); tisch(g, x + 66, y - 18, z, true); tisch(g, x, y + 36, z, true); },
    sport: function (g, r, z, x, y) { hanteln(g, x, y - 26); matte(g, x - 58, y + 34, z.farbe); matte(g, x + 40, y + 34, "#7dbb58"); ball(g, x + 104, y + 6, 17, "#e2643c"); },
    buehne: function (g, r, z, x, y) { reihe(g, x, y - 30, 5, z.farbe); reihe(g, x, y + 6, 6, z.farbe); reihe(g, x, y + 42, 7, z.farbe); },
    werkstatt: function (g, r, z, x, y) { werktisch(g, x, y - 16, 150, "modell"); werktisch(g, x - 58, y + 40, 96); werktisch(g, x + 58, y + 40, 96); }
  };
  // ---------- Halle, nur im Querformat ----------
  var HALLE = {
    atrium: function (g, r, z) {
      if (!r.etage) { tafel(g, 562, 24, 232, ["IMPERIUM-RING", "HAUPTSITZ"], GOLD); aufzug(g, r.aufzug.x, r.wand, 0, 1, z); }
      kuebel(g, 566, 326, 84, z, 1.16, nummer(r) === 3); M.schatten(g, 1022, 330, 66, 8); K(g, 962, 288, 120, 42, 14, WEISS); K(g, 957, 280, 130, 10, 5, HOLZ); M.schrift(g, r.etage ? "INFO" : "EMPFANG", 1022, 310, 15, "#7a5a38");
    },
    kantine: function (g, r, z) { tafel(g, 562, 26, 190, ["KANTINE"], z.farbe); buffet(g, 566, 262, 190, z); tisch(g, 510, 338, z, true); tisch(g, 632, 338, z, false); tisch(g, 1022, 326, z, true); },
    sport: function (g, r, z) { tafel(g, 562, 26, 190, ["FITNESS"], z.farbe); laufband(g, 512, 262, z); laufband(g, 632, 262, z); laufband(g, 512, 336, z); laufband(g, 632, 336, z); ball(g, 994, 332, 20, z.farbe); ball(g, 1044, 334, 16, "#5fa8d8"); },
    buehne: function (g, r, z) {   // hier werden neue Produkte vorgestellt
      K(g, 446, 10, 232, 120, 6, "#1d2726"); M.oval(g, 566, 320, 116, 28, "#6a4a31"); M.oval(g, 566, 313, 116, 28, HOLZ); M.oval(g, 566, 313, 105, 24, "#dcb98a");
      K(g, 548, 270, 36, 44, 4, WEISS); K(g, 543, 264, 46, 8, 3, z.farbe); M.linie(g, [[566, 264], [572, 246]], 2.4, DUNKEL); M.oval(g, 573, 244, 4, 4, DUNKEL); reihe(g, 1022, 336, 3, z.farbe);
    },
    werkstatt: function (g, r, z) { tafel(g, 562, 26, 200, ["IDEENLABOR"], z.farbe); werktisch(g, 566, 262, 170, "modell"); werktisch(g, 512, 336, 104); werktisch(g, 630, 336, 104); werktisch(g, 1022, 330, 118, "modell"); }
  };

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var a = art(r), z = zeit(r), w = r.wand;
    boden(g, r, a, z, W); waende(g, r, z);
    K(g, r.tuer.x - 37, w + 12, 74, 25, 12, z.farbe); K(g, r.tuer.x - 32, w + 16, 64, 17, 8, M.heller(z.farbe, 0.25));
    W.kueche(r);
    if (r.etage) ZIMMER[a](g, r, z, mitte(r), w + 136); else W.chefbuero(r);
    if (r.quer) HALLE[a](g, r, z);
    saeule(g, r.halle.x, r, z); saeule(g, r.chef.x, r, z);
    BI.config.abteilungen.forEach(function (t) { W.teppich(r.zonen[t.id], t.farbe); });
    var y = r.quer ? 794 : 1096;   // vorne der Garten auf dem Balkon
    M.umPulte(g, r, y, HOLZ, function () {
      g.fillStyle = M.verlauf(g, 0, y, 0, r.hoehe, z.wiese[0], z.wiese[1]); g.fillRect(0, y, r.breite, r.hoehe - y);
      for (var i = 0; i < 260; i++) { var x = streuen(i, 0.7549) * r.breite, yy = y + 14 + streuen(i, 0.5698) * (r.hoehe - y - 14); if (i % 5) M.linie(g, [[x, yy], [x + 2, yy - 6]], 1.6, i % 2 ? z.wiese[0] : M.dunkler(z.wiese[1], 0.12)); else M.oval(g, x, yy, 3.6, 3, z.laub[i % 3]); }
      for (i = 0; i * 118 < r.breite; i++) { [[0, 20], [-18, 14], [18, 14]].forEach(function (k, n) { M.oval(g, 50 + i * 118 + k[0], r.hoehe - 12, k[1], k[1] * 0.8, z.laub[(n + i) % 3]); }); }
      K(g, 0, y - 6, r.breite, 9, 0, WEISS); g.fillStyle = HOLZ; g.fillRect(0, y - 7, r.breite, 3);
    });
  }

  // ---------- Türen und Leben ----------
  function aufzug(g, x, w, offen, zahl, z) {   // runde Glaskabine
    K(g, x - 36, w - 112, 72, 112, 18, WEISS); g.fillStyle = "#fdf6e4"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = HOLZ; g.fillRect(x - 27, w - 34, 54, 34);
    var b = 27 * (1 - 0.85 * offen);
    [x - 27, x + 27 - b].forEach(function (t) { g.fillStyle = "#cfe3e6"; g.fillRect(t, w - 100, b, 100); g.fillStyle = "#e9f5f6"; g.fillRect(t + b * 0.25, w - 100, b * 0.2, 100); });
    if (offen < 0.05) { g.fillStyle = "#8ba9ad"; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 21, w - 127, 42, 17, 8, z.farbe); M.schrift(g, "▲ " + zahl, x, w - 118, 11.5, DUNKEL);
  }
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand, z = zeit(r);
    if (r.etage) { aufzug(g, x, w, offen, r.etage + 1, z); return; }
    K(g, x - 40, w - 118, 80, 118, 20, WEISS); park(g, x - 32, w - 107, 64, 107, z); K(g, x - 14, w - 22, 28, 22, 0, "#f3ead2");
    var b = 32 * (1 - 0.85 * offen);
    [x - 32, x + 32 - b].forEach(function (t, i) { g.fillStyle = "rgba(225,244,248,.5)"; g.fillRect(t, w - 107, b, 107); g.fillStyle = HOLZ; g.fillRect(i ? t + 3 : t + b - 6, w - 70, 3, 36); });
  }
  // Vor den Fenstern: Blüten, Vögel, Blätter oder Schnee.
  function wetter(g, r, takt) {
    var n = nummer(r), x0 = r.halle.x, b = r.breite - x0, h = r.wand - 12, i, z = zeit(r);
    // Aufzüge, Schilder und Leinwand stehen davor.
    var davor = [[r.tuer.x - 38, r.tuer.x + 38]].concat(r.quer ? [[444, 680]] : [], r.quer && !r.etage ? [[r.aufzug.x - 38, r.aufzug.x + 38]] : []).sort(function (p, q) { return p[0] - q[0]; }), von = x0;
    g.save(); g.beginPath(); davor.concat([[r.breite, 0]]).forEach(function (d) { if (d[0] > von) g.rect(von, 7, d[0] - von, h - 7); von = Math.max(von, d[1]); }); g.clip();
    if (n === 1) for (i = 0; i < 4; i++) { var x = x0 + (takt * (22 + i * 5) + i * 310) % (b + 60) - 30, y = 24 + i * 9 + Math.sin(takt + i) * 6, f = Math.sin(takt * 9 + i) * 4; M.linie(g, [[x - 8, y - f], [x, y], [x + 8, y - f]], 2, DUNKEL); }
    else for (i = 0; i < (n === 3 ? 60 : 24); i++) {
      var t = takt * (n === 3 ? 13 : 17) * (0.7 + streuen(i, 0.43) * 0.6), py = (t + i * 41) % (h + 20) - 10, px = x0 + (streuen(i, 0.618) * b + Math.sin(takt * 0.9 + i) * 12 + takt * 5) % b;
      M.oval(g, px, py, n === 3 ? 2 : 3.6, n === 3 ? 2 : 1.4 + Math.abs(Math.sin(takt * 2 + i)) * 1.6, z.laub[i % 2]);
    }
    g.restore();
  }
  function bewegt(g, r, takt) {
    wetter(g, r, takt);
    if (!r.quer) return;
    var a = art(r), z = zeit(r), i;
    if (a === "kantine") for (i = 0; i < 3; i++) { var t = (takt * 0.4 + i / 3) % 1; g.globalAlpha = Math.sin(t * Math.PI) * 0.5; M.oval(g, 506 + i * 58 + Math.sin(takt * 2 + i) * 4, 200 - t * 24, 7 + t * 5, 5 + t * 3, "#ffffff"); g.globalAlpha = 1; }
    else if (a === "sport") [[512, 252], [632, 252], [512, 326], [632, 326]].forEach(function (p, k) { for (i = 0; i < 4; i++) { var s = ((i * 15 - takt * (30 + k * 8)) % 60 + 60) % 60; g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(p[0] - 28 + s, p[1], 3, 8); } });
    else if (a === "buehne") {   // die Präsentation: Balken, Ring, Schrift im Wechsel
      var f = Math.floor(takt / 4) % 3, an = Math.min(1, takt % 4); g.save(); g.beginPath(); g.rect(452, 16, 220, 108); g.clip(); g.fillStyle = M.verlauf(g, 0, 16, 0, 124, "#2b4a5c", "#16272f"); g.fillRect(452, 16, 220, 108);
      if (!f) for (i = 0; i < 6; i++) { var bh = (18 + i * 13) * an; K(g, 482 + i * 28, 112 - bh, 18, bh, 2, i === 5 ? GOLD : z.farbe); } else if (f === 1) modell(g, 562, 78, 1.6 + an * 0.5); else { M.schrift(g, "NOCH GRÖSSER", 562, 58, 24, "#ffffff"); M.schrift(g, "NOCH BESSER", 562, 88, 20, z.farbe); }
      g.restore();
    }
  }
  BI.looks.ring = { fest: fest, tuer: tuer, fensterDa: function () { return false; }, bewegt: bewegt };
})();
