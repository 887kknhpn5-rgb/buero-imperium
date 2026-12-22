// So sieht der Wolkenkratzer innen aus: dunkler Stein, Kupfer, Lichtlinien und ringsum Glas. Je höher die Etage, desto kleiner die Stadt.
// 1 = Lobby mit Wasserwand, 2 = Leitstelle, 3 = Aquarium, 4 = Roboterlabor, 5 = Jazzbar, 6 = Penthouse. Weitere Etagen fangen wieder bei 2 an.
(function () {
  var M = BI.malen, K = M.kasten;
  var KUPFER = "#d08a5b", DUNKEL = "#1c2530", LICHT = "#5fe3e0", STEIN = "#2d3845";
  var ARTEN = {   // Boden, Wand oben, Wand unten, Lichtlinie
    lobby:    { wand: ["#33404e", "#232d39"], licht: "#ffd9a0" },
    zentrale: { wand: ["#25324a", "#18223a"], licht: "#5fe3e0" },
    aquarium: { wand: ["#1f5a72", "#163f55"], licht: "#8be9ff" },
    labor:    { wand: ["#eef3f5", "#d3dde1"], licht: "#5fe3a0" },
    bar:      { wand: ["#4a2740", "#321a30"], licht: "#ff9ec7" },
    penthouse:{ wand: ["#f6efe2", "#e2d5bf"], licht: "#ffd75e" }
  };
  function art(r) { return r.etage ? ["zentrale", "aquarium", "labor", "bar", "penthouse"][(r.etage - 1) % 5] : "lobby"; }
  function mitte(r) { return r.chef.x + r.chef.b / 2; }

  // ---------- Boden ----------
  function platten(g, r, b, h, farben, fuge) {
    var y = r.wand;
    g.fillStyle = fuge; g.fillRect(0, y, r.breite, r.hoehe - y);
    for (var z = 0; z * h < r.hoehe - y; z++) for (var s = 0; s * b < r.breite; s++) { g.fillStyle = farben[(z * 5 + s * 3) % farben.length]; g.fillRect(s * b, y + z * h, b - 1.6, h - 1.6); }
  }
  function boden(g, r, a, W) {
    var y = r.wand, i;
    if (a === "lobby") {   // polierter Stein mit Kupferadern
      platten(g, r, 130, 88, ["#5b6673", "#56616e", "#606b78", "#525d6a"], "#7d8791");
      for (i = 0; i < 26; i++) { var x = (i * 211) % r.breite, yy = y + (i * 137) % (r.hoehe - y - 60); M.linie(g, [[x, yy], [x + 26, yy + 20], [x + 34, yy + 48]], 1.3, i % 3 ? "rgba(255,255,255,.1)" : "rgba(208,138,91,.45)"); }
    } else if (a === "zentrale") {
      platten(g, r, 60, 60, ["#3b4860", "#384459", "#3f4c65"], "#2c3750");
      g.fillStyle = "rgba(95,227,224,.35)"; for (i = 90; i < r.breite; i += 180) g.fillRect(i - 1.2, y, 1.6, r.hoehe - y);
    } else if (a === "aquarium") {   // heller Sandstein mit Wellen aus Licht
      g.fillStyle = "#d9cfb4"; g.fillRect(0, y, r.breite, r.hoehe - y);
      for (i = 0; i < 150; i++) { x = (i * 167.3) % r.breite; yy = y + (i * 91.7) % (r.hoehe - y); g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 18, yy - 9, x + 36, yy); g.quadraticCurveTo(x + 52, yy + 8, x + 68, yy - 1); g.lineWidth = 2.4; g.strokeStyle = i % 2 ? "rgba(255,255,255,.4)" : "rgba(120,190,200,.24)"; g.stroke(); }
    } else if (a === "labor") platten(g, r, 78, 78, ["#dfe6e8", "#e5ebed", "#d9e1e4"], "#bfcbd0");
    else W.dielen(0, y, r.breite, r.hoehe - y, a === "bar" ? "#6b4038" : "#cfa877");
    W.kacheln(0, y, r.kueche.b, r.streifen - y);
    if (a !== "labor" && a !== "zentrale") W.dielen(r.chef.x, y, r.chef.b, r.streifen - y, a === "penthouse" ? "#a87650" : a === "aquarium" ? "#9c7a58" : "#5a3b33");
  }

  // ---------- Wände und Aussicht ----------
  // Blick aus dem Fenster. Unten sieht man Hochhäuser, ganz oben fast nur noch Wolken.
  function ausblick(g, x, y, b, h, etage, farbe) {
    var hoch = 1 - Math.min(etage, 5) * 0.15, i;
    K(g, x - 3, y - 3, b + 6, h + 6, 3, "#121a22");
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = M.verlauf(g, 0, y, 0, y + h, "#5fb1e6", "#e6f5fb"); g.fillRect(x, y, b, h);
    for (i = 0; i * 17 < b; i++) {
      var k = h * hoch * (0.45 + ((i * 7 + etage * 3) % 6) / 12);
      g.fillStyle = ["#8fb3c6", "#7a9fb4", "#a3c2d1"][i % 3]; g.fillRect(x + i * 17, y + h - k, 15, k);
      g.fillStyle = "rgba(255,246,200,.8)"; for (var f = 0; f * 8 < k - 8; f++) if ((f + i) % 3) g.fillRect(x + i * 17 + 3 + (f % 2) * 5, y + h - k + 5 + f * 8, 3, 3);
    }
    if (etage > 1) for (i = 0; i * 30 < b + 30; i++) M.oval(g, x + i * 30, y + h + 2, 24, 5 + etage * 2.2, "rgba(255,255,255,.85)");
    M.vieleck(g, [[x + b * 0.18, y], [x + b * 0.32, y], [x + b * 0.14, y + h], [x, y + h]], "rgba(255,255,255,.2)");
    g.restore();
    var n = Math.max(1, Math.round(b / 60));
    for (i = 1; i < n; i++) { g.fillStyle = "#121a22"; g.fillRect(x + i * b / n - 1.2, y, 2.4, h); }
    K(g, x - 5, y + h + 1, b + 10, 5, 2, farbe || KUPFER);
  }
  function waende(g, r, a) {
    var w = r.wand, s = ARTEN[a], i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#e8edef", "#cdd6da"); g.fillRect(0, 0, r.kueche.b, w);
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, s.wand[0], s.wand[1]); g.fillRect(r.halle.x, 0, r.breite - r.halle.x, w);
    g.fillStyle = a === "labor" || a === "penthouse" ? "rgba(60,60,60,.1)" : "rgba(255,255,255,.06)";
    for (i = r.halle.x + 56; i < r.breite; i += 56) g.fillRect(i, 0, 1.6, w);
    g.fillStyle = s.licht; g.fillRect(r.halle.x, w - 11, r.breite - r.halle.x, 3);
    g.fillStyle = "#141c25"; g.fillRect(0, w - 8, r.breite, 8); g.fillStyle = KUPFER; g.fillRect(0, w - 8, r.breite, 1.8);
    g.fillStyle = "rgba(15,20,30,.18)"; g.fillRect(0, w, r.breite, 7);
    if (r.quer) { ausblick(g, 868, 24, 118, 72, r.etage); ausblick(g, 1156, 24, 126, 72, r.etage); ausblick(g, 1396, 24, 126, 72, r.etage); }
    else ausblick(g, 500, 24, 76, 66, r.etage);
  }
  function traeger(g, x, r, licht) {   // schwarzer Stahlträger mit Lichtstreifen
    var e = r.streifen;
    g.fillStyle = "rgba(10,15,25,.2)"; g.fillRect(x + 6, r.wand, 10, e - r.wand);
    K(g, x - 8, 0, 16, e, 1, DUNKEL); g.fillStyle = "#3a4756"; g.fillRect(x - 8, 0, 3, e); g.fillStyle = licht; g.fillRect(x - 1, 8, 2, e - 26);
    K(g, x - 11, e - 14, 22, 14, 2, KUPFER);
  }

  // ---------- Möbel in der Halle, nur im Querformat ----------
  function pult(g, x, y, b, farbe, text) {
    M.schatten(g, x, y + 3, b / 2 + 6, 9);
    K(g, x - b / 2, y - 40, b, 42, 5, STEIN); K(g, x - b / 2 + 4, y - 34, b - 8, 32, 3, "#3b4857"); K(g, x - b / 2 - 5, y - 47, b + 10, 9, 4, "#f1ece2"); K(g, x - b / 2 + 6, y - 7, b - 12, 2.4, 1, farbe);
    if (text) M.schrift(g, text, x, y - 21, 14, "#ffe3c4");
  }
  function schranke(g, x, y) {   // Drehkreuz
    M.schatten(g, x, y + 2, 17, 4); K(g, x - 7, y - 36, 14, 38, 3, "#c5ced3"); K(g, x - 7, y - 39, 14, 6, 3, DUNKEL); M.oval(g, x, y - 36, 2.6, 2, "#6dff9a"); M.linie(g, [[x + 6, y - 24], [x + 24, y - 24]], 3.4, KUPFER);
  }
  function globus(g, x, y) {   // Kartentisch mit leuchtender Kugel
    M.schatten(g, x, y + 5, 88, 12);
    M.oval(g, x, y - 6, 84, 22, "#141d2e"); K(g, x - 84, y - 22, 168, 17, 0, "#141d2e"); M.oval(g, x, y - 22, 84, 22, "#2b3a55"); M.oval(g, x, y - 23, 70, 17, "#17324a"); M.oval(g, x, y - 23, 40, 9, "rgba(95,227,224,.5)");
    g.fillStyle = "rgba(95,227,224,.16)"; g.beginPath(); g.moveTo(x - 38, y - 24); g.lineTo(x - 30, y - 72); g.lineTo(x + 30, y - 72); g.lineTo(x + 38, y - 24); g.fill();
    M.oval(g, x, y - 72, 33, 33, "#1f6d8c"); M.oval(g, x - 9, y - 80, 14, 10, "#5fe3a0"); M.oval(g, x + 13, y - 66, 11, 13, "#5fe3a0"); M.oval(g, x - 12, y - 58, 7, 6, "#5fe3a0"); M.oval(g, x - 12, y - 86, 10, 6, "rgba(255,255,255,.35)");
  }
  function sessel(g, x, y, farbe) {
    M.schatten(g, x, y + 2, 28, 6);
    K(g, x - 25, y - 46, 50, 42, 13, farbe); K(g, x - 18, y - 24, 36, 18, 6, M.heller(farbe, 0.18)); K(g, x - 28, y - 28, 11, 28, 5, M.dunkler(farbe, 0.18)); K(g, x + 17, y - 28, 11, 28, 5, M.dunkler(farbe, 0.18));
  }
  function palme(g, x, y, m) {
    g.save(); g.translate(x, y); g.scale(m, m);
    M.schatten(g, 0, 2, 24, 6); M.vieleck(g, [[-17, -26], [17, -26], [12, 1], [-12, 1]], KUPFER); M.linie(g, [[0, -26], [3, -62], [0, -88]], 6, "#8a5e3b");
    [[-40, -74], [-34, -104], [-10, -120], [20, -118], [40, -98], [40, -70]].forEach(function (p, i) { g.beginPath(); g.moveTo(0, -88); g.quadraticCurveTo(p[0] * 0.6, p[1] - 14, p[0], p[1]); g.lineWidth = 8; g.lineCap = "round"; g.strokeStyle = i % 2 ? "#3f8a53" : "#5fae62"; g.stroke(); });
    g.restore();
  }
  function roboter(g, x, y, farbe) {
    M.schatten(g, x, y + 2, 24, 6);
    [-9, 9].forEach(function (k) { K(g, x + k - 5, y - 20, 10, 21, 3, "#8896a0"); }); K(g, x - 20, y - 60, 40, 42, 9, "#f6f9fa"); K(g, x - 12, y - 50, 24, 16, 3, farbe);
    K(g, x - 28, y - 56, 8, 30, 4, "#aab6bd"); K(g, x + 20, y - 56, 8, 30, 4, "#aab6bd"); K(g, x - 17, y - 90, 34, 27, 9, "#f6f9fa"); K(g, x - 13, y - 84, 26, 14, 6, "#17222c"); M.oval(g, x - 6, y - 77, 3, 3.4, LICHT); M.oval(g, x + 6, y - 77, 3, 3.4, LICHT);
    M.linie(g, [[x, y - 90], [x, y - 99]], 2.4, "#8896a0"); M.oval(g, x, y - 101, 3.4, 3.4, farbe);
  }
  function werkbank(g, x, y) {   // hier entsteht gerade ein Roboter
    M.schatten(g, x, y + 4, 92, 10);
    [-74, 74].forEach(function (k) { K(g, x + k - 4, y - 34, 8, 38, 1, "#8896a0"); }); K(g, x - 88, y - 46, 176, 13, 3, "#ffffff"); g.fillStyle = "#5fe3a0"; g.fillRect(x - 88, y - 35, 176, 2.4);
    K(g, x - 54, y - 74, 32, 27, 8, "#f6f9fa"); K(g, x - 50, y - 67, 24, 12, 5, "#17222c"); M.oval(g, x - 43, y - 61, 2.4, 2.4, "#ff8674"); M.oval(g, x - 33, y - 61, 2.4, 2.4, "#ff8674");
    K(g, x - 8, y - 56, 34, 8, 4, "#aab6bd"); K(g, x + 34, y - 58, 18, 11, 2, "#d9583b"); K(g, x + 60, y - 66, 14, 19, 2, "#3f8fb0");
  }
  function fluegel(g, x, y) {   // Konzertflügel auf einer runden Bühne
    M.oval(g, x, y + 2, 106, 26, "#2a1428"); M.oval(g, x, y - 3, 106, 26, "#8a4a78"); M.oval(g, x, y - 3, 97, 22, "#6d3860");
    [-44, 40].forEach(function (k) { K(g, x + k - 3, y - 34, 6, 34, 1, "#0f1116"); });
    M.vieleck(g, [[x - 58, y - 62], [x - 30, y - 108], [x + 52, y - 96], [x + 56, y - 58]], "#1c1f27"); M.linie(g, [[x + 30, y - 58], [x + 40, y - 92]], 2.4, KUPFER);
    g.beginPath(); g.moveTo(x - 62, y - 30); g.lineTo(x - 62, y - 56); g.lineTo(x + 40, y - 62); g.quadraticCurveTo(x + 66, y - 56, x + 58, y - 36); g.quadraticCurveTo(x + 30, y - 26, x - 62, y - 30); g.fillStyle = "#0f1116"; g.fill();
    K(g, x - 74, y - 48, 16, 20, 2, "#0f1116"); for (var i = 0; i < 6; i++) K(g, x - 76, y - 47 + i * 3, 12, 2.2, 0, "#ffffff"); M.vieleck(g, [[x - 40, y - 56], [x + 26, y - 60], [x + 18, y - 57], [x - 38, y - 53]], "rgba(255,255,255,.22)");
    K(g, x - 106, y - 22, 24, 8, 3, "#b8433a"); M.linie(g, [[x - 102, y - 14], [x - 102, y]], 3, "#0f1116"); M.linie(g, [[x - 86, y - 14], [x - 86, y]], 3, "#0f1116");
  }
  function pool(g, x, y) {   // Whirlpool
    M.oval(g, x, y + 6, 100, 28, "rgba(60,40,20,.22)"); M.oval(g, x, y, 98, 28, "#b98a56"); M.oval(g, x, y - 8, 98, 28, "#f4efe4"); M.oval(g, x, y - 9, 86, 22, "#38a9c9"); M.oval(g, x - 14, y - 13, 52, 10, "rgba(255,255,255,.28)");
    M.oval(g, x + 48, y - 10, 13, 6, "#ffd75e"); M.oval(g, x + 48, y - 11, 6, 2.6, "#38a9c9");
  }
  function statue(g, x, y) {   // goldene Rakete auf einem Sockel: immer weiter nach oben
    M.schatten(g, x, y + 3, 40, 8); K(g, x - 32, y - 22, 64, 24, 3, DUNKEL); K(g, x - 36, y - 27, 72, 7, 2, "#3a4756"); M.schrift(g, "Nr. 1", x, y - 9, 12, "#ffd75e");
    M.vieleck(g, [[x - 11, y - 48], [x - 26, y - 28], [x - 10, y - 32]], "#b98a2f"); M.vieleck(g, [[x + 11, y - 48], [x + 26, y - 28], [x + 10, y - 32]], "#b98a2f");
    g.beginPath(); g.moveTo(x, y - 106); g.quadraticCurveTo(x + 22, y - 74, x + 11, y - 32); g.lineTo(x - 11, y - 32); g.quadraticCurveTo(x - 22, y - 74, x, y - 106); g.fillStyle = M.verlauf(g, x - 16, 0, x + 16, 0, "#ffe9a3", "#cf9a33"); g.fill(); M.oval(g, x, y - 72, 6, 6, "#2f6680"); M.oval(g, x - 2, y - 74, 2, 2, "#ffffff");
  }

  // ---------- Zimmer rechts ----------
  function serverraum(g, r) {
    var x = mitte(r), y = r.wand + 44, n = r.quer ? 6 : 4, i, s;
    for (i = 0; i < n; i++) {
      var sx = x + (i - (n - 1) / 2) * 46; M.schatten(g, sx, y + 4, 23, 5); K(g, sx - 20, y - 88, 40, 92, 3, "#10182a"); K(g, sx - 16, y - 83, 32, 82, 2, "#1d2a42");
      for (s = 0; s < 7; s++) { K(g, sx - 14, y - 80 + s * 11.4, 28, 8, 1, "#2b3b59"); M.oval(g, sx + 9, y - 76 + s * 11.4, 1.8, 1.8, "#3d7f62"); }
    }
    M.schatten(g, x, y + 126, 76, 9); K(g, x - 70, y + 88, 140, 38, 5, "#24324b"); K(g, x - 76, y + 80, 152, 10, 4, "#5fe3e0"); K(g, x - 76, y + 78, 152, 9, 4, "#e6eef2");
    [-44, 0, 44].forEach(function (k) { K(g, x + k - 18, y + 52, 36, 25, 2, "#10182a"); K(g, x + k - 15, y + 55, 30, 19, 1, "#2f7f9c"); M.linie(g, [[x + k - 12, y + 68], [x + k - 4, y + 62], [x + k + 3, y + 66], [x + k + 11, y + 58]], 1.8, "#8dff9e"); });
  }
  function relax(g, r) {   // Ruheraum mit Koralle
    var x = mitte(r), y = r.wand + 140;
    M.oval(g, x, y + 8, r.chef.b * 0.36, 54, "#2f7f9c"); M.oval(g, x, y + 8, r.chef.b * 0.36 - 8, 47, "#5fb6cc");
    sessel(g, x - 74, y + 16, "#f08a6b"); sessel(g, x + 74, y + 16, "#f0c25a");
    M.schatten(g, x, y + 34, 34, 7); K(g, x - 5, y, 10, 34, 2, "#e9e2cf"); M.oval(g, x, y, 36, 12, "#ffffff"); [[-10, 18], [0, 30], [11, 21]].forEach(function (k) { M.linie(g, [[x, y - 2], [x + k[0], y - k[1]]], 6, "#f2715f"); M.oval(g, x + k[0], y - k[1], 4.6, 4.6, "#ff9c8c"); });
  }
  function testkammer(g, r) {
    var x = mitte(r), y = r.wand + 148;
    M.oval(g, x, y + 8, r.chef.b * 0.36, 50, "#b9c9cf"); M.oval(g, x, y + 8, r.chef.b * 0.36 - 8, 43, "#f6f9fa"); M.oval(g, x, y + 8, r.chef.b * 0.2, 24, "#5fe3a0"); M.oval(g, x, y + 8, r.chef.b * 0.2 - 5, 20, "#f6f9fa");
    roboter(g, x - 56, y + 18, "#d9583b"); roboter(g, x + 56, y + 18, "#3f8fb0"); roboter(g, x, y + 4, "#f0b93a");
  }
  function theke(g, r) {   // Bar mit Flaschenregal
    var x = mitte(r), b = Math.min(250, r.chef.b - 70), y = r.wand + 40, i;
    K(g, x - b / 2, y - 48, b, 46, 3, "#24121f"); for (i = 0; i * 13 < b - 16; i++) { var h = 18 + (i * 7) % 12; K(g, x - b / 2 + 8 + i * 13, y - 9 - h, 8, h, 2, ["#7dc49a", "#e0a02a", "#d9583b", "#9fd3e8", "#c79ae0"][(i * 3) % 5]); }
    g.fillStyle = "#ff9ec7"; g.fillRect(x - b / 2, y - 8, b, 2.4);
    y += 84; M.schatten(g, x, y + 5, b / 2 + 12, 9); K(g, x - b / 2, y - 42, b, 46, 5, M.verlauf(g, 0, y - 42, 0, y, "#8a4f42", "#5a302a")); K(g, x - b / 2 - 7, y - 50, b + 14, 10, 4, "#f1dcc8");
    for (i = -1; i < 2; i++) { K(g, x + i * 58 - 4, y - 65, 8, 12, 2, "rgba(225,240,248,.85)"); K(g, x + i * 58 - 4, y - 59, 8, 6, 1, i ? "#e0a02a" : "#d9583b"); var hx = x + i * 66; M.schatten(g, hx, y + 38, 14, 4); K(g, hx - 2.5, y + 14, 5, 24, 1, "#c7d3d7"); M.oval(g, hx, y + 13, 15, 6, "#b8433a"); M.oval(g, hx, y + 10, 15, 6, "#d8605a"); }
  }
  function suite(g, r, W) {   // Penthouse: der große Chef hat zwei Etagen, hier oben nur zum Angeben
    W.chefbuero(r);
    var x = mitte(r), y = r.wand + 20;
    if (r.quer) { M.schatten(g, x - 122, y + 40, 30, 6); M.linie(g, [[x - 138, y + 40], [x - 122, y], [x - 106, y + 40]], 3.4, "#8a5e3b"); M.linie(g, [[x - 140, y + 6], [x - 104, y - 14]], 9, KUPFER); M.linie(g, [[x - 144, y + 8], [x - 136, y + 4]], 12, DUNKEL); }   // Fernrohr
  }

  // ---------- Bilder an der Hallenwand (quer: x 452 bis 672) ----------
  function hallenwand(g, r, a) {
    var i;
    if (a === "lobby") {   // Wasserwand, das Wasser läuft in bewegt()
      K(g, 450, 14, 224, 118, 4, KUPFER); g.fillStyle = M.verlauf(g, 0, 18, 0, 128, "#2f8fae", "#1d5f7c"); g.fillRect(455, 19, 214, 108);
    } else if (a === "zentrale") {   // Weltkarte
      K(g, 448, 18, 228, 98, 5, "#0b1220"); K(g, 453, 23, 218, 88, 3, "#10324a");
      [[486, 50, 20, 11], [500, 82, 10, 17], [556, 46, 14, 9], [562, 76, 14, 18], [612, 48, 34, 15], [628, 70, 12, 8], [650, 92, 11, 7]].forEach(function (k) { M.oval(g, k[0], k[1], k[2], k[3], "#3f9fb0"); });
      g.fillStyle = "rgba(160,240,255,.12)"; for (i = 1; i < 10; i++) g.fillRect(453 + i * 22, 23, 1, 88); for (i = 1; i < 4; i++) g.fillRect(453, 23 + i * 22, 218, 1);
    } else if (a === "aquarium") becken(g, 446, 12, 232, 120);
    else if (a === "labor") {   // Bauplan
      K(g, 452, 22, 220, 92, 3, "#8896a0"); K(g, 456, 26, 212, 84, 1, "#2f6f9c"); g.fillStyle = "rgba(255,255,255,.14)"; for (i = 1; i < 14; i++) g.fillRect(456 + i * 15, 26, 1, 84); for (i = 1; i < 6; i++) g.fillRect(456, 26 + i * 14, 212, 1);
      var f = "rgba(255,255,255,.92)"; M.linie(g, [[540, 44], [574, 44], [574, 64], [540, 64], [540, 44]], 2, f); M.linie(g, [[534, 70], [580, 70], [580, 98], [534, 98], [534, 70]], 2, f); M.linie(g, [[526, 72], [518, 92]], 2, f); M.linie(g, [[588, 72], [598, 88]], 2, f); M.oval(g, 549, 54, 3, 3, f); M.oval(g, 565, 54, 3, 3, f);
      M.schrift(g, "ROBO 3000", 628, 98, 10.5, "#ffffff"); M.linie(g, [[480, 42], [512, 42]], 1.6, f); M.linie(g, [[480, 50], [504, 50]], 1.6, f); M.linie(g, [[480, 58], [510, 58]], 1.6, f);
    } else if (a === "bar") {   // Neonschrift
      M.form(g, 462, 34, 200, 66, 33); g.lineWidth = 9; g.strokeStyle = "rgba(255,120,180,.25)"; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = "#ff8fc0"; g.stroke(); M.schrift(g, "JAZZ", 562, 69, 40, "rgba(255,190,90,.35)"); M.schrift(g, "JAZZ", 562, 68, 38, "#ffe3a8");
    } else ausblick(g, 454, 16, 216, 98, r.etage);
  }
  function becken(g, x, y, b, h) {
    var i; K(g, x, y, b, h, 7, "#0c1d29"); g.fillStyle = M.verlauf(g, 0, y, 0, y + h, "#4fc0e0", "#1c6d95"); g.fillRect(x + 6, y + 6, b - 12, h - 12);
    g.save(); g.beginPath(); g.rect(x + 6, y + 6, b - 12, h - 12); g.clip();
    M.oval(g, x + b * 0.3, y + h, b * 0.4, 16, "#e6d3a0"); M.oval(g, x + b * 0.75, y + h, b * 0.36, 13, "#d9c48d");
    for (i = 0; i * 34 < b - 30; i++) { var px = x + 20 + i * 34, l = 24 + (i * 13) % 24; if (i % 2) M.linie(g, [[px, y + h - 8], [px - 6, y + h - 8 - l * 0.5], [px + 3, y + h - 8 - l]], 5, "#3f9a6b"); else { M.linie(g, [[px, y + h - 6], [px - 9, y + h - 24]], 5, "#f2715f"); M.linie(g, [[px, y + h - 6], [px + 8, y + h - 28]], 5, "#f2715f"); } }
    M.vieleck(g, [[x + b * 0.2, y], [x + b * 0.34, y], [x + b * 0.22, y + h], [x + b * 0.02, y + h]], "rgba(255,255,255,.12)");
    g.restore();
  }
  function kleinesBecken(r) { return r.quer ? { x: 1298, y: 22, b: 82, h: 82 } : { x: 592, y: 22, b: 92, h: 84 }; }

  // ---------- Unten im Bild: der Blick nach unten auf die Stadt ----------
  function tief(r) { return { y: r.quer ? 794 : 1096, h: r.hoehe - (r.quer ? 794 : 1096) }; }
  // Vor jeder Abteilung bleibt fester Boden, dort ist auf jeder Etage Platz für ein Managerpult.
  function scheiben(r) {
    if (!r.quer) return [[0, r.breite]];
    var x = 0, teile = [];
    BI.config.abteilungen.forEach(function (a) { var m = r.zonen[a.id].x + r.zonen[a.id].b / 2; teile.push([x, m - 66 - x]); x = m + 66; });
    return teile.concat([[x, r.breite - x]]);
  }
  function nurScheiben(g, r, y) { g.beginPath(); scheiben(r).forEach(function (s) { g.rect(s[0], y, s[1], r.hoehe - y); }); g.clip(); }
  function stadt(g, r) {
    var t = tief(r), i, m = Math.max(0.35, 1 - r.etage * 0.13), sp = 74 * m;   // höher = kleinere Häuser
    g.save(); nurScheiben(g, r, t.y);
    g.fillStyle = "#8d9ba3"; g.fillRect(0, t.y, r.breite, t.h);
    for (var z = 0; z * sp * 0.6 < t.h + 20; z++) for (i = 0; i * sp < r.breite; i++) {
      var x = i * sp + 4 * m, y = t.y + z * sp * 0.6 - 6, n = (i * 7 + z * 5) % 9;
      if (n === 4) { g.fillStyle = "#7fb374"; g.fillRect(x, y, sp - 9 * m, sp * 0.6 - 9 * m); M.oval(g, x + sp * 0.3, y + sp * 0.25, 9 * m, 7 * m, "#5c9c5a"); continue; }
      K(g, x + 4 * m, y + 4 * m, sp - 12 * m, sp * 0.6 - 10 * m, 1, "rgba(20,30,40,.3)"); K(g, x, y, sp - 12 * m, sp * 0.6 - 10 * m, 1, ["#c9d3d8", "#b7a793", "#a9bac4", "#d8cdbb", "#93a7b3"][n % 5]); K(g, x + 8 * m, y + 6 * m, 14 * m, 9 * m, 1, "rgba(40,55,65,.35)");
    }
    g.restore();
  }
  function bruestung(g, r, farbe) {
    var t = tief(r);
    scheiben(r).forEach(function (s) {
      var n = Math.max(1, Math.round(s[1] / 170)), i;
      g.fillStyle = "rgba(200,235,250,.16)"; g.fillRect(s[0], t.y, s[1], t.h);
      for (i = 0; i <= n; i++) K(g, s[0] + i * s[1] / n - 3, t.y, 6, t.h, 0, DUNKEL);
      K(g, s[0] - 3, t.y - 6, s[1] + 6, 9, 1, DUNKEL); g.fillStyle = farbe || KUPFER; g.fillRect(s[0] - 3, t.y - 7, s[1] + 6, 2.4);
    });
  }

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var a = art(r), w = r.wand;
    boden(g, r, a, W); waende(g, r, a);
    K(g, r.tuer.x - 36, w + 12, 72, 24, 3, DUNKEL); M.form(g, r.tuer.x - 32, w + 15, 64, 18, 2); g.lineWidth = 1.8; g.strokeStyle = ARTEN[a].licht; g.stroke();
    W.kueche(r);
    if (a === "lobby") W.chefbuero(r); else if (a === "zentrale") serverraum(g, r); else if (a === "aquarium") relax(g, r); else if (a === "labor") testkammer(g, r); else if (a === "bar") theke(g, r); else suite(g, r, W);
    if (a === "aquarium") { var k = kleinesBecken(r); becken(g, k.x, k.y, k.b, k.h); }
    else if (a === "lobby" || a === "penthouse" || a === "labor") W.bild(r.quer ? 1304 : 602, 32, r.quer ? 70 : 60, 52, a === "penthouse" ? "berg" : "kurve");
    if (r.quer) {
      hallenwand(g, r, a);
      if (a === "lobby") { aufzug(g, r.aufzug.x, w, 0, 1); pult(g, 566, 268, 176, KUPFER, "EMPFANG"); [964, 1000].forEach(function (x) { schranke(g, x, 322); }); palme(g, 1064, 338, 0.8); }
      else if (a === "zentrale") { globus(g, 566, 312); pult(g, 1020, 262, 96, LICHT); pult(g, 1020, 334, 96, LICHT); }
      else if (a === "aquarium") { sessel(g, 510, 296, "#3f9fb0"); sessel(g, 622, 296, "#f08a6b"); W.regal(r.regal.x, r.regal.y, 78, 92); palme(g, 1036, 330, 0.8); }
      else if (a === "labor") { werkbank(g, 566, 310); roboter(g, 990, 326, "#5fae62"); roboter(g, 1054, 306, "#7a5ea8"); }
      else if (a === "bar") { fluegel(g, 572, 322); sessel(g, 996, 330, "#8a4a78"); sessel(g, 1064, 330, "#b8433a"); }
      else { pool(g, 566, 318); statue(g, 1034, 334); }
    }
    traeger(g, r.halle.x, r, ARTEN[a].licht); traeger(g, r.chef.x, r, ARTEN[a].licht);
    BI.config.abteilungen.forEach(function (t) { W.teppich(r.zonen[t.id], t.farbe); });
    if (a !== "lobby") { stadt(g, r); bruestung(g, r); }
    else if (r.quer) [[110, 0.62], [525, 0.62], [1035, 0.62], [1465, 0.62]].forEach(function (p) { palme(g, p[0], 842, p[1]); });
  }

  // ---------- Was sich bewegt ----------
  function aufzug(g, x, w, offen, zahl) {   // Schnellaufzug aus gebürstetem Stahl
    K(g, x - 35, w - 108, 70, 108, 3, DUNKEL); g.fillStyle = LICHT; g.fillRect(x - 31, w - 104, 62, 2); g.fillStyle = "#f4ead8"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = KUPFER; g.fillRect(x - 27, w - 10, 54, 10); g.fillRect(x - 27, w - 42, 54, 3);
    var b = 27 * (1 - 0.85 * offen);
    [x - 27, x + 27 - b].forEach(function (t) { g.fillStyle = "#aebbc3"; g.fillRect(t, w - 100, b, 100); g.fillStyle = "#c9d4da"; g.fillRect(t + b * 0.25, w - 100, b * 0.22, 100); });
    if (offen < 0.05) { g.fillStyle = DUNKEL; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 18, w - 124, 36, 15, 3, DUNKEL); M.schrift(g, "▲ " + zahl, x, w - 116, 11, LICHT);
  }
  // Unten zwei hohe Glastüren zur Straße, oben der Aufzug.
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand;
    if (r.etage) { aufzug(g, x, w, offen, r.etage + 1); return; }
    K(g, x - 38, w - 116, 76, 116, 3, DUNKEL); g.fillStyle = "#cfe8f4"; g.fillRect(x - 31, w - 106, 62, 106); g.fillStyle = "#8fb3c6"; g.fillRect(x - 28, w - 78, 18, 56); g.fillRect(x - 4, w - 92, 14, 70); g.fillRect(x + 14, w - 66, 16, 44); g.fillStyle = "#6f7f88"; g.fillRect(x - 31, w - 22, 62, 22); K(g, x - 8, w - 34, 26, 11, 3, "#1d2530"); K(g, x - 3, w - 40, 15, 8, 3, "#1d2530");   // die Straße mit Limousine
    var b = 31 * (1 - 0.85 * offen);
    [x - 31, x + 31 - b].forEach(function (t, i) { g.fillStyle = "rgba(205,236,246,.5)"; g.fillRect(t, w - 106, b, 106); g.fillStyle = KUPFER; g.fillRect(i ? t + 3 : t + b - 5.5, w - 68, 2.5, 34); });
    K(g, x - 38, w - 120, 76, 14, 3, DUNKEL); g.fillStyle = KUPFER; g.fillRect(x - 38, w - 107, 76, 2);
  }

  function fische(g, x, y, b, h, takt, zahl) {
    for (var i = 0; i < zahl; i++) {
      var lang = b - 12, t = (takt * (9 + (i * 5) % 9) + i * 71) % (2 * lang), rechts = t < lang, gr = 5 + (i * 3) % 5;
      var fx = x + 6 + Math.max(gr * 1.7, Math.min(lang - gr * 1.7, rechts ? t : 2 * lang - t)), fy = y + 18 + (i * 23) % (h - 50) + Math.sin(takt * 1.4 + i) * 3, k = rechts ? 1 : -1, f = ["#ff9a3c", "#ffe066", "#f2715f", "#e8f6ff", "#b48cf0"][i % 5];
      M.vieleck(g, [[fx - k * gr * 0.8, fy], [fx - k * gr * 1.7, fy - gr * 0.6], [fx - k * gr * 1.7, fy + gr * 0.6]], f); M.oval(g, fx, fy, gr, gr * 0.6, f); M.oval(g, fx + k * gr * 0.5, fy - gr * 0.12, 1.2, 1.2, "#12202a");
    }
    for (i = 0; i < 4; i++) { var s = (takt * 16 + i * 31) % (h - 20); M.oval(g, x + b * (0.2 + i * 0.2), y + h - 10 - s, 1.8, 1.8, "rgba(255,255,255,.6)"); }
  }
  function wolken(g, r, takt) {   // ziehen unter dem Fenster vorbei, je höher, desto mehr
    var t = tief(r), n = r.etage, lang = r.breite + 260;
    g.save(); nurScheiben(g, r, t.y + 3);
    for (var i = 0; i < n; i++) {
      var x = (takt * (7 + i * 2) + i * 397) % lang - 130, y = t.y + t.h * (0.35 + (i * 3 % 5) / 8);
      [[0, 0, 62, 12], [-30, 4, 38, 9], [32, 3, 40, 10], [6, -7, 30, 10]].forEach(function (k) { M.oval(g, x + k[0], y + k[1], k[2], k[3], "rgba(255,255,255,.82)"); });
    }
    g.restore();
  }
  function hubschrauber(g, x, y, takt) {
    M.oval(g, x, y, 11, 6, "#d9583b"); M.oval(g, x + 5, y - 1, 5, 4, "#cdeaf5"); M.linie(g, [[x - 9, y - 1], [x - 24, y - 3]], 2.6, "#d9583b"); M.linie(g, [[x - 24, y - 7], [x - 24, y + 1]], 2, "#8f3324"); M.linie(g, [[x - 6, y + 8], [x + 8, y + 8]], 1.4, "#22313a");
    var b = 6 + Math.abs(Math.sin(takt * 34)) * 12; M.linie(g, [[x - b, y - 8], [x + b, y - 8]], 1.8, "rgba(30,45,55,.75)");
  }
  function bewegt(g, r, takt) {
    var a = art(r), i;
    if (a !== "lobby") wolken(g, r, takt);
    if (a === "aquarium") { var k = kleinesBecken(r); fische(g, k.x, k.y, k.b, k.h, takt + 40, 4); }
    if (a === "zentrale") {   // Lämpchen an den Servern
      var n = r.quer ? 6 : 4, x = mitte(r), y = r.wand + 44;
      for (i = 0; i < n; i++) for (var s = 0; s < 7; s++) if (Math.sin(takt * (2 + (i * 3 + s) % 5) + i * 2 + s * 5) > 0) M.oval(g, x + (i - (n - 1) / 2) * 46 + 9, y - 76 + s * 11.4, 2, 2, (i + s) % 4 ? "#6dff9a" : "#ffd75e");
    }
    if (!r.quer) return;
    if (a === "lobby") {   // Wasser läuft die Wand hinunter
      for (i = 0; i < 26; i++) { var wy = (takt * (46 + (i * 7) % 24) + i * 37) % 96; g.fillStyle = i % 3 ? "rgba(255,255,255,.28)" : "rgba(170,235,255,.5)"; g.fillRect(458 + i * 8.1, 19 + wy, 2.6, 12); }
      M.schrift(g, "IMPERIUM", 563, 74, 34, "#ffffff");
    } else if (a === "zentrale") {   // Büros auf der ganzen Welt melden sich
      [[486, 48], [502, 84], [556, 46], [564, 80], [606, 46], [632, 52], [650, 92]].forEach(function (p, i) { var t = (takt * 0.7 + i * 0.37) % 1; g.beginPath(); g.arc(p[0], p[1], 3 + t * 10, 0, Math.PI * 2); g.lineWidth = 1.6; g.strokeStyle = "rgba(255,215,94," + (1 - t).toFixed(2) + ")"; g.stroke(); M.oval(g, p[0], p[1], 2.8, 2.8, "#ffd75e"); });
    } else if (a === "aquarium") fische(g, 446, 12, 232, 120, takt, 11);
    else if (a === "bar") [0, 1, 2].forEach(function (i) { var t = (takt * 0.32 + i / 3) % 1; g.globalAlpha = Math.sin(t * Math.PI); var nx = 560 + i * 24 + Math.sin(takt * 2 + i) * 6, ny = 210 - t * 58; M.oval(g, nx, ny, 4.6, 3.6, "#ffd75e"); M.linie(g, [[nx + 4, ny], [nx + 4, ny - 15], [nx + 11, ny - 11]], 2, "#ffd75e"); g.globalAlpha = 1; });
    else if (a === "penthouse") {   // Blubbern im Pool, draußen fliegt ein Hubschrauber vorbei
      for (i = 0; i < 9; i++) { var b = (takt * 0.9 + i * 0.29) % 1; M.oval(g, 500 + (i * 41) % 120, 312 - (i * 5) % 11, 1.5 + b * 4, 1 + b * 2, "rgba(255,255,255," + (0.75 * (1 - b)).toFixed(2) + ")"); }
      g.save(); g.beginPath(); g.rect(454, 16, 216, 98); g.clip(); hubschrauber(g, 420 + (takt * 24) % 560, 48 + Math.sin(takt * 1.3) * 5, takt); g.restore();
    }
  }

  BI.looks = BI.looks || {};
  BI.looks.wolkenkratzer = { fest: fest, tuer: tuer, fensterDa: function () { return false; }, bewegt: bewegt,   // die Fenster malt waende()
    teile: { ausblick: ausblick, stadt: stadt, bruestung: bruestung, wolken: wolken, sessel: sessel, palme: palme, platten: platten, mitte: mitte } };   // nutzt auch der Mega-Tower
})();
