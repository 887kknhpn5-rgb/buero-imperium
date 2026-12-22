// Malt alles, was es im Laden gibt: Kaffeemaschine, Snackautomat, Stühle, Tische und Lampen in jeder Stufe.
// x, y ist immer die Mitte unten. Stufe 0 bei Stuhl, Tisch und Lampe ist die Grundausstattung.
(function () {
  var M = BI.malen, K = M.kasten;

  function kaffee(g, x, y, s, takt, laeuft) {
    var b = [0, 26, 34, 42][s], h = [0, 36, 40, 42][s], l = x - b / 2, o = y - h;
    var farbe = [0, "#33424a", "#b9c5ca", "#a5382a"][s];
    K(g, l + 2, y - 2, b, 4, 2, "rgba(38,24,12,.25)");
    K(g, l, o, b, h, 4, M.verlauf(g, l, 0, l + b, 0, M.heller(farbe, 0.2), M.dunkler(farbe, 0.15)));
    K(g, l + 4, o + 15, b - 8, h - 20, 2, "#1d282d");   // hier steht die Tasse
    K(g, l, y - 5, b, 5, 2, M.dunkler(farbe, 0.35));
    if (s === 1) {   // Glaskanne
      K(g, x - 7, y - 17, 14, 12, 3, "rgba(200,230,240,.75)"); K(g, x - 7, y - 12, 14, 7, 3, "#5a3520");
      M.oval(g, x + 7, o + 7, 2, 2, "#ff6a4a");
    } else {
      K(g, l + 5, o + 4, b * 0.45, 7, 1.5, "#8fe0ff");
      M.oval(g, l + b - 8, o + 7.5, 2.6, 2.6, "#ffd75e");
      (s === 3 ? [-9, 9] : [0]).forEach(function (d) { K(g, x + d - 3, o + 14, 6, 5, 1, "#dfe6e8"); K(g, x + d - 4, y - 13, 8, 8, 2, "#ffffff"); });
      if (s === 3) { K(g, l + 3, o - 3, b - 6, 4, 2, "#e0b84a"); K(g, l + 5, o - 8, 8, 5, 1, "#ffffff"); K(g, l + 15, o - 8, 8, 5, 1, "#ffffff"); }
    }
    if (laeuft) dampf(g, x, y - 18, takt);
  }

  function dampf(g, x, y, takt) {
    [0, 1, 2].forEach(function (i) {
      var t = (takt * 0.7 + i / 3) % 1;
      g.save(); g.globalAlpha = 0.65 * (1 - t); M.oval(g, x + Math.sin(t * 7 + i) * 3, y - t * 30, 2.5 + t * 4, 2.5 + t * 4, "#ffffff"); g.restore();
    });
  }

  function snack(g, x, y, s, takt) {
    var b = [0, 46, 52, 56][s], h = [0, 86, 96, 102][s], l = x - b / 2, o = y - h, farbe = [0, "#3f6f86", "#a5382a", "#5b3f8f"][s];
    M.schatten(g, x, y + 1, b / 2 + 4, 6);
    K(g, l, o, b, h, 4, M.verlauf(g, l, 0, l + b, 0, M.heller(farbe, 0.15), M.dunkler(farbe, 0.15)));
    if (s > 1) { K(g, l + 4, o + 4, b - 8, 11, 2, s === 3 ? (takt % 1.6 < 0.8 ? "#ffd75e" : "#ff9d5c") : "#ffe9a8"); M.schrift(g, "SNACKS", x, o + 10, 9, "#3d2412"); }
    var oben = o + (s > 1 ? 19 : 7), glas = b - 18, hoch = y - 22 - oben, reihen = s + 2, t = hoch / reihen, bunt = ["#eeb032", "#d9583b", "#5fae62", "#4aa3e0", "#f28fb0", "#fff3e6"];
    K(g, l + 4, oben, glas, hoch, 2, s === 3 ? "#fdf6dc" : "#dfeff4");
    for (var r = 0; r < reihen; r++) {
      for (var i = 0; i < 4; i++) {
        var px = l + 6 + i * (glas - 4) / 4, u = oben + (r + 1) * t - 2;
        if (s > 1 && r >= reihen - (s - 1)) { K(g, px + 1, u - t + 4, 5, t - 5, 1.5, bunt[(i + 3) % 5]); K(g, px + 2, u - t + 2.5, 3, 2, 0.5, "#ffffff"); }
        else K(g, px, u - t * 0.62, 7, t * 0.62, 1, bunt[(i * 2 + r) % 6]);
      }
      g.fillStyle = "#8d9aa0"; g.fillRect(l + 4, oben + (r + 1) * t - 2, glas, 1.6);
    }
    M.vieleck(g, [[l + 6, oben + 2], [l + 14, oben + 2], [l + 6, oben + 20]], "rgba(255,255,255,.5)");
    K(g, l + b - 11, oben + 4, 7, 12, 1, "#1d282d"); K(g, l + b - 10, oben + 5, 5, 4, 0.5, "#7dffa0"); K(g, l + b - 9, oben + 20, 3, 8, 1, "#d8dfe2");
    K(g, l + 7, y - 17, glas - 6, 10, 2, "#1d282d");
  }

  function stuhl(g, x, y, s) {
    M.schatten(g, x, y + 4, 21, 6);
    M.linie(g, [[x, y - 8], [x, y + 2]], 5, "#2a353b");
    if (!s) { K(g, x - 18, y - 45, 36, 42, 10, M.verlauf(g, x - 18, 0, x + 18, 0, "#53646d", "#36444b")); return; }
    if (s === 1) {   // breiter, dick gepolstert
      K(g, x - 22, y - 52, 44, 49, 13, M.verlauf(g, x - 22, 0, x + 22, 0, "#4c86a8", "#2f6485")); K(g, x - 17, y - 47, 34, 36, 9, "#5f9abb");
    } else if (s === 2) {   // Netzrücken, Kopfstütze und Armlehnen
      K(g, x - 13, y - 74, 26, 13, 5, "#2b3a42"); K(g, x - 3, y - 64, 6, 14, 1, "#8d9aa0");
      K(g, x - 23, y - 56, 46, 52, 12, "#2b3a42"); K(g, x - 18, y - 51, 36, 40, 8, "#6f858f");
      for (var i = 0; i < 7; i++) { g.fillStyle = "rgba(43,58,66,.5)"; g.fillRect(x - 18, y - 47 + i * 5, 36, 1.4); }
      [-1, 1].forEach(function (k) { K(g, x + k * 26 - 4, y - 27, 8, 5, 2, "#1d282d"); });
    } else {   // Gaming-Stuhl
      M.vieleck(g, [[x - 16, y - 80], [x + 16, y - 80], [x + 25, y - 52], [x + 21, y - 4], [x - 21, y - 4], [x - 25, y - 52]], "#20282d");
      M.vieleck(g, [[x - 15, y - 78], [x - 9, y - 78], [x - 13, y - 50], [x - 11, y - 6], [x - 19, y - 6], [x - 23, y - 52]], "#e0392b");
      M.vieleck(g, [[x + 15, y - 78], [x + 9, y - 78], [x + 13, y - 50], [x + 11, y - 6], [x + 19, y - 6], [x + 23, y - 52]], "#e0392b");
      K(g, x - 10, y - 75, 20, 11, 4, "#39444a");
      [-1, 1].forEach(function (k) { K(g, x + k * 27 - 4, y - 28, 8, 6, 2, "#e0392b"); });
    }
  }

  // Tischplatte und Front. Oben drauf malt zeichnen.js weiter.
  function tisch(g, x, y, farbe, s, takt) {
    var b = 118, platte = [["#e8c698", "#d3a66f", "#a87a48"], ["#b9814e", "#98633a", "#6b4326"], ["#ffffff", "#e6ecee", "#aab8bd"], ["#4a5a63", "#33424a", "#1d282d"]][s];
    M.schatten(g, x, y + 8, b / 2 + 4, 7);
    if (s === 3) {   // Schein vom LED-Streifen auf dem Boden
      var ton = "hsla(" + Math.round(takt * 40 % 360) + ",90%,62%,";
      M.oval(g, x, y + 8, b / 2 + 12, 11, ton + ".3)");
    }
    var bein = ["#3d4a50", "#6b4326", "#c3cdd1", "#1d282d"][s], dick = s ? 7 : 5;
    K(g, x - b / 2 + 4, y - 17, dick, 25, 1, bein); K(g, x + b / 2 - 4 - dick, y - 17, dick, 25, 1, bein);
    if (s > 1) { K(g, x - b / 2, y + 5, dick + 8, 4, 2, bein); K(g, x + b / 2 - dick - 8, y + 5, dick + 8, 4, 2, bein); }
    K(g, x - b / 2 + 9, y - 18, b - 18, 20, 2, M.verlauf(g, 0, y - 18, 0, y + 2, M.heller(farbe, 0.2), farbe));
    K(g, x - b / 2, y - 42, b, 26, s === 2 ? 8 : 4, M.verlauf(g, 0, y - 42, 0, y - 16, platte[0], platte[1]));
    if (s === 1) { g.fillStyle = "rgba(80,45,20,.28)"; [-36, -30, -24].forEach(function (d, i) { g.fillRect(x - b / 2 + 8 + i * 22, y + d, 46, 1.2); }); }
    g.fillStyle = platte[2]; g.fillRect(x - b / 2 + 2, y - 18, b - 4, 3);
    if (s === 3) K(g, x - b / 2 + 2, y - 18, b - 4, 3.4, 1.5, ton + "1)");
  }

  // Schreibtischlampe, y = Tischplatte
  function lampe(g, x, y, s, farbe) {
    var licht = ["", "rgba(255,214,120,.", "rgba(235,248,255,.", "rgba(255,225,150,."][s];
    if (s) { M.oval(g, x + 9, y - 3, 22 + s * 4, 9 + s, licht + "4)"); M.vieleck(g, [[x + 3, y - 22], [x + 13, y - 22], [x + 29, y - 1], [x - 9, y - 1]], licht + "38)"); }
    if (s < 2) {
      M.oval(g, x, y, 6, 2.6, "#33424a"); M.linie(g, [[x, y - 1], [x - 4, y - 16], [x + 6, y - 25]], 2, "#33424a");
      if (s) M.oval(g, x + 7, y - 20, 5.5, 4.5, "#fff1b8");
      M.vieleck(g, [[x + 3, y - 29], [x + 13, y - 23], [x + 9, y - 17], [x + 1, y - 23]], farbe);
    } else if (s === 2) {   // flache Tageslichtlampe
      M.oval(g, x, y, 7, 2.8, "#c3cdd1"); M.linie(g, [[x, y - 1], [x, y - 28], [x + 20, y - 30]], 3, "#dfe6e8");
      K(g, x + 3, y - 33, 24, 4, 2, "#ffffff"); K(g, x + 4, y - 29.5, 22, 2.5, 1, "#e4f6ff");
    } else {   // goldener Bogen mit Kugel
      M.oval(g, x, y, 7, 3, "#b98a2e");
      g.beginPath(); g.moveTo(x, y - 1); g.bezierCurveTo(x - 7, y - 34, x + 8, y - 46, x + 14, y - 31); g.lineWidth = 2.6; g.strokeStyle = "#e0b84a"; g.stroke();
      M.oval(g, x + 14, y - 24, 11, 11, "rgba(255,225,150,.4)"); M.oval(g, x + 14, y - 24, 7, 7, "#fff3c4"); M.oval(g, x + 14, y - 30, 4, 2, "#e0b84a");
    }
  }

  // Bild für den Laden: zeigt die Stufe groß auf einer kleinen Leinwand (168 x 168 Bildpunkte).
  function bild(leinwand, id, s) {
    var g = leinwand.getContext("2d");
    function gross(m, x, y) { g.setTransform(m, 0, 0, m, x, y); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 168, 168);
    K(g, 0, 0, 168, 168, 30, "#e9e4da");
    if (id === "kaffee") { gross(2.8, 84, 150); kaffee(g, 0, 0, s, 0, false); }
    if (id === "snack") { gross(1.42, 84, 156); snack(g, 0, 0, s, 0); }
    if (id === "stuehle") { gross(1.75, 84, 150); stuhl(g, 0, 0, s); }
    if (id === "tische") { gross(1.3, 84, 112); tisch(g, 0, 0, "#3f8fb0", s, 5); }
    if (id === "lampen") { gross(3, 62, 138); lampe(g, 0, 0, s, "#d9583b"); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  BI.ausstattung = { kaffee: kaffee, snack: snack, stuhl: stuhl, tisch: tisch, lampe: lampe, bild: bild };
})();
