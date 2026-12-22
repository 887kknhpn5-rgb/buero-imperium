// So sieht der Mega-Tower innen aus: weißer Stein, Gold und Nachtblau, und jede der zehn Etagen ist eine eigene Welt.
// 1 = Empfangshalle, 2 = Gaming-Arena, 3 = Autosalon, 4 = Dschungel, 5 = Tresor, 6 = Fernsehstudio, 7 = Bowling, 8 = Raumfahrt, 9 = Sternwarte, 10 = Dach mit Hubschrauber.
(function () {
  var M = BI.malen, K = M.kasten, T = BI.looks.wolkenkratzer.teile, mitte = T.mitte;
  var GOLD = "#e6b84c", NACHT = "#191a33", WEISS = "#f7f4ec";
  var BUNT = ["#ff5f6d", "#ffd75e", "#5fe3a0", "#5fc8ff", "#c79ae0"];
  var ARTEN = [   // Name, Wand oben und unten, Lichtlinie
    ["halle", "#fbf8f0", "#e4dcc8", "#ffd75e"], ["arena", "#2a1f4a", "#17132e", "#c86bff"], ["autos", "#3b4149", "#24282f", "#ff5f4a"], ["dschungel", "#2f6b4c", "#1f4c38", "#b6f07a"],
    ["tresor", "#565f6b", "#3b434e", "#ffd75e"], ["studio", "#234a78", "#17335a", "#ff5f6d"], ["bowling", "#5a2458", "#381a44", "#5fe3e0"], ["raumfahrt", "#dfe6ee", "#bcc8d6", "#5fc8ff"],
    ["sterne", "#1b1f4a", "#0f1230", "#a9b8ff"], ["dach", "#8fd0f0", "#dff2fa", "#ffd75e"]];
  function welt(r) { return ARTEN[r.etage % ARTEN.length]; }
  function schein(e) { return Math.min(5, e * 0.6); }   // so hoch wirkt der Ausblick

  // ---------- Boden ----------
  function streu(g, r, n, malen) { for (var i = 0; i < n; i++) malen((i * 0.7549 % 1) * r.breite, r.wand + (i * 0.5698 % 1) * (r.hoehe - r.wand), i); }
  function boden(g, r, a, W) {
    var y = r.wand, h = r.hoehe - y, i;
    if (a === "halle") {
      T.platten(g, r, 104, 74, ["#f6f1e6", "#eee7d8", "#faf6ee", "#f1ebde"], "#d9c48d");
      for (i = 0; i * 208 < r.breite + 208; i++) for (var z = 0; z * 148 < h; z++) M.vieleck(g, [[i * 208, y + z * 148 - 11], [i * 208 + 13, y + z * 148], [i * 208, y + z * 148 + 11], [i * 208 - 13, y + z * 148]], GOLD);
    } else if (a === "arena") { T.platten(g, r, 66, 66, ["#2b2748", "#302b50", "#272342"], "#4a3b7a"); streu(g, r, 60, function (x, yy, n) { K(g, x, yy, 26, 3, 1, ["rgba(200,107,255,.5)", "rgba(95,227,224,.45)", "rgba(255,95,109,.4)"][n % 3]); }); }
    else if (a === "autos") { g.fillStyle = "#8b939c"; g.fillRect(0, y, r.breite, h); streu(g, r, 500, function (x, yy, n) { g.fillStyle = n % 2 ? "rgba(255,255,255,.12)" : "rgba(30,35,45,.1)"; g.fillRect(x, yy, 4, 2); }); for (i = 0; i * 34 < r.breite; i++) { K(g, i * 34, r.gangY - 22, 17, 8, 0, i % 2 ? "#ffffff" : "#23272d"); K(g, i * 34 + 17, r.gangY - 22, 17, 8, 0, i % 2 ? "#23272d" : "#ffffff"); } }
    else if (a === "dschungel") { g.fillStyle = "#6fa556"; g.fillRect(0, y, r.breite, h); streu(g, r, 700, function (x, yy, n) { M.linie(g, [[x, yy], [x + 3, yy - 8]], 1.8, n % 2 ? "#568a43" : "#8cc46c"); if (n % 41 === 0) { M.oval(g, x, yy, 5, 4, BUNT[n % 5]); M.oval(g, x, yy, 1.8, 1.6, "#fff6dc"); } }); streu(g, r, 46, function (x, yy) { M.oval(g, x, yy + 2, 19, 8, "rgba(40,60,20,.25)"); M.oval(g, x, yy, 19, 8, "#c9c2ae"); }); }
    else if (a === "tresor") T.platten(g, r, 92, 92, ["#7b8590", "#747e89", "#828c97"], "#59626d");
    else if (a === "studio") { g.fillStyle = "#3c4a5e"; g.fillRect(0, y, r.breite, h); for (i = 0; i < 9; i++) { g.beginPath(); g.arc(r.breite * 0.36, y + 180, 90 + i * 110, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,.08)"; g.stroke(); } }
    else if (a === "bowling") W.dielen(0, y, r.breite, h, "#d9a868");
    else if (a === "raumfahrt") T.platten(g, r, 86, 60, ["#d3dbe4", "#dbe2ea", "#cbd4de"], "#aab6c4");
    else if (a === "sterne") { g.fillStyle = "#2a2d5c"; g.fillRect(0, y, r.breite, h); streu(g, r, 170, function (x, yy, n) { if (n % 9) M.oval(g, x, yy, 1.8, 1.8, "rgba(255,255,255,.4)"); else M.stern(g, x, yy, 7, "rgba(255,215,94,.65)"); }); }
    else { T.platten(g, r, 120, 80, ["#a9b2b8", "#a3acb3", "#b0b8be"], "#939da4"); }
    W.kacheln(0, y, r.kueche.b, r.streifen - y);
    if (a === "halle" || a === "tresor" || a === "sterne") W.dielen(r.chef.x, y, r.chef.b, r.streifen - y, a === "halle" ? "#9c6b45" : "#5b4a63");
  }

  // ---------- Wände ----------
  function waende(g, r, a, farben) {
    var w = r.wand, x = r.halle.x, b = r.breite - x, i, e = schein(r.etage);
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, "#f3f1ea", "#dcd8cc"); g.fillRect(0, 0, r.kueche.b, w);
    g.fillStyle = M.verlauf(g, 0, 0, 0, w, farben[1], farben[2]); g.fillRect(x, 0, b, w);
    if (a === "sterne") for (i = 0; i < 90; i++) M.oval(g, x + (i * 0.7549 % 1) * b, (i * 0.5698 % 1) * (w - 16), 1 + i % 2 * 0.6, 1 + i % 2 * 0.6, "rgba(255,255,255,.75)");
    else if (a === "dach") {   // oben gibt es nur noch eine Glasbrüstung, dahinter Himmel und Wolken
      g.save(); g.beginPath(); g.rect(x, 0, b, w); g.clip(); for (i = 0; i * 74 < b + 60; i++) M.oval(g, x + i * 74, w - 4, 58, 22 + (i * 7) % 14, "#ffffff"); g.restore();
      g.fillStyle = "rgba(200,235,248,.55)"; g.fillRect(x, w - 44, b, 44); for (i = 0; i * 98 < b; i++) K(g, x + i * 98, w - 48, 4, 48, 0, GOLD); K(g, x, w - 50, b, 5, 1, GOLD);
    } else {
      g.fillStyle = a === "halle" || a === "raumfahrt" ? "rgba(80,70,40,.12)" : "rgba(255,255,255,.07)"; for (i = 64; i < b; i += 64) g.fillRect(x + i, 0, 2, w);
      if (r.quer) { T.ausblick(g, 868, 24, 118, 72, e, GOLD); T.ausblick(g, 1156, 24, 126, 72, e, GOLD); T.ausblick(g, 1396, 24, 126, 72, e, GOLD); } else T.ausblick(g, 500, 24, 76, 66, e, GOLD);
    }
    g.fillStyle = farben[3]; g.fillRect(x, w - 11, b, 3);
    g.fillStyle = NACHT; g.fillRect(0, w - 8, r.breite, 8); g.fillStyle = GOLD; g.fillRect(0, w - 8, r.breite, 2.4); g.fillStyle = "rgba(20,18,40,.17)"; g.fillRect(0, w, r.breite, 7);
  }
  function saeule(g, x, r, licht) {
    var e = r.streifen;
    g.fillStyle = "rgba(20,18,40,.18)"; g.fillRect(x + 7, r.wand, 10, e - r.wand);
    K(g, x - 9, 0, 18, e, 2, M.verlauf(g, x - 9, 0, x + 9, 0, "#ffffff", "#cfc8b6")); g.fillStyle = licht; g.fillRect(x - 1, 14, 2, e - 40);
    K(g, x - 13, e - 17, 26, 17, 2, GOLD); K(g, x - 12, 0, 24, 9, 1, GOLD);
  }

  // ---------- Große Stücke ----------
  function brunnen(g, x, y) {   // goldene Weltkugel im Wasserbecken
    M.oval(g, x, y + 5, 106, 27, "rgba(60,50,20,.2)"); M.oval(g, x, y, 102, 26, "#d9cfb8"); M.oval(g, x, y - 9, 102, 26, "#ffffff"); M.oval(g, x, y - 10, 90, 20, "#4fb4d6"); M.oval(g, x - 18, y - 14, 46, 8, "rgba(255,255,255,.35)");
    K(g, x - 12, y - 46, 24, 38, 3, WEISS); M.oval(g, x, y - 76, 36, 36, "#c08f2c"); M.oval(g, x - 3, y - 79, 32, 32, GOLD); M.oval(g, x - 12, y - 88, 13, 10, "#fff0b8"); g.lineWidth = 2; g.strokeStyle = "#a87a20"; [12, 27].forEach(function (b) { g.beginPath(); g.ellipse(x, y - 76, b, 35, 0, 0, Math.PI * 2); g.stroke(); }); M.linie(g, [[x - 35, y - 76], [x + 35, y - 76]], 2, "#a87a20");
  }
  function zocker(g, x, y, farbe) {   // Gaming-Platz mit Stuhl
    M.schatten(g, x, y + 3, 50, 7); [-40, 40].forEach(function (k) { K(g, x + k - 3, y - 30, 6, 32, 1, "#0f1020"); }); K(g, x - 48, y - 38, 96, 10, 3, "#0f1020"); g.fillStyle = farbe; g.fillRect(x - 46, y - 29, 92, 2.6);
    K(g, x - 30, y - 76, 60, 36, 3, "#0f1020"); K(g, x - 27, y - 73, 54, 30, 1, M.dunkler(farbe, 0.35)); M.vieleck(g, [[x - 27, y - 48], [x - 8, y - 62], [x + 8, y - 52], [x + 27, y - 66], [x + 27, y - 43], [x - 27, y - 43]], farbe);
    K(g, x - 15, y - 26, 30, 38, 8, farbe); K(g, x - 9, y - 26, 18, 38, 4, "#17182b"); M.schatten(g, x, y + 18, 18, 4); K(g, x - 2, y + 10, 4, 8, 0, "#0f1020");
  }
  function flitzer(g, x, y, m, farbe) {   // Sportwagen von der Seite
    g.save(); g.translate(x, y); g.scale(m, m);
    M.oval(g, 0, 2, 88, 10, "rgba(10,12,20,.3)");
    g.beginPath(); g.moveTo(-82, -10); g.quadraticCurveTo(-86, -30, -58, -34); g.lineTo(-34, -37); g.quadraticCurveTo(-14, -56, 12, -54); g.quadraticCurveTo(32, -52, 44, -36); g.quadraticCurveTo(78, -32, 84, -12); g.lineTo(82, -6); g.lineTo(-80, -6); g.closePath(); g.fillStyle = farbe; g.fill();
    M.vieleck(g, [[-25, -37], [-9, -49], [6, -50], [6, -37]], "#1c2734"); M.vieleck(g, [[10, -50], [25, -47], [34, -36], [10, -37]], "#1c2734"); M.linie(g, [[-76, -22], [76, -20]], 2, M.heller(farbe, 0.4)); K(g, 72, -26, 11, 6, 2, "#fff3b8"); K(g, -85, -27, 9, 6, 2, "#ffb0a5"); K(g, -86, -46, 26, 4, 2, "#1d2530"); K(g, -75, -44, 3, 11, 0, "#1d2530");
    [-50, 50].forEach(function (k) { M.oval(g, k, -8, 15, 15, "#14181f"); M.oval(g, k, -8, 9, 9, "#c9d2d8"); for (var i = 0; i < 5; i++) M.linie(g, [[k, -8], [k + Math.cos(i * 1.257) * 8, -8 + Math.sin(i * 1.257) * 8]], 1.8, "#5b6670"); });
    g.restore();
  }
  function buehne(g, x, y, rx, a, b) { M.oval(g, x, y + 9, rx, rx * 0.26, "rgba(10,12,20,.28)"); M.oval(g, x, y + 5, rx, rx * 0.26, a); M.oval(g, x, y, rx, rx * 0.26, b); }
  function urwaldbaum(g, x, y, m) {
    g.save(); g.translate(x, y); g.scale(m, m); M.schatten(g, 0, 2, 58, 11);
    M.vieleck(g, [[-24, 0], [-9, -30], [-8, -104], [10, -104], [11, -30], [28, 0], [8, -8], [-6, -8]], "#7a5233"); M.linie(g, [[2, -20], [0, -96]], 3, "#94673f");
    [[-42, -112, 34, 22, "#2f7a48"], [42, -116, 35, 23, "#2f7a48"], [0, -136, 46, 27, "#3f9a5b"], [-22, -122, 30, 18, "#5fb866"], [26, -128, 26, 16, "#74cc72"]].forEach(function (k) { M.oval(g, k[0], k[1], k[2], k[3], k[4]); });
    [-34, -14, 30].forEach(function (k, i) { M.linie(g, [[k, -104], [k + 3, -80], [k - 2, -58 - i * 7]], 2.6, "#5fb866"); }); g.restore();
  }
  function farn(g, x, y, m) { M.schatten(g, x, y + 1, 24 * m, 5 * m); for (var i = -3; i < 4; i++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + i * 6 * m, y - 34 * m, x + i * 13 * m, y - (26 - Math.abs(i) * 5) * m); g.lineWidth = 5 * m; g.lineCap = "round"; g.strokeStyle = i % 2 ? "#3f9a5b" : "#6cc46a"; g.stroke(); } }
  function barren(g, x, y, reihen) {   // Pyramide aus Goldbarren
    M.schatten(g, x, y + 2, reihen * 17 + 6, 7);
    for (var z = 0; z < reihen; z++) for (var s = 0; s < reihen - z; s++) { var px = x + (s - (reihen - z - 1) / 2) * 31, py = y - z * 14; M.vieleck(g, [[px - 15, py], [px - 11, py - 13], [px + 11, py - 13], [px + 15, py]], "#d9a233"); M.vieleck(g, [[px - 11, py - 13], [px - 8, py - 16], [px + 9, py - 16], [px + 11, py - 13]], "#fff0b0"); K(g, px - 6, py - 9, 12, 5, 1, "#f3cf6e"); }
  }
  function kamera(g, x, y, k) {
    M.schatten(g, x, y + 1, 24, 5); [-16, 0, 16].forEach(function (f) { M.linie(g, [[x, y - 46], [x + f, y]], 3.4, "#1b2029"); }); K(g, x - 19, y - 72, 38, 26, 4, "#2b323e"); K(g, x + (k > 0 ? 17 : -31), y - 67, 14, 16, 3, "#12161d"); K(g, x - 14, y - 82, 20, 11, 5, "#12161d"); M.oval(g, x - k * 11, y - 65, 2.6, 2.6, "#ff5f6d");
  }
  function astronaut(g, x, y) {
    M.schatten(g, x, y + 2, 24, 6); [-9, 9].forEach(function (k) { K(g, x + k - 7, y - 25, 14, 27, 5, "#e8edf2"); K(g, x + k - 8, y - 5, 16, 7, 3, "#7c8b9b"); }); K(g, x - 24, y - 64, 48, 36, 9, "#aab6c4"); K(g, x - 19, y - 66, 38, 44, 11, "#ffffff"); K(g, x - 11, y - 50, 22, 13, 3, "#5fc8ff"); M.oval(g, x - 5, y - 43, 2.4, 2.4, "#ff5f6d"); M.oval(g, x + 4, y - 43, 2.4, 2.4, "#ffd75e");
    [-23, 23].forEach(function (k) { K(g, x + k - 6, y - 61, 12, 32, 6, "#eef2f6"); }); M.oval(g, x, y - 82, 20, 19, "#ffffff"); M.oval(g, x, y - 81, 14.5, 12.5, "#24395c"); M.oval(g, x - 5, y - 86, 5, 3, "rgba(255,255,255,.65)");
  }
  function rakete(g, x, y, m) {
    g.save(); g.translate(x, y); g.scale(m, m); M.schatten(g, 0, 3, 46, 9); K(g, -40, -8, 80, 10, 3, "#7c8b9b");
    M.vieleck(g, [[-17, -46], [-38, -8], [-15, -16]], "#ff5f4a"); M.vieleck(g, [[17, -46], [38, -8], [15, -16]], "#ff5f4a"); K(g, -10, -18, 20, 11, 2, "#3b4757");
    g.beginPath(); g.moveTo(0, -142); g.bezierCurveTo(28, -106, 24, -50, 16, -16); g.lineTo(-16, -16); g.bezierCurveTo(-24, -50, -28, -106, 0, -142); g.fillStyle = "#ffffff"; g.fill(); g.beginPath(); g.moveTo(0, -142); g.quadraticCurveTo(15, -124, 19, -106); g.lineTo(-19, -106); g.quadraticCurveTo(-15, -124, 0, -142); g.fillStyle = "#ff5f4a"; g.fill();
    M.oval(g, 0, -82, 10.5, 10.5, GOLD); M.oval(g, 0, -82, 7.5, 7.5, "#5fc8ff"); K(g, -21, -46, 42, 5, 1, "#5fc8ff"); g.restore();
  }
  function teleskop(g, x, y) {
    M.schatten(g, x, y + 4, 66, 10); M.vieleck(g, [[x - 34, y], [x - 14, y - 46], [x + 14, y - 46], [x + 34, y]], "#5b6190"); K(g, x - 40, y - 5, 80, 9, 3, "#8c93c4");
    M.linie(g, [[x - 38, y - 38], [x + 46, y - 98]], 25, "#dfe3f5"); M.linie(g, [[x - 38, y - 38], [x - 24, y - 48]], 27, GOLD); M.linie(g, [[x + 38, y - 92], [x + 54, y - 104]], 31, GOLD); M.linie(g, [[x - 50, y - 28], [x - 44, y - 33]], 11, "#2b2f57"); M.oval(g, x, y - 58, 11, 11, "#8c93c4"); M.oval(g, x, y - 58, 5, 5, NACHT);
  }
  function landeplatz(g, x, y) {
    M.oval(g, x, y + 5, 118, 46, "rgba(30,40,50,.25)"); M.oval(g, x, y, 116, 45, "#4b5660"); M.oval(g, x, y, 107, 41, "#ffd75e"); M.oval(g, x, y, 101, 38, "#4b5660");
    M.linie(g, [[x - 26, y - 20], [x - 32, y + 21]], 10, "#ffffff"); M.linie(g, [[x + 26, y - 20], [x + 32, y + 21]], 10, "#ffffff"); M.linie(g, [[x - 28, y], [x + 28, y]], 9, "#ffffff");
  }
  function heli(g, x, y, takt, dreht) {
    M.linie(g, [[x - 30, y], [x + 34, y]], 4, "#2b323e"); [-16, 18].forEach(function (k) { M.linie(g, [[x + k, y], [x + k * 0.8, y - 16]], 3, "#2b323e"); });
    M.vieleck(g, [[x - 28, y - 46], [x - 98, y - 52], [x - 98, y - 45], [x - 26, y - 22]], "#c08f2c"); M.vieleck(g, [[x - 98, y - 45], [x - 108, y - 72], [x - 96, y - 72], [x - 86, y - 48]], GOLD);
    M.oval(g, x, y - 34, 43, 23, GOLD); M.oval(g, x - 6, y - 40, 30, 11, "#f8dc8c"); g.save(); g.beginPath(); g.ellipse(x, y - 34, 43, 23, 0, 0, Math.PI * 2); g.clip(); K(g, x + 12, y - 58, 40, 27, 4, "#9fdcf2"); K(g, x - 14, y - 52, 20, 19, 4, "#9fdcf2"); g.fillStyle = NACHT; g.fillRect(x - 45, y - 25, 90, 4); g.restore();
    K(g, x - 7, y - 65, 14, 10, 2, "#2b323e"); K(g, x - 1.5, y - 72, 3, 9, 0, "#2b323e");
    var b = dreht ? 28 + Math.abs(Math.sin(takt * 31)) * 62 : 84; M.linie(g, [[x - b, y - 73], [x + b, y - 73]], 3.4, dreht ? "rgba(40,48,60,.6)" : "#2b323e"); var s = dreht ? takt * 27 : 0.6; M.linie(g, [[x - 102 - Math.cos(s) * 12, y - 62 - Math.sin(s) * 12], [x - 102 + Math.cos(s) * 12, y - 62 + Math.sin(s) * 12]], 2.6, "#2b323e");
  }
  function windsack(g, x, y) { M.schatten(g, x, y + 1, 14, 4); K(g, x - 2, y - 92, 4, 94, 1, "#8c969e"); for (var i = 0; i < 4; i++) M.vieleck(g, [[x + 2 + i * 11, y - 91 + i * 2], [x + 13 + i * 11, y - 89 + i * 2], [x + 13 + i * 11, y - 75 - i], [x + 2 + i * 11, y - 73 - i]], i % 2 ? "#ffffff" : "#ff7a3c"); }
  function kegel(g, x, y, m) { M.oval(g, x, y - 7 * m, 5 * m, 8 * m, "#ffffff"); M.oval(g, x, y - 18 * m, 3.4 * m, 5 * m, "#ffffff"); g.fillStyle = "#ff5f6d"; g.fillRect(x - 2.6 * m, y - 15 * m, 5.2 * m, 1.8 * m); }

  // ---------- Zimmer rechts, in beiden Ansichten zu sehen ----------
  var ZIMMER = {
    arena: function (g, r, x, y) { [-1, 1].forEach(function (k, i) { zocker(g, x + k * 58, y + 22, BUNT[i ? 3 : 0]); }); },
    autos: function (g, r, x, y) {   // Werkstatt
      [-1, 1].forEach(function (k) { for (var i = 0; i < 3; i++) { M.oval(g, x + k * 88, y + 24 - i * 13, 21, 9, "#14181f"); M.oval(g, x + k * 88, y + 21 - i * 13, 21, 9, "#2b323b"); M.oval(g, x + k * 88, y + 21 - i * 13, 9, 4, "#c9d2d8"); } });
      K(g, x - 48, y - 40, 96, 64, 4, "#c8402f"); for (var i = 0; i < 4; i++) { K(g, x - 43, y - 34 + i * 14.5, 86, 11, 2, "#e2574a"); K(g, x - 14, y - 30 + i * 14.5, 28, 3, 1, "#ffffff"); } K(g, x - 52, y - 46, 104, 8, 2, "#2b323b"); M.schatten(g, x, y + 26, 54, 5);
    },
    dschungel: function (g, r, x, y) {   // Hängematte zwischen Palmen
      T.palme(g, x - 84, y + 26, 1); T.palme(g, x + 84, y + 26, 1); M.schatten(g, x, y + 30, 58, 8);
      g.beginPath(); g.moveTo(x - 80, y - 36); g.quadraticCurveTo(x, y + 46, x + 80, y - 36); g.quadraticCurveTo(x, y + 6, x - 80, y - 36); g.fillStyle = "#ff9a5f"; g.fill(); g.lineWidth = 2.4; g.strokeStyle = "#fff0d0"; g.stroke(); K(g, x - 42, y - 14, 28, 13, 6, "#fff6dc");
    },
    tresor: function (g, r, x, y) { barren(g, x, y + 26, r.quer ? 6 : 5); [-1, 1].forEach(function (k) { var s = x + k * (r.quer ? 146 : 104); M.schatten(g, s, y + 26, 19, 5); g.beginPath(); g.ellipse(s, y + 8, 17, 18, 0, 0, Math.PI * 2); g.fillStyle = "#b98d55"; g.fill(); K(g, s - 7, y - 17, 14, 9, 3, "#a47743"); M.schrift(g, "€", s, y + 10, 19, "#4a3208"); }); },
    studio: function (g, r, x, y) {   // Maske mit Spiegel
      K(g, x - 74, y - 82, 148, 62, 6, WEISS); K(g, x - 66, y - 75, 132, 48, 3, "#bfe3f2"); M.vieleck(g, [[x - 40, y - 75], [x - 14, y - 75], [x - 42, y - 27], [x - 66, y - 27]], "rgba(255,255,255,.45)"); for (var i = 0; i < 8; i++) M.oval(g, x - 66 + i * 18.9, y - 80, 4.4, 4.4, "#ffe9a3");
      M.schatten(g, x, y + 28, 80, 7); K(g, x - 76, y - 14, 152, 40, 4, "#b9496b"); K(g, x - 80, y - 20, 160, 9, 3, "#ffffff"); [-46, -30, 34].forEach(function (k, n) { K(g, x + k, y - 33, 9, 14, 2, BUNT[n]); }); T.sessel(g, x, y + 40, "#e8c24a");
    },
    bowling: function (g, r, x, y) {   // Kugelregal
      K(g, x - 82, y - 26, 164, 52, 5, "#2b1838"); M.schatten(g, x, y + 28, 86, 7); for (var i = 0; i < 12; i++) { var kx = x - 66 + (i % 6) * 26.4, ky = y - 13 + Math.floor(i / 6) * 25; M.oval(g, kx, ky, 10.5, 10.5, BUNT[(i * 2) % 5]); M.oval(g, kx - 3, ky - 4, 3.4, 2.6, "rgba(255,255,255,.7)"); [[2, -3], [5, 0], [1, 2]].forEach(function (p) { M.oval(g, kx + p[0], ky + p[1], 1.3, 1.3, "#1c1026"); }); }
    },
    raumfahrt: function (g, r, x, y) { astronaut(g, x - 58, y + 24); astronaut(g, x + 58, y + 24); buehne(g, x, y + 22, 34, "#7c8b9b", "#c9d3de"); M.oval(g, x, y - 18, 27, 27, "#c8613c"); M.oval(g, x - 8, y - 26, 9, 6, "#dc7c52"); M.oval(g, x + 9, y - 10, 7, 5, "#a94c2c"); M.oval(g, x + 2, y - 40, 8, 3, "#ffe9d8"); },
    sterne: function (g, r, x, y) { M.oval(g, x, y + 10, r.chef.b * 0.36, 50, "#3a3f80"); M.oval(g, x, y + 10, r.chef.b * 0.36 - 7, 44, "#4b519c"); T.sessel(g, x - 62, y + 24, "#8c7ae0"); T.sessel(g, x + 62, y + 24, "#8c7ae0"); buehne(g, x, y + 22, 24, "#2b2f57", "#dfe3f5"); M.oval(g, x, y - 6, 17, 17, "#f0c25a"); g.save(); g.translate(x, y - 6); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = "#ffe9b0"; g.stroke(); g.restore(); },
    dach: function (g, r, x, y) {   // Sonnendeck
      M.vieleck(g, [[r.chef.x + 12, r.wand + 24], [r.breite - 12, r.wand + 24], [r.breite - 12, r.streifen - 8], [r.chef.x + 12, r.streifen - 8]], "#c99a66"); g.fillStyle = "rgba(90,60,30,.22)"; for (var i = r.wand + 44; i < r.streifen - 8; i += 20) g.fillRect(r.chef.x + 12, i, r.chef.b - 24, 1.8);
      M.oval(g, x, y + 24, 94, 27, "#f7f4ec"); M.oval(g, x, y + 22, 84, 21, "#3fb0d2"); M.oval(g, x - 16, y + 17, 44, 8, "rgba(255,255,255,.32)"); M.oval(g, x + 40, y + 19, 14, 6, "#ff7ab8"); M.oval(g, x + 40, y + 18, 6, 2.4, "#3fb0d2"); T.palme(g, x - 96, y - 6, 0.72); T.palme(g, x + 96, y - 6, 0.72);
    }
  };

  // ---------- Halle: Wandbild (x 452 bis 672) und Möbel, nur im Querformat ----------
  function rahmen(g, farbe, innen) { K(g, 448, 14, 228, 112, 6, farbe); K(g, 454, 20, 216, 100, 3, innen); }
  var HALLE = {
    halle: function (g, r) {
      K(g, 448, 26, 228, 82, 8, NACHT); M.form(g, 453, 31, 218, 72, 5); g.lineWidth = 2.6; g.strokeStyle = GOLD; g.stroke(); M.schrift(g, "MEGA-TOWER", 562, 59, 29, "#ffe08a"); M.schrift(g, "BÜRO-IMPERIUM", 562, 87, 13, WEISS);
      aufzug(g, r.aufzug.x, r.wand, 0, 1); brunnen(g, 566, 326); M.schatten(g, 1022, 330, 66, 8); K(g, 962, 288, 120, 42, 5, WEISS); K(g, 957, 280, 130, 10, 4, GOLD); M.schrift(g, "EMPFANG", 1022, 310, 15, "#7a5a18");
    },
    arena: function (g) { rahmen(g, "#0c0a1a", "#141033"); zocker(g, 510, 312, "#ff5f6d"); zocker(g, 624, 312, "#5fe3a0"); zocker(g, 1024, 312, "#ffd75e"); },
    autos: function (g, r, W) { for (var i = 0; i < 60; i++) K(g, 452 + (i % 12) * 18.4, 22 + Math.floor(i / 12) * 18.4, 18.4, 18.4, 0, (i + Math.floor(i / 12)) % 2 ? "#ffffff" : "#1b1f26"); K(g, 498, 46, 128, 44, 4, "#d93f2f"); M.schrift(g, "RACING", 562, 69, 27, "#ffffff"); buehne(g, 566, 318, 108, "#ffd75e", "#2b323b"); flitzer(g, 566, 322, 1.12, "#e23d2e"); flitzer(g, 1022, 336, 0.72, "#3f8fe0"); },
    dschungel: function (g) { K(g, 448, 8, 228, 124, 26, "#5b6b5a"); K(g, 502, 8, 120, 124, 6, "#3f9fc4"); [[462, 40, 22], [476, 92, 26], [654, 34, 24], [648, 96, 27]].forEach(function (k) { M.oval(g, k[0], k[1], k[2], k[2] * 0.8, "#74866f"); M.oval(g, k[0] - 5, k[1] - 6, k[2] * 0.5, k[2] * 0.35, "#8fa088"); }); M.oval(g, 562, 156, 84, 17, "#e0dac4"); M.oval(g, 562, 154, 74, 13, "#4fb4d6"); urwaldbaum(g, 500, 334, 1); farn(g, 604, 330, 1.1); farn(g, 652, 306, 0.8); urwaldbaum(g, 1030, 336, 0.86); farn(g, 984, 338, 0.8); },
    tresor: function (g) {   // runde Tresortür
      K(g, 452, 6, 220, 126, 4, "#6d7783"); M.oval(g, 562, 69, 59, 59, "#3b434e"); M.oval(g, 562, 69, 54, 54, "#c3ccd4"); M.oval(g, 562, 69, 44, 44, "#99a4af"); for (var i = 0; i < 12; i++) M.oval(g, 562 + Math.cos(i * 0.5236) * 49, 69 + Math.sin(i * 0.5236) * 49, 3, 3, "#59626d");
      [470, 654].forEach(function (x) { K(g, x - 8, 40, 16, 20, 2, "#4b545f"); K(g, x - 8, 80, 16, 20, 2, "#4b545f"); }); barren(g, 520, 320, 4); barren(g, 628, 330, 3); barren(g, 1022, 336, 4);
    },
    studio: function (g) { rahmen(g, "#0f1a2c", "#1d4f86"); M.oval(g, 520, 72, 34, 34, "#2f78b8"); M.oval(g, 510, 62, 14, 10, "#6fc38f"); M.oval(g, 531, 82, 11, 13, "#6fc38f"); M.schrift(g, "NEWS", 612, 62, 32, "#ffffff"); buehne(g, 566, 322, 108, "#ff5f6d", "#2b3a50"); K(g, 492, 262, 148, 46, 10, "#ffffff"); K(g, 498, 280, 136, 9, 2, "#ff5f6d"); K(g, 486, 254, 160, 11, 5, "#234a78"); kamera(g, 1000, 336, -1); kamera(g, 1058, 306, -1); },
    bowling: function (g) {   // drei Bahnen, die Kugel rollt in bewegt()
      K(g, 448, 18, 228, 88, 6, "#1c1026"); M.schrift(g, "STRIKE!", 562, 48, 32, "#ffd75e"); for (var i = 0; i < 5; i++) kegel(g, 502 + i * 30, 98, 1);
      M.vieleck(g, [[488, 176], [644, 176], [676, 348], [456, 348]], "#2b1838"); for (i = 0; i < 3; i++) { M.vieleck(g, [[492 + i * 51, 178], [538 + i * 51, 178], [532 + i * 72 - 6 + 4, 346], [462 + i * 72, 346]], i % 2 ? "#e9c084" : "#f2cd94"); for (var n = 0; n < 6; n++) kegel(g, 505 + i * 51 + (n % 3) * 10, 192 + Math.floor(n / 3) * 7, 0.72); }
      T.sessel(g, 992, 330, "#5fc8ff"); T.sessel(g, 1056, 330, "#ff7ab8");
    },
    raumfahrt: function (g) { rahmen(g, "#7c8b9b", "#0f1534"); for (var i = 0; i < 34; i++) M.oval(g, 458 + (i * 0.7549 % 1) * 208, 24 + (i * 0.5698 % 1) * 92, 1.1, 1.1, "#ffffff"); g.save(); g.beginPath(); g.rect(454, 20, 216, 100); g.clip(); M.oval(g, 618, 128, 62, 42, "#c8613c"); M.oval(g, 600, 104, 13, 5, "#dc7c52"); g.restore(); M.oval(g, 508, 50, 14, 14, "#4f9fd8"); M.oval(g, 504, 46, 6, 4, "#6fc38f"); rakete(g, 566, 340, 1.05); astronaut(g, 1030, 334); K(g, 474, 306, 44, 30, 3, "#c99556"); K(g, 612, 312, 38, 24, 3, "#dcaa6b"); },
    sterne: function (g) { teleskop(g, 566, 334); buehne(g, 1024, 328, 40, "#2b2f57", "#8c93c4"); K(g, 1021, 306, 6, 22, 1, GOLD); M.oval(g, 1024, 282, 30, 30, "#4f9fd8"); M.oval(g, 1015, 274, 13, 9, "#6fc38f"); M.oval(g, 1035, 291, 9, 11, "#6fc38f"); M.oval(g, 1013, 268, 9, 5, "rgba(255,255,255,.4)"); },
    dach: function (g) { landeplatz(g, 562, 314); windsack(g, 1006, 336); M.schatten(g, 1060, 338, 24, 5); [1050, 1072].forEach(function (x) { K(g, x - 10, 304, 20, 34, 4, "#d93f2f"); K(g, x - 10, 314, 20, 3, 0, "#a82f22"); K(g, x - 10, 326, 20, 3, 0, "#a82f22"); K(g, x - 4, 300, 8, 5, 1, "#2b323e"); }); }
  };

  // ---------- Alles Feste zusammen ----------
  function fest(g, r, W) {
    var f = welt(r), a = f[0], w = r.wand;
    boden(g, r, a, W); waende(g, r, a, f);
    K(g, r.tuer.x - 37, w + 12, 74, 25, 4, "#8d2f3f"); M.form(g, r.tuer.x - 33, w + 15, 66, 19, 3); g.lineWidth = 1.8; g.strokeStyle = GOLD; g.stroke();
    W.kueche(r);
    if (a === "halle") W.chefbuero(r); else ZIMMER[a](g, r, mitte(r), w + 136);
    if (a !== "dach" && a !== "sterne") W.bild(r.quer ? 1304 : 602, 32, r.quer ? 70 : 60, 52, r.etage % 2 ? "berg" : "kurve");
    if (r.quer) HALLE[a](g, r, W);
    saeule(g, r.halle.x, r, f[3]); saeule(g, r.chef.x, r, f[3]);
    BI.config.abteilungen.forEach(function (t) { W.teppich(r.zonen[t.id], t.farbe); });
    if (r.etage) { T.stadt(g, r); T.bruestung(g, r, GOLD); }
    else if (r.quer) [110, 525, 1035, 1465].forEach(function (x) { T.palme(g, x, 842, 0.62); });
  }

  // ---------- Was sich bewegt ----------
  function aufzug(g, x, w, offen, zahl) {   // goldener Aufzug
    K(g, x - 36, w - 110, 72, 110, 5, WEISS); K(g, x - 31, w - 104, 62, 104, 2, GOLD); g.fillStyle = "#fff6dc"; g.fillRect(x - 27, w - 100, 54, 100); g.fillStyle = "#8d2f3f"; g.fillRect(x - 27, w - 11, 54, 11);
    var b = 27 * (1 - 0.85 * offen);
    [x - 27, x + 27 - b].forEach(function (t) { g.fillStyle = "#efcb72"; g.fillRect(t, w - 100, b, 100); g.fillStyle = "#fbe6ae"; g.fillRect(t + b * 0.25, w - 100, b * 0.2, 100); });
    if (offen < 0.05) { g.fillStyle = "#a87a20"; g.fillRect(x - 1, w - 100, 2, 100); }
    K(g, x - 20, w - 126, 40, 16, 5, NACHT); M.schrift(g, "▲ " + zahl, x, w - 117.5, 11.5, "#ffe08a");
  }
  function tuer(g, r, offen) {
    var x = r.tuer.x, w = r.wand;
    if (r.etage) { aufzug(g, x, w, offen, r.etage + 1); return; }
    K(g, x - 40, w - 118, 80, 118, 5, GOLD); g.fillStyle = "#cfe8f4"; g.fillRect(x - 32, w - 107, 64, 107); g.fillStyle = "#8fb3c6"; g.fillRect(x - 29, w - 84, 17, 62); g.fillRect(x + 8, w - 72, 19, 50); g.fillStyle = "#6f7f88"; g.fillRect(x - 32, w - 22, 64, 22); g.fillStyle = "#b8303f"; g.fillRect(x - 13, w - 22, 26, 22);   // draußen liegt ein roter Teppich
    var b = 32 * (1 - 0.85 * offen);
    [x - 32, x + 32 - b].forEach(function (t, i) { g.fillStyle = "rgba(220,242,250,.5)"; g.fillRect(t, w - 107, b, 107); g.fillStyle = GOLD; g.fillRect(i ? t + 3 : t + b - 6, w - 70, 3, 36); });
    K(g, x - 40, w - 122, 80, 15, 5, NACHT); M.schrift(g, "★ ★ ★", x, w - 114, 11, "#ffe08a");
  }

  function funkeln(g, x, y, t) { var s = Math.max(0, Math.sin(t)) * 8; if (s > 0.5) { M.linie(g, [[x - s, y], [x + s, y]], 1.8, "#ffffff"); M.linie(g, [[x, y - s], [x, y + s]], 1.8, "#ffffff"); } }
  var LEBEN = {
    halle: function (g, takt) { for (var i = 0; i < 12; i++) { var t = (takt * 0.7 + i / 12) % 1, s = i % 2 ? 1 : -1; M.oval(g, 566 + s * (20 + t * 52), 282 - Math.sin(t * Math.PI) * 28 + t * 32, 2.4, 3.2, "rgba(130,210,240,.85)"); } funkeln(g, 552, 238, takt * 1.4); },
    arena: function (g, takt) {   // auf der Leinwand läuft ein kleines Spiel
      g.save(); g.beginPath(); g.rect(454, 20, 216, 100); g.clip(); var i;
      for (i = 0; i < 9; i++) K(g, 454 + ((i * 30 - takt * 42) % 270 + 270) % 270 - 30, 106, 28, 14, 0, i % 2 ? "#5fe3a0" : "#3fb07c");
      for (i = 0; i < 3; i++) { var bx = 454 + ((i * 98 - takt * 42) % 294 + 294) % 294 - 30; K(g, bx, 88, 15, 18, 2, "#ff5f6d"); M.oval(g, bx + 48, 62 + Math.sin(takt * 4 + i) * 3, 5, 5, "#ffd75e"); }
      var sprung = Math.abs(Math.sin(takt * 1.35 + 0.8)) * 34; K(g, 510, 90 - sprung, 15, 16, 3, "#5fc8ff"); K(g, 518, 94 - sprung, 4, 4, 1, "#141033"); g.restore(); M.schrift(g, "LEVEL " + (1 + Math.floor(takt / 12) % 99), 632, 32, 11, "#ffffff");
    },
    autos: function (g, takt) { var t = (takt * 0.35) % 1.6; if (t < 1) { g.save(); g.globalAlpha = Math.sin(t * Math.PI) * 0.5; M.linie(g, [[488 + t * 140, 296], [506 + t * 140, 284]], 7, "#ffffff"); g.restore(); } funkeln(g, 650, 296, takt * 2); },
    dschungel: function (g, takt) {   // Wasserfall und ein Papagei
      for (var i = 0; i < 18; i++) { var y = (takt * (60 + (i * 7) % 26) + i * 31) % 128; g.fillStyle = i % 3 ? "rgba(255,255,255,.4)" : "rgba(190,240,255,.65)"; g.fillRect(506 + i * 6.3, 8 + y * 0.86, 3, 14); } for (i = 0; i < 6; i++) M.oval(g, 512 + i * 20, 146 + Math.sin(takt * 5 + i) * 3, 13, 6, "rgba(255,255,255,.6)");
      var x = 440 + (takt * 46) % 1500, py = 60 + Math.sin(takt * 1.6) * 18, f = Math.sin(takt * 13) * 11; if (x < 1100) { M.vieleck(g, [[x - 8, py], [x - 26, py + 5], [x - 24, py - 3]], "#3f8fe0"); M.oval(g, x, py, 11, 6, "#ff4f3c"); M.oval(g, x + 10, py - 4, 5.4, 5, "#ff4f3c"); M.vieleck(g, [[x + 14, py - 6], [x + 20, py - 2], [x + 14, py - 1]], "#ffd75e"); M.vieleck(g, [[x - 6, py - 2], [x + 5, py - 2], [x - 4, py - 5 - f]], "#ffd75e"); }
    },
    tresor: function (g, takt) { g.save(); g.translate(562, 69); g.rotate(Math.sin(takt * 0.4) * 1.6); for (var i = 0; i < 4; i++) { g.rotate(Math.PI / 4); M.linie(g, [[-27, 0], [27, 0]], 5, GOLD); } M.oval(g, 0, 0, 11, 11, "#a87a20"); M.oval(g, 0, 0, 7, 7, "#fff0b0"); g.restore(); funkeln(g, 520, 268, takt * 1.7); funkeln(g, 636, 298, takt * 1.3 + 2); funkeln(g, 1022, 284, takt * 1.5 + 4); },
    studio: function (g, takt) { K(g, 584, 86, 56, 22, 5, Math.sin(takt * 4) > -0.3 ? "#ff3f4f" : "#6b2f3f"); M.schrift(g, "LIVE", 612, 98, 14, "#ffffff"); },
    bowling: function (g, takt) { var t = (takt * 0.4) % 1.7; if (t > 1) return; var y = 338 - t * 142, r = 11 - t * 5; M.oval(g, 566, y + 3, r, r * 0.5, "rgba(60,30,10,.3)"); M.oval(g, 566, y - r * 0.6, r, r, "#3f6fe0"); M.oval(g, 566 + Math.cos(takt * 12) * r * 0.4, y - r * 0.6 + Math.sin(takt * 12) * r * 0.4, 2, 2, "#ffffff"); },
    raumfahrt: function (g, takt) { var w = takt * 0.5, x = 562 + Math.cos(w) * 92, y = 62 + Math.sin(w) * 26; K(g, x - 4, y - 3, 8, 6, 1, "#e8edf2"); K(g, x - 14, y - 2, 8, 4, 0, "#5fc8ff"); K(g, x + 6, y - 2, 8, 4, 0, "#5fc8ff"); for (var i = 0; i < 4; i++) { var t = (takt * 0.4 + i / 4) % 1; M.oval(g, 566 + (i % 2 ? 1 : -1) * (12 + t * 42), 334 - t * 5, 7 + t * 9, 4 + t * 4, "rgba(255,255,255," + (0.6 * (1 - t)).toFixed(2) + ")"); } },
    sterne: function (g, takt) {
      [[470, 36], [512, 78], [548, 30], [604, 62], [652, 40], [900, 50], [1020, 30], [1090, 74]].forEach(function (p, i) { funkeln(g, p[0], p[1], takt * (0.9 + i * 0.13) + i * 2); });
      g.save(); g.globalAlpha = 0.6; M.linie(g, [[470, 36], [512, 78], [548, 30], [604, 62], [652, 40]], 1.2, "#a9b8ff"); g.restore(); var t = (takt * 0.22) % 1; if (t < 0.16) { var x = 1010 - t * 1500, y = 18 + t * 480; M.linie(g, [[x, y], [x + 46, y - 15]], 2.4, "rgba(255,255,255,.85)"); }
    },
    dach: function (g, takt) {   // Der Hubschrauber steht, hebt ab, dreht eine Runde und kommt zurück.
      var t = takt % 34, hin = t < 12 ? 0 : t < 17 ? (t - 12) / 5 : t < 25 ? 1 : t < 31 ? (31 - t) / 6 : 0, h = hin * hin * (3 - 2 * hin);
      if (h < 1) { M.oval(g, 562, 318, 52 * (1 - h * 0.6), 11 * (1 - h * 0.6), "rgba(20,25,35," + (0.35 * (1 - h)).toFixed(2) + ")"); heli(g, 562 + h * 70, 316 - h * 330, takt, t > 9 && t < 32.5); }
      for (var i = 0; i < 8; i++) if ((Math.floor(takt * 2) + i) % 2) M.oval(g, 562 + Math.cos(i * 0.785) * 112, 314 + Math.sin(i * 0.785) * 43, 3.4, 3, "#ff5f4a");
    }
  };
  function bewegt(g, r, takt) { if (r.etage) T.wolken(g, r, takt); if (r.quer) LEBEN[welt(r)[0]](g, takt); }

  BI.looks.megatower = { fest: fest, tuer: tuer, fensterDa: function () { return false; }, bewegt: bewegt };   // die Fenster malt waende()
})();
