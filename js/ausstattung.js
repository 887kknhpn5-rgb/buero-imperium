// Malt alles, was es im Laden gibt: Kaffeemaschine, Snackautomat, PCs, Stühle, Tische und Lampen in jeder Stufe.
// x, y ist immer die Mitte unten. Stufe 0 bei Stuhl, Tisch und Lampe ist die Grundausstattung.
(function () {
  var M = BI.malen, K = M.kasten;

  function kaffee(g, x, y, s, takt, laeuft) {
    var b = [0, 26, 34, 42, 46, 48, 44][s], h = [0, 36, 40, 42, 44, 46, 44][s], l = x - b / 2, o = y - h;
    var farbe = [0, "#33424a", "#b9c5ca", "#a5382a", "#2f6f63", "#d9a83a", "#e8eef0"][s];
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
      (s > 2 && s < 6 ? [-9, 9] : [0]).forEach(function (d) { K(g, x + d - 3, o + 14, 6, 5, 1, "#dfe6e8"); K(g, x + d - 4, y - 13, 8, 8, 2, "#ffffff"); });
      if (s === 4) [-10, 6].forEach(function (d) { M.vieleck(g, [[x + d - 7, o - 14], [x + d + 7, o - 14], [x + d + 3, o], [x + d - 3, o]], "rgba(200,230,240,.8)"); M.vieleck(g, [[x + d - 5.5, o - 9], [x + d + 5.5, o - 9], [x + d + 3, o], [x + d - 3, o]], "#5a3520"); });   // Bohnen im Mahlwerk
      if (s === 5) { K(g, l + 2, o - 3, b - 4, 4, 2, "#fff0b8"); M.vieleck(g, [[x - 9, o - 3], [x - 11, o - 13], [x - 5, o - 8], [x, o - 15], [x + 5, o - 8], [x + 11, o - 13], [x + 9, o - 3]], "#ffd75e"); }
      if (s === 6) {   // Roboter mit Kopf und zwei Armen
        K(g, x - 3, o - 5, 6, 6, 1, "#8d9aa0"); K(g, x - 13, o - 23, 26, 19, 6, "#f4f8f9"); K(g, x - 10, o - 18, 20, 9, 4, "#1d282d");
        [-5, 5].forEach(function (d) { M.oval(g, x + d, o - 13.5, 2.4, takt % 4 < 0.15 ? 0.5 : 2.4, "#6fe3ff"); });
        M.linie(g, [[x, o - 23], [x, o - 28]], 1.6, "#8d9aa0"); M.oval(g, x, o - 29, 2.4, 2.4, "#ff6a4a");
        [-1, 1].forEach(function (k) { M.linie(g, [[x + k * 22, o + 8], [x + k * 28, o + 17], [x + k * 17, y - 9 + Math.sin(takt * 2 + k) * 1.5]], 4, "#b9c5ca"); });
      }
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
    var b = [0, 46, 52, 56, 58, 58, 58][s], h = [0, 86, 96, 102, 102, 102, 102][s], l = x - b / 2, o = y - h, farbe = [0, "#3f6f86", "#a5382a", "#5b3f8f", "#2f8fb0", "#e07aa0", "#d9a83a"][s];
    M.schatten(g, x, y + 1, b / 2 + 4, 6);
    K(g, l, o, b, h, 4, M.verlauf(g, l, 0, l + b, 0, M.heller(farbe, 0.15), M.dunkler(farbe, 0.15)));
    if (s > 1) { K(g, l + 4, o + 4, b - 8, 11, 2, s > 2 ? (takt % 1.6 < 0.8 ? "#ffd75e" : "#ff9d5c") : "#ffe9a8"); M.schrift(g, ["SNACKS", "SNACKS", "SNACKS + EIS", "DONUTS", "SNACKS"][s - 2], x, o + 10, s === 4 ? 7.5 : 9, "#3d2412"); }
    var oben = o + (s > 1 ? 19 : 7), glas = b - 18, hoch = y - 22 - oben, reihen = Math.min(5, s + 2), t = hoch / reihen, bunt = ["#eeb032", "#d9583b", "#5fae62", "#4aa3e0", "#f28fb0", "#fff3e6"];
    K(g, l + 4, oben, glas, hoch, 2, s > 2 ? "#fdf6dc" : "#dfeff4");
    for (var r = 0; r < reihen; r++) {
      for (var i = 0; i < 4; i++) {
        var px = l + 6 + i * (glas - 4) / 4, u = oben + (r + 1) * t - 2;
        if (s === 5 && r < 3) { M.oval(g, px + 3.5, u - t * 0.36, 4.4, 4.4, bunt[(i + r) % 2 ? 4 : 1]); M.oval(g, px + 3.5, u - t * 0.36, 1.6, 1.6, "#fdf6dc"); }
        else if (s === 4 && r >= 3) { M.vieleck(g, [[px, u - 5], [px + 7, u - 5], [px + 3.5, u + 1]], "#d9a066"); M.oval(g, px + 3.5, u - 7, 4, 3.6, bunt[(i * 2 + r + 1) % 6]); }
        else if (s > 1 && r >= reihen - (Math.min(3, s) - 1)) { K(g, px + 1, u - t + 4, 5, t - 5, 1.5, bunt[(i + 3) % 5]); K(g, px + 2, u - t + 2.5, 3, 2, 0.5, "#ffffff"); }
        else K(g, px, u - t * 0.62, 7, t * 0.62, 1, bunt[(i * 2 + r) % 6]);
      }
      g.fillStyle = "#8d9aa0"; g.fillRect(l + 4, oben + (r + 1) * t - 2, glas, 1.6);
    }
    M.vieleck(g, [[l + 6, oben + 2], [l + 14, oben + 2], [l + 6, oben + 20]], "rgba(255,255,255,.5)");
    K(g, l + b - 11, oben + 4, 7, 12, 1, "#1d282d"); K(g, l + b - 10, oben + 5, 5, 4, 0.5, "#7dffa0"); K(g, l + b - 9, oben + 20, 3, 8, 1, "#d8dfe2");
    K(g, l + 7, y - 17, glas - 6, 10, 2, "#1d282d");
    if (s === 6) { K(g, l - 2, o - 4, b + 4, 6, 3, "#fff0b8"); M.vieleck(g, [[x - 13, o - 4], [x - 15, o - 17], [x - 7, o - 10], [x, o - 20], [x + 7, o - 10], [x + 15, o - 17], [x + 13, o - 4]], "#ffd75e"); [-15, 0, 15].forEach(function (d) { M.oval(g, x + d, o - (d ? 17 : 20), 2, 2, "#e0392b"); }); }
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
    } else if (s === 4) {   // Chefsessel aus Leder
      K(g, x - 25, y - 80, 50, 77, 15, M.verlauf(g, x - 25, 0, x + 25, 0, "#8a5230", "#5c3219")); K(g, x - 19, y - 74, 38, 64, 10, "#96603b");
      [[-9, -60], [9, -60], [-9, -40], [9, -40], [0, -50]].forEach(function (p) { M.oval(g, x + p[0], y + p[1], 1.7, 1.7, "#4a2a18"); });
      [-1, 1].forEach(function (k) { K(g, x + k * 28 - 5, y - 32, 10, 24, 5, "#5c3219"); });
    } else if (s === 5) {   // Massagesessel mit Lichtern
      K(g, x - 28, y - 82, 56, 80, 18, M.verlauf(g, x - 28, 0, x + 28, 0, "#fbf7ee", "#d5ccbb")); K(g, x - 18, y - 78, 36, 17, 8, "#c9d9e0"); K(g, x - 20, y - 57, 40, 48, 9, "#e6ddcc");
      [0, 1, 2].forEach(function (i) { [-9, 9].forEach(function (d) { M.oval(g, x + d, y - 48 + i * 13, 3.4, 3.4, "#b9ab92"); }); });
      [-1, 1].forEach(function (k) { K(g, x + k * 30 - 6, y - 36, 12, 30, 6, "#d5ccbb"); K(g, x + k * 30 - 3, y - 32, 6, 3, 1.5, "#4fc3e8"); });
    } else if (s === 6) {   // Goldener Thron
      M.vieleck(g, [[x - 26, y - 4], [x - 28, y - 74], [x - 23, y - 88], [x - 13, y - 79], [x, y - 98], [x + 13, y - 79], [x + 23, y - 88], [x + 28, y - 74], [x + 26, y - 4]], "#d9a83a");
      M.vieleck(g, [[x - 19, y - 8], [x - 21, y - 68], [x, y - 82], [x + 21, y - 68], [x + 19, y - 8]], "#a02338");
      M.oval(g, x, y - 90, 3, 3, "#e0392b"); [-1, 1].forEach(function (k) { M.oval(g, x + k * 23, y - 87, 3, 3, "#4fc3e8"); K(g, x + k * 30 - 5, y - 36, 10, 30, 3, "#e8c055"); M.oval(g, x + k * 30, y - 37, 6, 5, "#ffd75e"); });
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
    var b = 118, platte = [["#e8c698", "#d3a66f", "#a87a48"], ["#b9814e", "#98633a", "#6b4326"], ["#ffffff", "#e6ecee", "#aab8bd"], ["#4a5a63", "#33424a", "#1d282d"], ["#d6f0f6", "#a9d8e4", "#5f9fb0"], ["#ffffff", "#e3dfdc", "#d9a83a"], ["#2b3440", "#171d25", "#0d1117"]][s];
    var led = s === 3 || s === 6;
    M.schatten(g, x, y + 8, b / 2 + 4, 7);
    if (led) {   // Schein vom LED-Streifen auf dem Boden
      var ton = "hsla(" + Math.round(takt * 40 % 360) + ",90%,62%,";
      M.oval(g, x, y + 8, b / 2 + 12, 11, ton + ".3)");
    }
    var bein = ["#3d4a50", "#6b4326", "#c3cdd1", "#1d282d", "#8d9aa0", "#d9a83a", "#d9a83a"][s], dick = s ? 7 : 5;
    K(g, x - b / 2 + 4, y - 17, dick, 25, 1, bein); K(g, x + b / 2 - 4 - dick, y - 17, dick, 25, 1, bein);
    if (s > 1) { K(g, x - b / 2, y + 5, dick + 8, 4, 2, bein); K(g, x + b / 2 - dick - 8, y + 5, dick + 8, 4, 2, bein); }
    K(g, x - b / 2 + 9, y - 18, b - 18, 20, 2, M.verlauf(g, 0, y - 18, 0, y + 2, M.heller(farbe, 0.2), farbe));
    K(g, x - b / 2, y - 42, b, 26, s === 2 ? 8 : 4, M.verlauf(g, 0, y - 42, 0, y - 16, platte[0], platte[1]));
    if (s === 1) { g.fillStyle = "rgba(80,45,20,.28)"; [-36, -30, -24].forEach(function (d, i) { g.fillRect(x - b / 2 + 8 + i * 22, y + d, 46, 1.2); }); }
    g.fillStyle = platte[2]; g.fillRect(x - b / 2 + 2, y - 18, b - 4, 3);
    if (s === 4) [-34, -8, 22].forEach(function (d) { M.vieleck(g, [[x + d, y - 41], [x + d + 9, y - 41], [x + d - 3, y - 19], [x + d - 12, y - 19]], "rgba(255,255,255,.4)"); });
    if (s === 5) [[[-50, -36], [-28, -31], [-12, -37], [8, -28]], [[14, -40], [28, -32], [52, -29]], [[-42, -22], [-24, -25], [-4, -21]]].forEach(function (p) { M.linie(g, p.map(function (q) { return [x + q[0], y + q[1]]; }), 1.2, "#b9b2ae"); });
    if (s === 6) { M.linie(g, [[x - b / 2 + 4, y - 39], [x + b / 2 - 4, y - 39]], 1.6, "#d9a83a"); [-52, 46].forEach(function (d) { [0, 1, 2].forEach(function (i) { K(g, x + d, y - 35 + i * 5, 6, 3, 1, Math.floor(takt * 2 + i + d) % 3 ? "#3a4654" : ["#ff6a4a", "#7dffa0", "#6fd0ff"][i]); }); }); }
    if (led) K(g, x - b / 2 + 2, y - 18, b - 4, 3.4, 1.5, ton + "1)");
  }

  // Schreibtischlampe, y = Tischplatte
  function lampe(g, x, y, s, farbe, takt) {
    takt = takt || 0;
    var licht = ["", "rgba(255,214,120,.", "rgba(235,248,255,.", "rgba(255,225,150,.", "rgba(255,130,90,.", "", "rgba(170,225,255,."][s];
    if (s === 5) M.oval(g, x + 2, y - 6, 26, 13, "hsla(" + Math.round(takt * 50 % 360) + ",90%,65%,.35)");
    else if (s > 3) M.oval(g, x + 2, y - 8, 28, 15, licht + "35)");
    else if (s) { M.oval(g, x + 9, y - 3, 22 + s * 4, 9 + s, licht + "4)"); M.vieleck(g, [[x + 3, y - 22], [x + 13, y - 22], [x + 29, y - 1], [x - 9, y - 1]], licht + "38)"); }
    if (s < 2) {
      M.oval(g, x, y, 6, 2.6, "#33424a"); M.linie(g, [[x, y - 1], [x - 4, y - 16], [x + 6, y - 25]], 2, "#33424a");
      if (s) M.oval(g, x + 7, y - 20, 5.5, 4.5, "#fff1b8");
      M.vieleck(g, [[x + 3, y - 29], [x + 13, y - 23], [x + 9, y - 17], [x + 1, y - 23]], farbe);
    } else if (s === 2) {   // flache Tageslichtlampe
      M.oval(g, x, y, 7, 2.8, "#c3cdd1"); M.linie(g, [[x, y - 1], [x, y - 28], [x + 20, y - 30]], 3, "#dfe6e8");
      K(g, x + 3, y - 33, 24, 4, 2, "#ffffff"); K(g, x + 4, y - 29.5, 22, 2.5, 1, "#e4f6ff");
    } else if (s === 4) {   // Lavalampe
      M.vieleck(g, [[x - 6, y - 32], [x + 6, y - 32], [x + 8, y - 9], [x - 8, y - 9]], "#ff9d5c");
      [0, 1, 2].forEach(function (i) { var t = (takt * 0.12 + i / 3) % 1; M.oval(g, x + Math.sin(i * 3 + takt * 0.6) * 2.5, y - 12 - t * 17, 3.2, 3.8, "#e0392b"); });
      M.vieleck(g, [[x - 4, y - 38], [x + 4, y - 38], [x + 6, y - 32], [x - 6, y - 32]], "#c3cdd1"); M.vieleck(g, [[x - 8, y - 9], [x + 8, y - 9], [x + 5, y - 5], [x + 9, y + 1], [x - 9, y + 1], [x - 5, y - 5]], "#c3cdd1");
    } else if (s === 5) {   // Lichtstab in wechselnden Farben
      M.oval(g, x, y, 8, 3, "#1b2328"); K(g, x - 3.5, y - 45, 7, 45, 3.5, "#1b2328");
      for (var i = 0; i < 8; i++) K(g, x - 2, y - 43 + i * 5, 4, 5.2, 0.5, "hsl(" + Math.round((takt * 50 + i * 28) % 360) + ",95%,65%)");
    } else if (s === 6) {   // schwebende Kristallkugel
      var hoch = Math.sin(takt * 1.6) * 1.6;
      M.vieleck(g, [[x - 9, y + 1], [x + 9, y + 1], [x + 5, y - 7], [x - 5, y - 7]], "#d9a83a"); M.oval(g, x, y - 7, 6, 2, "#ffd75e");
      M.oval(g, x, y - 24 + hoch, 16, 16, "rgba(170,225,255,.35)"); M.oval(g, x, y - 24 + hoch, 11, 11, "#9fdcff"); M.oval(g, x + 2, y - 22 + hoch, 7, 7, "#d9a6ff"); M.oval(g, x - 3.5, y - 28 + hoch, 3.4, 3, "#ffffff");
    } else {   // goldener Bogen mit Kugel
      M.oval(g, x, y, 7, 3, "#b98a2e");
      g.beginPath(); g.moveTo(x, y - 1); g.bezierCurveTo(x - 7, y - 34, x + 8, y - 46, x + 14, y - 31); g.lineWidth = 2.6; g.strokeStyle = "#e0b84a"; g.stroke();
      M.oval(g, x + 14, y - 24, 11, 11, "rgba(255,225,150,.4)"); M.oval(g, x + 14, y - 24, 7, 7, "#fff3c4"); M.oval(g, x + 14, y - 30, 4, 2, "#e0b84a");
    }
  }

  // PC von hinten, y = Vorderkante auf der Tischplatte. an = da arbeitet gerade jemand.
  function bunt(takt, plus) { return "hsl(" + Math.round((takt * 60 + plus) % 360) + ",90%,62%)"; }
  function monitor(g, x, y, b, h, farbe) {
    K(g, x - 8, y - 2, 16, 3, 1.5, M.dunkler(farbe, 0.35)); K(g, x - 2.5, y - 9, 5, 8, 1, M.dunkler(farbe, 0.2));
    K(g, x - b / 2, y - 7 - h, b, h, 3, M.verlauf(g, 0, y - 7 - h, 0, y - 7, M.heller(farbe, 0.18), farbe));
    K(g, x - 5, y - h / 2 - 10, 10, 6, 1.5, M.dunkler(farbe, 0.25));
  }
  function pc(g, x, y, s, takt, an) {
    if (an) M.oval(g, x, y - 21, [22, 22, 34, 34, 36, 36, 42][s], 9, "rgba(190,230,255,.28)");
    if (!s) {
      K(g, x - 16, y - 23, 32, 21, 3, M.verlauf(g, 0, y - 23, 0, y - 2, "#c4ced2", "#93a1a7")); M.oval(g, x, y - 13, 2.4, 2.4, "#f4f8f9");
      K(g, x - 18, y - 3, 36, 3, 1.5, "#7b898f");
    } else if (s === 1) monitor(g, x, y, 36, 21, "#4b5a62");
    else if (s === 2) { monitor(g, x, y, 62, 23, "#3b484f"); K(g, x - 14, y - 2, 28, 3, 1.5, "#27333a"); }
    else if (s === 3) { monitor(g, x - 17.5, y, 33, 22, "#2f3c43"); monitor(g, x + 17.5, y, 33, 22, "#2f3c43"); }
    else if (s === 4) { monitor(g, x, y - 20, 36, 19, "#55636b"); monitor(g, x - 18.5, y, 35, 22, "#2f3c43"); monitor(g, x + 18.5, y, 35, 22, "#2f3c43"); }
    else if (s === 5) {
      [-1, 1].forEach(function (k) {
        var mx = x + k * 18.5;
        K(g, mx - 19, y - 32, 38, 27, 4, bunt(takt, k * 60 + 60)); monitor(g, mx, y, 34, 23, "#1b2328");
        M.linie(g, [[mx - 9, y - 26], [mx - 4, y - 12]], 1.8, bunt(takt, 200)); M.linie(g, [[mx + 9, y - 26], [mx + 4, y - 12]], 1.8, bunt(takt, 200));
      });
    } else {   // breiter weißer Bildschirm mit Goldrand und leuchtendem Kern
      M.oval(g, x, y - 20, 46, 20, "rgba(110,227,255,.25)");
      K(g, x - 40, y - 36, 80, 31, 7, "#d9a83a"); K(g, x - 38, y - 34, 76, 27, 6, M.verlauf(g, 0, y - 34, 0, y - 7, "#ffffff", "#cfdade"));
      K(g, x - 16, y - 2, 32, 3, 1.5, "#d9a83a");
      M.oval(g, x, y - 20.5, 9, 9, "#1d3a45"); M.oval(g, x, y - 20.5, 6 + Math.sin(takt * 3), 6 + Math.sin(takt * 3), "#6fe3ff"); M.oval(g, x, y - 20.5, 2.6, 2.6, "#ffffff");
      [-1, 1].forEach(function (k) { M.linie(g, [[x + k * 12, y - 20.5], [x + k * 20, y - 20.5], [x + k * 25, y - 27], [x + k * 32, y - 27]], 1.6, "#4fc3e8"); M.linie(g, [[x + k * 20, y - 20.5], [x + k * 25, y - 14], [x + k * 32, y - 14]], 1.6, "#4fc3e8"); });
    }
  }
  // Der Rechner dazu steht vorne am Tisch auf dem Boden, x = Mitte, y = Boden.
  function rechner(g, x, y, s, takt) {
    if (!s) return;
    var b = [0, 13, 13, 15, 17, 18, 20][s], h = [0, 24, 26, 28, 32, 34, 40][s], farbe = [0, "#8d9aa0", "#6c7a81", "#36444b", "#28343a", "#151b1f", "#f4f8f9"][s];
    K(g, x - b / 2 - 1, y - 2, b + 4, 4, 2, "rgba(38,24,12,.25)");
    K(g, x - b / 2, y - h, b, h, 2, farbe);
    if (s === 6) {   // weißer Serverschrank mit Goldkante
      K(g, x - b / 2, y - h, b, 3, 1.5, "#d9a83a"); K(g, x - b / 2 + 3, y - h + 6, b - 6, h - 11, 2, "#1d3a45");
      for (var n = 0; n < 5; n++) { K(g, x - b / 2 + 5, y - h + 8 + n * 5.4, 6, 2.4, 1, Math.floor(takt * 3 + n * 1.7) % 3 ? "#6fe3ff" : "#2f6680"); M.oval(g, x + b / 2 - 6, y - h + 9.2 + n * 5.4, 1.3, 1.3, "#7dffa0"); }
    } else if (s === 5) {
      K(g, x - b / 2 + 2, y - h + 2, b - 4, h - 4, 1.5, "#28333a");
      [0, 1, 2].forEach(function (i) { var c = y - h + 7.5 + i * 9.5; M.oval(g, x, c, 4.4, 4.4, bunt(takt, i * 90)); M.oval(g, x, c, 2.6, 2.6, "#28333a"); });
    } else { K(g, x - b / 2 + 2, y - h + 3, b - 4, 2, 1, M.dunkler(farbe, 0.4)); K(g, x - b / 2 + 2, y - h + 7, b - 4, 2, 1, M.dunkler(farbe, 0.4)); M.oval(g, x, y - 7, 1.7, 1.7, s > 2 ? "#6fd0ff" : "#7dffa0"); }
  }

  // Bild für den Laden: zeigt die Stufe groß auf einer kleinen Leinwand (168 x 168 Bildpunkte).
  function bild(leinwand, id, s) {
    var g = leinwand.getContext("2d");
    function gross(m, x, y) { g.setTransform(m, 0, 0, m, x, y); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 168, 168);
    K(g, 0, 0, 168, 168, 30, "#e9e4da");
    if (id === "kaffee") { gross(s === 6 ? 1.8 : s > 3 ? 2.1 : 2.8, 84, 148); kaffee(g, 0, 0, s, 0, false); }
    if (id === "snack") { gross(s === 6 ? 1.2 : 1.42, 84, 156); snack(g, 0, 0, s, 0); }
    if (id === "pc") { gross(s > 1 ? 1.65 : 2.4, s > 1 ? 74 : 76, s > 1 ? 104 : 108); pc(g, 0, 0, s, 2, true); gross(s > 4 ? 1.6 : 2, 140, 156); rechner(g, 0, 0, s, 2); }
    if (id === "stuhl") { gross(s === 6 ? 1.45 : 1.65, 84, 152); stuhl(g, 0, 0, s); }
    if (id === "tisch") { gross(1.3, 84, 112); tisch(g, 0, 0, "#3f8fb0", s, 5); }
    if (id === "lampe") { gross(s > 3 ? 2.9 : 3, s > 3 ? 84 : 62, 142); lampe(g, 0, 0, s, "#d9583b"); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  BI.ausstattung = { kaffee: kaffee, snack: snack, stuhl: stuhl, tisch: tisch, lampe: lampe, pc: pc, rechner: rechner, bild: bild };
})();
