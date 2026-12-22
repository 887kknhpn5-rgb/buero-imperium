// So sieht der Firmencampus innen aus: hell, viel Holz und Glas, überall Grün.
// Etage 1 = Atrium mit Baum, Etage 2 = Ideenwerkstatt, Etage 3 = Spielzone, Etage 4 = Dachgarten. Weitere Etagen fangen wieder bei 2 an.
(function () {
  var M = BI.malen, K = M.kasten;
  var GRUEN = "#3f7f6b", HOLZ = "#d8b07c", CREME = "#f4f1e8", GRAU = "#55666c";

  function art(r) { return r.etage ? ["ideen", "spiele", "garten"][(r.etage - 1) % 3] : "atrium"; }

  // ---------- Boden ----------
  function terrazzo(g, y, r) {
    g.fillStyle = "#e9ebe4"; g.fillRect(0, y, r.breite, r.hoehe - y);
    for (var i = 0; i < 900; i++) {
      var x = (i * 173.3) % r.breite, yy = y + (i * 97.7 + (i % 13) * 31) % (r.hoehe - y);
      g.fillStyle = ["#c9cfc6", "#d9b98e", "#9fc0b0", "#ffffff", "#b9c2c0"][i % 5]; g.fillRect(x, yy, 3 + i % 3, 2 + i % 2);
    }
    g.fillStyle = "rgba(90,110,105,.16)";
    for (i = 0; i < r.breite; i += 156) g.fillRect(i, y, 1.4, r.hoehe - y);
    for (i = y; i < r.hoehe; i += 118) g.fillRect(0, i, r.breite, 1.4);
  }
  function dreiecke(g, y, r) {   // Spielzone: dunkler Teppich mit bunten Dreiecken
    g.fillStyle = "#3b3a55"; g.fillRect(0, y, r.breite, r.hoehe - y);
    for (var z = 0; z * 58 < r.hoehe - y; z++) for (var s = 0; s * 66 < r.breite; s++) {
      var x = s * 66 + (z % 2) * 33, yy = y + z * 58, n = (z * 5 + s * 3) % 7;
      M.vieleck(g, [[x, yy + 58], [x + 33, yy], [x + 66, yy + 58]], ["rgba(255,255,255,.03)", "rgba(110,200,255,.09)", "rgba(0,0,0,.08)", "rgba(255,120,190,.08)", "rgba(255,255,255,.05)", "rgba(0,0,0,.05)", "rgba(255,215,94,.08)"][n]);
    }
  }
  function rasen(g, y, r) {   // Dachgarten: Rasen, am Gang liegen Holzbohlen
    g.fillStyle = "#8cc072"; g.fillRect(0, y, r.breite, r.hoehe - y);
    for (var i = 0; i < 700; i++) {
      var x = (i * 151.7) % r.breite, yy = y + (i * 83.3 + (i % 11) * 37) % (r.hoehe - y);
      M.linie(g, [[x, yy], [x + 2, yy - 6]], 1.4, i % 2 ? "#74ab5c" : "#a3d288");
      if (i % 37 === 0) { M.oval(g, x + 9, yy, 3, 2.4, ["#ffffff", "#ffd75e", "#f5a3b5"][i % 3]); M.oval(g, x + 9, yy, 1.1, 1, "#e0a02a"); }
    }
  }
  function steg(g, x, y, b, h) {
    g.fillStyle = "rgba(40,50,20,.2)"; g.fillRect(x, y + 3, b, h + 2);
    for (var i = 0; i * 26 < b; i++) { g.fillStyle = ["#c99a66", "#d2a572", "#bf9060"][(i * 5) % 3]; g.fillRect(x + i * 26, y, Math.min(24.6, b - i * 26), h); }
  }

  // ---------- Wände ----------
  function waende(g, r, a) {
    var w = r.wand, h = r.halle, i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#fbf9f2", "#e6e2d4"); g.fillRect(0, 0, r.breite, w);
    if (a === "spiele") { g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#3f3c66", "#2e2c4d"); g.fillRect(h.x, 0, r.breite - h.x, w); }
    if (a === "ideen") { g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#ffe08a", "#f3c75c"); g.fillRect(h.x, 0, h.b, w); g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#8ec9c4", "#6fb0ab"); g.fillRect(r.chef.x, 0, r.chef.b, w); }
    if (a === "atrium") {
      for (i = 0; i * 14 < h.b; i++) { g.fillStyle = i % 2 ? "#dcb684" : "#d2a873"; g.fillRect(h.x + i * 14, 0, 13, w); }   // Holzlatten
      g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#4f927c", "#3b7563"); g.fillRect(r.chef.x, 0, r.chef.b, w);
    }
    if (a === "garten") glashaus(g, r);
    g.fillStyle = a === "spiele" ? "#232140" : "#ffffff"; g.fillRect(h.x, w - 8, r.breite - h.x, 8); g.fillStyle = "#ffffff"; g.fillRect(0, w - 8, h.x, 8);
    g.fillStyle = "rgba(30,30,20,.14)"; g.fillRect(0, w, r.breite, 7);
  }
  function glashaus(g, r) {   // Glaswand mit Himmel und Baumkronen dahinter
    var x = r.halle.x, b = r.breite - x, w = r.wand, i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#7cc4e8", "#e2f3f6"); g.fillRect(x, 0, b, w);
    [[0.12, 30], [0.5, 22], [0.78, 40]].forEach(function (k) { M.oval(g, x + b * k[0], k[1], 28, 8, "rgba(255,255,255,.9)"); M.oval(g, x + b * k[0] + 9, k[1] - 6, 14, 9, "rgba(255,255,255,.9)"); });
    g.save(); g.beginPath(); g.rect(x, 0, b, w); g.clip();
    for (i = 0; i * 47 < b + 40; i++) M.oval(g, x + i * 47, w - 8, 36, 26 + (i * 17) % 20, ["#6fae72", "#85c07f", "#5c9c66"][i % 3]);
    g.restore();
    var n = Math.round(b / 104);
    for (i = 0; i <= n; i++) K(g, x + i * b / n - 2.5, 0, 5, w, 0, "#ffffff");
    g.fillStyle = "#ffffff"; g.fillRect(x, 0, b, 6); g.fillRect(x, 52, b, 4);
  }
  function stuetze(g, x, r) {   // Holzstütze, an der eine Pflanze hochwächst
    var ende = r.streifen, i;
    g.fillStyle = "rgba(30,30,20,.13)"; g.fillRect(x + 6, r.wand, 10, ende - r.wand);
    g.fillStyle = "#cfe6ea"; g.fillRect(x - 4, 0, 8, ende - 60); g.fillStyle = "#ffffff"; g.fillRect(x - 4, 0, 2.5, ende - 60);
    K(g, x - 8, ende - 100, 16, 100, 2, HOLZ); g.fillStyle = "#b98a56"; g.fillRect(x + 3, ende - 98, 3, 96);
    for (i = 0; i < 9; i++) M.oval(g, x + (i % 2 ? 6 : -6), ende - 14 - i * 10, 6, 4.5, i % 3 ? "#5fae62" : "#3f8a53");
  }

  // ---------- Pflanzen ----------
  function baum(g, x, y, m) {
    g.save(); g.translate(x, y); g.scale(m, m);
    M.schatten(g, 0, 2, 62, 11);
    M.vieleck(g, [[-9, -18], [-6, -92], [6, -92], [10, -18]], "#8a5e3b"); M.linie(g, [[0, -66], [-24, -94]], 6, "#8a5e3b"); M.linie(g, [[1, -74], [24, -100]], 6, "#8a5e3b");
    [[-36, -104, 30, 25, "#3f8a53"], [36, -108, 31, 26, "#3f8a53"], [0, -132, 38, 31, "#4b9a5b"], [-18, -114, 30, 24, "#5fae62"], [20, -120, 28, 22, "#6dbb6c"], [-4, -142, 22, 15, "#85cc7e"]].forEach(function (k) { M.oval(g, k[0], k[1], k[2], k[3], k[4]); });
    g.restore();
  }
  function rundbank(g, x, y) {   // Kübel mit Sitzbank rundherum
    M.schatten(g, x, y + 4, 92, 14);
    M.oval(g, x, y - 2, 84, 20, "#a97c4a"); g.fillStyle = "#b98a56"; g.fillRect(x - 84, y - 20, 168, 18); M.oval(g, x, y - 20, 84, 20, "#e6c493"); M.oval(g, x, y - 22, 56, 13, "#ffffff"); M.oval(g, x, y - 23, 50, 11, "#5a3d28");
  }
  function hecke(g, x, y, b) {
    M.schatten(g, x, y + 1, b / 2 + 4, 6);
    for (var i = 0; i * 13 < b - 8; i++) M.oval(g, x - b / 2 + 10 + i * 13, y - 23 - (i * 7) % 5, 11, 10, i % 2 ? "#4b9a5b" : "#6dbb6c");
    K(g, x - b / 2, y - 18, b, 19, 4, HOLZ); K(g, x - b / 2, y - 18, b, 4, 2, "#ecd0a2");
  }

  // ---------- Möbel ----------
  function sitzsack(g, x, y, farbe) {
    M.schatten(g, x, y + 1, 30, 7);
    g.beginPath(); g.moveTo(x - 29, y - 4); g.bezierCurveTo(x - 32, y - 24, x - 14, y - 46, x - 2, y - 45); g.bezierCurveTo(x + 12, y - 44, x + 32, y - 24, x + 29, y - 4); g.bezierCurveTo(x + 18, y + 4, x - 18, y + 4, x - 29, y - 4); g.fillStyle = farbe; g.fill();
    M.oval(g, x, y - 16, 19, 9, M.dunkler(farbe, 0.14)); M.linie(g, [[x - 2, y - 44], [x - 12, y - 30]], 1.6, M.heller(farbe, 0.35));
  }
  function tischtennis(g, x, y) {
    M.schatten(g, x, y + 4, 96, 10);
    [-70, 70].forEach(function (k) { K(g, x + k - 3, y - 32, 6, 34, 1, GRAU); });
    M.vieleck(g, [[x - 82, y - 64], [x + 82, y - 64], [x + 98, y - 30], [x - 98, y - 30]], "#2f7f9c"); g.fillStyle = "#246278"; g.fillRect(x - 98, y - 30, 196, 6);
    M.linie(g, [[x - 82, y - 63], [x + 82, y - 63], [x + 96, y - 31], [x - 96, y - 31], [x - 82, y - 63]], 2, "#ffffff"); M.linie(g, [[x - 90, y - 47], [x + 90, y - 47]], 1.4, "rgba(255,255,255,.8)");
    K(g, x - 2, y - 80, 4, 52, 1, "#ffffff"); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x - 2, y - 78, 5, 46);
    M.oval(g, x - 52, y - 53, 8, 6, "#d9583b"); K(g, x - 47, y - 50, 9, 3, 1, "#8a5e3b"); M.oval(g, x + 48, y - 40, 8, 6, "#2b3a42"); K(g, x + 53, y - 37, 9, 3, 1, "#8a5e3b"); M.oval(g, x + 24, y - 55, 2.6, 2.6, "#fff3b8");
  }
  function ideenwand(g, x, y, b) {   // große Tafel voller Zettel
    K(g, x + 2, y + 4, b, 84, 4, "rgba(60,40,0,.22)"); K(g, x, y, b, 84, 4, "#ffffff"); K(g, x + 4, y + 4, b - 8, 76, 2, "#f6fafb");
    M.schrift(g, "IDEEN", x + 36, y + 17, 15, "#33464f");
    for (var i = 0; i < 14; i++) { var zx = x + 12 + (i % 7) * 28, zy = y + 28 + Math.floor(i / 7) * 25; if (i === 4) continue; K(g, zx, zy + (i * 5) % 4, 20, 19, 1, ["#ffe27a", "#8fd0ec", "#f7a9a0", "#a9dfa6"][(i * 3) % 4]); M.linie(g, [[zx + 4, zy + 8 + (i * 5) % 4], [zx + 15, zy + 8 + (i * 5) % 4]], 1.2, "rgba(40,50,60,.45)"); }
    M.oval(g, x + b - 28, y + 16, 8, 8, "#ffd75e"); K(g, x + b - 31, y + 23, 6, 5, 1, GRAU);   // Glühbirne
  }
  var AUTOMATEN = [[482, "#d9583b"], [548, "#3f8fb0"], [614, "#7a5ea8"]];   // Spielautomaten: x und Farbe
  function automat(g, x, y, farbe) {
    M.schatten(g, x, y + 2, 28, 6);
    M.vieleck(g, [[x - 25, y], [x - 25, y - 118], [x + 25, y - 118], [x + 25, y]], M.dunkler(farbe, 0.35)); K(g, x - 22, y - 116, 44, 16, 2, "#ffd75e"); M.schrift(g, "PLAY", x, y - 107, 10.5, "#4a3208");
    K(g, x - 21, y - 96, 42, 36, 3, "#12182a"); K(g, x - 25, y - 56, 50, 12, 2, farbe); M.linie(g, [[x - 11, y - 52], [x - 11, y - 62]], 2.4, "#1d282d"); M.oval(g, x - 11, y - 63, 4, 4, "#ff5a48");
    M.oval(g, x + 5, y - 51, 3, 2.4, "#8dff9e"); M.oval(g, x + 14, y - 51, 3, 2.4, "#ffd75e"); K(g, x - 20, y - 40, 40, 36, 2, M.dunkler(farbe, 0.15)); K(g, x - 6, y - 32, 12, 14, 1, "#1d282d");
  }
  function kicker(g, x, y) {
    M.schatten(g, x, y + 3, 72, 9);
    [-52, 52].forEach(function (k) { K(g, x + k - 5, y - 26, 10, 28, 1, "#5d3e28"); });
    K(g, x - 64, y - 50, 128, 30, 4, "#8a5e3b"); M.vieleck(g, [[x - 58, y - 64], [x + 58, y - 64], [x + 62, y - 46], [x - 62, y - 46]], "#3f9a5b"); M.linie(g, [[x, y - 64], [x, y - 46]], 1.5, "#ffffff");
    for (var i = 0; i < 6; i++) { var sx = x - 46 + i * 18.4; M.linie(g, [[sx, y - 70], [sx, y - 40]], 2, "#c7d3d7"); K(g, sx - 3, y - 60, 6, 9, 1.5, i % 2 ? "#d9583b" : "#2f7fc0"); M.oval(g, sx, y - 38, 3, 3, "#1d282d"); }
  }
  function picknick(g, x, y) {
    M.schatten(g, x, y + 4, 82, 10);
    K(g, x - 78, y - 44, 156, 8, 2, "#b98a56"); [-46, 46].forEach(function (k) { M.linie(g, [[x + k - 12, y], [x + k, y - 38]], 5, "#8a5e3b"); M.linie(g, [[x + k + 12, y], [x + k, y - 38]], 5, "#8a5e3b"); });
    M.vieleck(g, [[x - 62, y - 56], [x + 62, y - 56], [x + 70, y - 34], [x - 70, y - 34]], "#dcb684"); g.fillStyle = "#b98a56"; g.fillRect(x - 70, y - 34, 140, 5);
    M.vieleck(g, [[x - 24, y - 56], [x + 24, y - 56], [x + 27, y - 34], [x - 27, y - 34]], "#f7f2ea"); for (var i = 0; i < 4; i++) K(g, x - 22 + i * 12, y - 54 + (i % 2) * 9, 7, 8, 0, "#e2574a");
    M.oval(g, x - 44, y - 48, 10, 4, "#ffffff"); M.oval(g, x - 46, y - 52, 5, 5, "#93b83c"); M.oval(g, x - 40, y - 51, 4.5, 4.5, "#d8452f"); K(g, x - 84, y - 14, 168, 7, 2, "#c99a66");
  }
  function teich(g, x, y) {
    M.oval(g, x, y, 62, 21, "#b9b6a6"); M.oval(g, x, y, 55, 17, "#4fa3c4"); M.oval(g, x - 10, y - 4, 32, 7, "rgba(255,255,255,.25)");
    [[-28, 5], [24, -5], [34, 5]].forEach(function (p) { M.oval(g, x + p[0], y + p[1], 9, 4, "#5fae62"); }); M.oval(g, x + 24, y - 8, 4, 3, "#f5a3b5");
    M.oval(g, x + 2, y + 6, 6, 2.4, "#f08a3c"); M.vieleck(g, [[x + 7, y + 6], [x + 12, y + 3], [x + 12, y + 9]], "#f08a3c");
  }
  function fahrraeder(g, x, y) {
    M.linie(g, [[x - 56, y - 2], [x - 56, y - 20], [x + 56, y - 20], [x + 56, y - 2]], 3, "#9aa9ad");
    [[-26, "#d9583b"], [28, "#2f8f63"]].forEach(function (f) {
      var a = x + f[0];
      [-17, 17].forEach(function (k) { g.beginPath(); g.arc(a + k, y - 11, 11, 0, Math.PI * 2); g.lineWidth = 2.6; g.strokeStyle = "#22313a"; g.stroke(); });
      M.linie(g, [[a - 17, y - 11], [a - 7, y - 28], [a + 11, y - 28], [a, y - 11], [a - 17, y - 11]], 3, f[1]); M.linie(g, [[a, y - 11], [a - 8, y - 33]], 3, f[1]); M.linie(g, [[a + 17, y - 11], [a + 10, y - 35], [a + 16, y - 37]], 3, f[1]); K(g, a - 14, y - 37, 13, 4, 2, "#22313a");
    });
  }

  // ---------- Zimmer rechts ----------
  function mitte(r) { return r.chef.x + r.chef.b / 2; }
  function runderTisch(g, r) {
    var x = mitte(r), y = r.wand + 138;
    M.oval(g, x, y + 6, r.chef.b * 0.36, 52, "#f3c75c"); M.oval(g, x, y + 6, r.chef.b * 0.36 - 8, 45, "#ffe08a");
    [[-62, -14, "#d9583b"], [0, -30, "#3f8fb0"], [62, -14, "#5fae62"]].forEach(function (s) { M.schatten(g, x + s[0], y + s[1] + 5, 15, 4); K(g, x + s[0] - 14, y + s[1] - 38, 28, 32, 10, s[2]); K(g, x + s[0] - 14, y + s[1] - 10, 28, 12, 5, M.dunkler(s[2], 0.18)); });
    M.schatten(g, x, y + 36, 32, 6); K(g, x - 5, y, 10, 36, 2, GRAU); M.oval(g, x, y + 5, 62, 20, "#c9d2d2"); M.oval(g, x, y, 62, 20, "#ffffff");
    K(g, x - 34, y - 9, 24, 13, 1, "#5d7a88"); K(g, x + 8, y - 6, 18, 11, 1, "#ffe27a"); M.oval(g, x + 38, y - 3, 5, 3, "#8a5e3b");
  }
  function fitness(g, r) {
    var x = mitte(r), y = r.wand + 146, i;
    K(g, x - r.chef.b * 0.4, y - 34, r.chef.b * 0.8, 78, 6, "#26304a"); K(g, x - r.chef.b * 0.4 + 5, y - 29, r.chef.b * 0.8 - 10, 68, 4, "#33405e");
    var a = x - 62; M.schatten(g, a, y + 22, 52, 7); K(g, a - 48, y + 4, 92, 16, 4, "#1d282d"); K(g, a - 42, y + 6, 74, 8, 2, "#48555b"); M.linie(g, [[a + 34, y + 6], [a + 44, y - 48]], 5, "#c7d3d7"); M.linie(g, [[a + 42, y - 40], [a + 14, y - 34]], 4, "#c7d3d7"); K(g, a + 34, y - 62, 22, 16, 3, "#1d282d"); K(g, a + 37, y - 59, 16, 9, 1, "#8dff9e");   // Laufband
    var h = x + 66; M.schatten(g, h, y + 24, 42, 6); [-32, 32].forEach(function (k) { K(g, h + k - 2, y - 40, 5, 64, 1, "#9aa9ad"); });
    for (i = 0; i < 6; i++) { var hx = h - 22 + (i % 3) * 22, hy = y - 26 + Math.floor(i / 3) * 28, f = ["#d9583b", "#ffd75e", "#3f8fb0"][i % 3]; K(g, hx - 7, hy - 1.5, 14, 3, 1, "#c7d3d7"); K(g, hx - 10, hy - 6, 6, 12, 2, f); K(g, hx + 4, hy - 6, 6, 12, 2, f); if (i % 3 === 0) K(g, h - 34, hy + 8, 70, 4, 1, "#9aa9ad"); }
  }
  function terrasse(g, r) {   // Sonnenliegen unter einem Schirm
    var x = mitte(r), y = r.wand + 146;
    steg(g, r.chef.x + 14, r.wand + 86, r.chef.b - 28, 118);
    [-62, 62].forEach(function (k, i) { var a = x + k, f = i ? "#f0b93a" : "#e2574a"; M.schatten(g, a, y + 22, 44, 6); K(g, a - 40, y + 2, 5, 20, 1, "#ffffff"); K(g, a + 32, y + 2, 5, 20, 1, "#ffffff"); K(g, a - 42, y - 4, 82, 10, 4, f); M.vieleck(g, [[a - 42, y], [a - 30, y + 2], [a - 38, y - 34], [a - 50, y - 32]], f); K(g, a - 46, y - 30, 12, 10, 3, "#ffffff"); });
    K(g, x - 2.5, y - 84, 5, 106, 1, "#ffffff"); M.oval(g, x, y + 22, 16, 5, "#c9c3b7");
    for (var s = 0; s < 6; s++) M.vieleck(g, [[x, y - 104], [x - 66 + s * 22, y - 70], [x - 44 + s * 22, y - 70]], s % 2 ? "#ffffff" : GRUEN);
  }

  // ---------- Unten im Bild: Geländer und Blick in den Park ----------
  function park(g, r) {
    var y = r.quer ? 794 : 1096, h = r.hoehe - y, x, i;
    g.save(); g.beginPath(); g.rect(0, y, r.breite, h); g.clip();
    g.fillStyle = "#9ccf86"; g.fillRect(0, y, r.breite, h);
    M.linie(g, [[-20, y + h * 0.9], [r.breite * 0.3, y + h * 0.5], [r.breite * 0.62, y + h * 0.85], [r.breite + 20, y + h * 0.45]], 15, "#ead9b4");
    for (i = 0; i * 62 < r.breite; i++) { x = i * 62 + (i * 29) % 34; var yy = y + h * (0.35 + ((i * 7) % 5) / 9); M.oval(g, x + 3, yy + 6, 17, 9, "rgba(30,60,20,.2)"); M.oval(g, x, yy, 16, 13, ["#4b9a5b", "#5fae62", "#3f8a53"][i % 3]); M.oval(g, x - 4, yy - 4, 7, 5, "rgba(255,255,255,.2)"); }
    g.restore();
    g.fillStyle = "rgba(215,240,246,.25)"; g.fillRect(0, y - 4, r.breite, h + 4);
    var teile = Math.round(r.breite / 130);
    for (i = 0; i <= teile; i++) K(g, i * r.breite / teile - 2.5, y - 4, 5, h + 4, 1, "#ffffff");
    K(g, 0, y - 9, r.breite, 8, 3, HOLZ); g.fillStyle = "#b98a56"; g.fillRect(0, y - 3, r.breite, 2);
  }

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var a = art(r), w = r.wand;
    if (a === "atrium") terrazzo(g, w, r); else if (a === "ideen") W.dielen(0, w, r.breite, r.hoehe - w, "#dcbb8c"); else if (a === "spiele") dreiecke(g, w, r); else rasen(g, w, r);
    if (a === "garten") { steg(g, r.halle.x, r.gangY - 22, r.breite - r.halle.x, 46); if (!r.quer) steg(g, 14, r.gangY - 22, 58, r.hoehe); }
    W.kacheln(0, w, r.kueche.b, r.streifen - w);
    if (a !== "garten") W.dielen(r.chef.x, w, r.chef.b, r.streifen - w, a === "spiele" ? "#6d6a86" : "#c69a68");
    waende(g, r, a);
    K(g, r.tuer.x - 34, w + 12, 68, 24, 10, GRUEN); K(g, r.tuer.x - 30, w + 15, 60, 18, 8, "#549a83");
    W.kueche(r);
    if (a === "atrium") { W.chefbuero(r); W.bild(r.quer ? 1302 : 598, 32, r.quer ? 70 : 46, r.quer ? 52 : 40, "kurve"); }
    else if (a === "ideen") { runderTisch(g, r); W.bild(r.quer ? 1302 : 602, 30, r.quer ? 70 : 60, 54, "berg"); }
    else if (a === "spiele") fitness(g, r); else terrasse(g, r);
    if (r.quer) {
      if (a === "atrium") {
        K(g, 452, 30, 216, 62, 31, "#ffffff"); K(g, 456, 34, 208, 54, 27, GRUEN); M.schrift(g, "CAMPUS", 560, 62, 32, "#ffffff");
        aufzug(g, r.aufzug.x, w, 0, 1); rundbank(g, 566, 318); baum(g, 566, 302, 0.95); sitzsack(g, 1040, 330, "#f0b93a"); sitzsack(g, 986, 344, "#3f8fb0");
      } else if (a === "ideen") { ideenwand(g, 456, 24, 214); tischtennis(g, 566, 322); W.regal(r.regal.x, r.regal.y, 78, 92); sitzsack(g, 1052, 306, "#d9583b"); sitzsack(g, 1006, 336, "#5fae62"); }
      else if (a === "spiele") { AUTOMATEN.forEach(function (k) { automat(g, k[0], w + 26, k[1]); }); kicker(g, 566, 330); sitzsack(g, 1052, 250, "#e2574a"); sitzsack(g, 1018, 322, "#ffd75e"); }
      else { baum(g, 480, 236, 0.8); picknick(g, 576, 330); teich(g, 1022, 312); baum(g, 1052, 222, 0.62); }
    }
    stuetze(g, r.halle.x, r); stuetze(g, r.chef.x, r);
    BI.config.abteilungen.forEach(function (k) { W.teppich(r.zonen[k.id], k.farbe); });
    if (a !== "atrium") M.umPulte(g, r, 785, HOLZ, function () { park(g, r); });
    else if (r.quer) { fahrraeder(g, 525, 838); hecke(g, 110, 838, 150); hecke(g, 1035, 838, 170); hecke(g, 1465, 838, 130); }
  }

  // ---------- Was sich bewegt ----------
  function aufzug(g, x, w, offen, zahl) {   // gläserner Aufzug
    K(g, x - 34, w - 108, 68, 108, 4, "#ffffff"); g.fillStyle = "#e9f6f2"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = HOLZ; g.fillRect(x - 27, w - 10, 54, 10); g.fillStyle = "#c2ded5"; g.fillRect(x - 27, w - 44, 54, 3);
    var b = 27 * (1 - 0.85 * offen);
    [x - 27, x + 27 - b].forEach(function (t) { g.fillStyle = "rgba(120,190,200,.62)"; g.fillRect(t, w - 100, b, 100); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(t + b * 0.2, w - 100, b * 0.16, 100); });
    if (offen < 0.05) { g.fillStyle = "#ffffff"; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 17, w - 124, 34, 15, 7, GRUEN); M.schrift(g, "▲ " + zahl, x, w - 116, 11, "#ffffff");
  }
  // Unten eine gläserne Schiebetür zum Park, oben der Aufzug.
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand;
    if (r.etage) { aufzug(g, x, w, offen, r.etage + 1); return; }
    K(g, x - 37, w - 112, 74, 112, 4, "#ffffff");
    g.fillStyle = M.verlauf(g, 0, w - 104, 0, w, "#a6dcf2", "#dff1e4"); g.fillRect(x - 30, w - 104, 60, 104); M.oval(g, x - 12, w - 48, 17, 20, "#6dbb6c"); K(g, x - 14, w - 36, 4, 22, 0, "#8a5e3b"); g.fillStyle = "#9ccf86"; g.fillRect(x - 30, w - 18, 60, 18); M.vieleck(g, [[x - 8, w], [x + 14, w], [x + 8, w - 18], [x + 2, w - 18]], "#ead9b4");
    var b = 30 * (1 - 0.85 * offen);
    [x - 30, x + 30 - b].forEach(function (t) { g.fillStyle = "rgba(205,236,244,.5)"; g.fillRect(t, w - 104, b, 104); g.fillStyle = "#ffffff"; g.fillRect(t, w - 104, 2.5, 104); g.fillRect(t + b - 2.5, w - 104, 2.5, 104); });
    K(g, x - 37, w - 116, 74, 13, 5, GRUEN);
  }

  // Spielautomaten flackern, und eine Drohne bringt Pakete.
  function bewegt(g, r, takt) {
    if (art(r) === "spiele" && r.quer) AUTOMATEN.forEach(function (k, i) {
      var x = k[0], y = r.wand - 66, t = takt * 1.6 + i * 2;
      for (var n = 0; n < 6; n++) K(g, x - 15 + (n % 3) * 11 + Math.sin(t) * 3, y + 2 + Math.floor(n / 3) * 8, 6, 4.5, 1, ["#ff7ab8", "#8dff9e", "#ffd75e"][(n + i) % 3]);
      K(g, x - 4 + Math.sin(t * 1.7) * 12, y + 24, 9, 4, 1, "#ffffff"); K(g, x - 1 + Math.sin(t * 1.7) * 12, y + 22 - (t * 14) % 16, 2, 4, 0, "#8fe6ff");
    });
    var lang = r.breite + 900, x = (takt * 62 + r.etage * 700) % lang - 60, y = 20 + Math.sin(takt * 2.2) * 4;
    if (x > r.breite + 60) return;
    M.linie(g, [[x - 17, y - 3], [x + 17, y - 3]], 3, GRAU);
    [-17, 17].forEach(function (k) { var b = 5 + Math.abs(Math.sin(takt * 40 + k)) * 7; M.linie(g, [[x + k - b, y - 8], [x + k + b, y - 8]], 2, "rgba(70,90,98,.7)"); K(g, x + k - 1.5, y - 8, 3, 6, 1, GRAU); });
    K(g, x - 9, y - 7, 18, 9, 4, "#ffffff"); M.oval(g, x + 5, y - 2.5, 2, 2, "#5fcf6b"); K(g, x - 8, y + 3, 16, 13, 1.5, "#c99556"); g.fillStyle = "#ecd0a2"; g.fillRect(x - 2, y + 3, 4, 13);
  }

  // Oben im Glashaus und dort, wo Tafel, Schriftzug oder Automaten stehen, gibt es keine Fenster.
  function fensterDa(r, x) { var a = art(r); return a === "garten" ? x < r.halle.x : !r.quer || x < 400 || x > 690; }

  BI.looks = BI.looks || {};
  BI.looks.campus = { fest: fest, tuer: tuer, fensterDa: fensterDa, bewegt: bewegt };
})();
