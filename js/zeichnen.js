// Zeichnet das Büro. Hier wird nur gemalt, nichts entschieden.
// Boden, Wände und feste Möbel werden einmal gemalt und gemerkt (schnell auf dem Handy).
(function () {
  var M = BI.malen, K = M.kasten, g;
  var HOLZ = "#c99a66", WAND = "#e9e4da", RAHMEN = "#33464f", LEISTE = "#fbfaf7";

  var raumJetzt = null;

  function kanten(z) { return z.x + z.b; }

  // ---------- Boden und Wände ----------
  function dielen(x, y, b, h, farbe) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    g.fillStyle = farbe; g.fillRect(x, y, b, h);
    for (var r = 0, yy = y; yy < y + h; yy += 15, r++) {
      for (var s = 0, xx = x - (r * 67) % 140; xx < x + b; xx += 140, s++) {
        var ton = ((r * 7 + s * 13) % 5) / 5;
        g.fillStyle = ton > 0.5 ? M.heller(farbe, (ton - 0.5) * 0.22) : M.dunkler(farbe, (0.5 - ton) * 0.11);
        g.fillRect(xx, yy, 139, 14);
      }
    }
    g.restore();
  }

  function kacheln(x, y, b, h) {
    g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
    for (var r = 0; r * 22 < h; r++) for (var s = 0; s * 32 < b; s++) {
      g.fillStyle = (r + s) % 2 ? "#dfe6e4" : "#f3f5f2"; g.fillRect(x + s * 32, y + r * 22, 32, 22);
    }
    g.restore();
  }

  function rueckwand(r) {
    var w = r.wand;
    [[r.kueche, "#a9c9c4"], [r.halle, WAND], [r.chef, "#3f5c6b"]].forEach(function (p) {
      g.fillStyle = M.verlauf(g, 0, 0, 0, w, M.heller(p[1], 0.12), M.dunkler(p[1], 0.05));
      g.fillRect(p[0].x, 0, p[0].b, w);
    });
    g.fillStyle = LEISTE; g.fillRect(0, w - 7, r.breite, 7);
    g.fillStyle = "rgba(30,20,10,.14)"; g.fillRect(0, w, r.breite, 7);
  }

  function sonne(r) {
    r.fenster.forEach(function (x) {
      M.vieleck(g, [[x + 6, r.wand + 6], [x + 78, r.wand + 6], [x + 38, r.wand + 118], [x - 42, r.wand + 118]], "rgba(255,238,180,.24)");
    });
  }

  // Trennwand zwischen zwei Zimmern, von vorn gesehen nur ein schmaler Streifen.
  function trennwand(x, r) {
    var ende = r.streifen;
    g.fillStyle = "rgba(30,20,10,.13)"; g.fillRect(x + 5, r.wand, 10, ende - r.wand);
    g.fillStyle = "#f6f3ec"; g.fillRect(x - 5, 0, 10, ende - 62);
    g.fillStyle = "#c9c3b7"; g.fillRect(x - 5, ende - 62, 10, 62);
  }

  function teppich(z, farbe) {
    var c = M.mix(farbe, "#e4dccf", 0.62);
    K(g, z.x + 4, z.y + 6, z.b - 8, z.h - 2, 8, "rgba(38,24,12,.16)");
    K(g, z.x + 4, z.y + 2, z.b - 8, z.h - 2, 8, c);
    g.save(); M.form(g, z.x + 4, z.y + 2, z.b - 8, z.h - 2, 8); g.clip();
    g.fillStyle = M.heller(c, 0.12);
    for (var y = 0; y < z.h; y += 10) for (var x = (y % 20) / 2; x < z.b; x += 10) g.fillRect(z.x + x, z.y + y, 2, 2);
    g.restore();
    M.form(g, z.x + 12, z.y + 10, z.b - 24, z.h - 18, 5);
    g.lineWidth = 2; g.strokeStyle = M.mix(farbe, "#e4dccf", 0.3); g.stroke();
  }

  // ---------- Küche ----------
  function kueche(r) {
    var w = r.wand, x = r.kueche.x + 14, frei = r.wasser.x - 26 - x;   // Platz bis zum Wasserspender
    var zx = x + 50, zb = frei - 54;
    // Fliesenspiegel und Hängeschränke
    g.fillStyle = "#f4f7f5"; g.fillRect(zx, 62, zb, 56);
    g.fillStyle = "#cfdcd8";
    for (var i = 0; i * 14 < zb; i++) g.fillRect(zx + i * 14, 62, 1, 56);
    for (i = 0; i < 4; i++) g.fillRect(zx, 62 + i * 14, zb, 1);
    schraenke(zx, 16, zb, 44, "#f8f6f0");
    // Zeile
    M.schatten(g, zx + zb / 2, w + 30, zb / 2 + 4, 6);
    schraenke(zx, w - 16, zb, 44, "#3f6f6b");
    K(g, zx - 3, w - 30, zb + 6, 17, 3, "#d9b88c");
    g.fillStyle = "#c19a68"; g.fillRect(zx - 3, w - 16, zb + 6, 3);
    // Spüle mit Hahn
    K(g, zx + 14, w - 27, 34, 9, 3, "#9aa9ad");
    M.linie(g, [[zx + 31, w - 28], [zx + 31, w - 42], [zx + 39, w - 42], [zx + 39, w - 37]], 3, "#7d8c91");
    // Wasserkocher, Obstschale, bei viel Platz auch eine Mikrowelle
    if (zb > 150) {
      K(g, zx + 74, w - 56, 48, 29, 3, "#48555b"); K(g, zx + 78, w - 52, 31, 21, 2, "#1d282d");
      M.oval(g, zx + 116, w - 46, 2, 2, "#d7e2e5");
      for (i = 0; i < 4; i++) { K(g, zx + 180 + i * 13, w - 38, 9, 11, 2, ["#d9583b", "#f0b93a", "#3f8fb0", "#ffffff"][i]); }
    }
    var ox = zx + (zb > 150 ? 148 : zb - 24);
    M.oval(g, ox - 5, w - 33, 6, 6, "#d8452f"); M.oval(g, ox + 5, w - 33, 6, 6, "#e98b25"); M.oval(g, ox, w - 38, 6, 6, "#93b83c");
    K(g, ox - 14, w - 32, 28, 8, 4, "#ffffff");
    // Kühlschrank
    M.schatten(g, x + 22, w + 30, 26, 6);
    K(g, x, w - 92, 44, 120, 5, M.verlauf(g, x, 0, x + 44, 0, "#f4f7f8", "#c5d0d4"));
    g.fillStyle = "#9fb0b6"; g.fillRect(x, w - 52, 44, 2);
    K(g, x + 5, w - 78, 3, 20, 1.5, "#7d8c91"); K(g, x + 5, w - 44, 3, 30, 1.5, "#7d8c91");
    K(g, x + 20, w - 38, 13, 15, 1, "#ffe27a"); K(g, x + 26, w - 80, 9, 9, 1, "#e27a63");
  }

  function schraenke(x, y, b, h, farbe) {
    var n = Math.max(2, Math.round(b / 46)), t = b / n;
    K(g, x, y, b, h, 3, farbe);
    for (var i = 0; i < n; i++) {
      M.form(g, x + i * t + 3, y + 3, t - 6, h - 6, 2);
      g.lineWidth = 1.2; g.strokeStyle = M.dunkler(farbe, 0.2); g.stroke();
      K(g, x + i * t + t / 2 - 6, y + 8, 12, 2.4, 1, "#d8b45a");
    }
  }

  function kuechentisch(x, y) {
    hocker(x - 50, y + 6); hocker(x + 50, y + 6);
    M.schatten(g, x, y + 16, 36, 9);
    K(g, x - 4, y - 22, 8, 38, 2, "#5a656a"); M.oval(g, x, y + 16, 16, 5, "#48545a");
    M.oval(g, x, y - 22, 39, 15, "#b98a56"); M.oval(g, x, y - 25, 39, 15, "#e3bd8b");
    K(g, x - 20, y - 35, 7, 10, 1.5, "#bfe6f3"); K(g, x + 12, y - 33, 7, 10, 1.5, "#bfe6f3");
  }
  function hocker(x, y) {
    M.schatten(g, x, y + 10, 14, 4);
    M.linie(g, [[x - 7, y - 10], [x - 9, y + 9]], 3, "#7a5636"); M.linie(g, [[x + 7, y - 10], [x + 9, y + 9]], 3, "#7a5636");
    M.oval(g, x, y - 11, 14, 6, "#d8a23a");
  }

  function wasserspender(p) {
    M.schatten(g, p.x, p.y + 1, 18, 5);
    K(g, p.x - 14, p.y - 52, 28, 53, 4, M.verlauf(g, p.x - 14, 0, p.x + 14, 0, "#ffffff", "#cfd9dc"));
    K(g, p.x - 9, p.y - 42, 18, 15, 2, "#5e7078");
    K(g, p.x - 6, p.y - 41, 3, 5, 1, "#4aa3e0"); K(g, p.x + 3, p.y - 41, 3, 5, 1, "#e05a4a");
    K(g, p.x - 11, p.y - 86, 22, 35, 7, "rgba(94,178,220,.88)"); K(g, p.x - 7, p.y - 81, 4, 24, 2, "rgba(255,255,255,.6)");
  }

  // ---------- Halle ----------
  function drucker(p, druckt, takt) {
    M.schatten(g, p.x, p.y + 1, 29, 6);
    K(g, p.x - 26, p.y - 30, 52, 31, 3, "#dfe5e6"); K(g, p.x - 21, p.y - 24, 42, 8, 2, "#c3cdd0"); K(g, p.x - 21, p.y - 12, 42, 8, 2, "#c3cdd0");
    if (druckt) { var l = (takt * 9) % 15; K(g, p.x - 13, p.y - 40 - 2, 26, 6 + l * 0.6, 1, "#ffffff"); }
    K(g, p.x - 28, p.y - 58, 56, 20, 5, "#46565e"); K(g, p.x - 25, p.y - 63, 40, 7, 3, "#5d6f78");
    M.oval(g, p.x + 20, p.y - 48, 2.4, 2.4, druckt && takt % 0.6 < 0.3 ? "#c8ff9a" : "#5fcf6b");
  }

  function sofa(x, y) {
    M.schatten(g, x, y + 2, 62, 9);
    K(g, x - 58, y - 44, 116, 34, 10, "#3f6f86"); K(g, x - 52, y - 26, 52, 20, 6, "#5688a0"); K(g, x + 1, y - 26, 52, 20, 6, "#5688a0");
    K(g, x - 62, y - 32, 14, 32, 6, "#376377"); K(g, x + 48, y - 32, 14, 32, 6, "#376377"); K(g, x - 50, y - 10, 100, 9, 3, "#305768");
    g.save(); g.translate(x - 32, y - 28); g.rotate(-0.25); K(g, -11, -10, 22, 20, 4, "#eeb032"); g.restore();
  }

  function regal(x, y, b, h) {
    M.schatten(g, x, y + 1, b / 2 + 3, 6);
    K(g, x - b / 2, y - h, b, h, 3, "#8a5e3b"); K(g, x - b / 2 + 4, y - h + 4, b - 8, h - 8, 1, "#5f3f27");
    var farben = ["#d9583b", "#f0e6d2", "#3f8fb0", "#eeb032", "#2f8f63", "#7c5a86"], faecher = Math.round(h / 32), t = (h - 8) / faecher;
    for (var f = 0; f < faecher; f++) {
      var unten = y - h + 4 + (f + 1) * t - 3, xx = x - b / 2 + 7, i = f * 3;
      while (xx < x + b / 2 - 14) {
        var bb = 5 + (i * 7) % 4, hh = t - 9 - (i * 5) % 6;
        if ((i + f) % 7 !== 5) K(g, xx, unten - hh, bb, hh, 1, farben[i % 6]);
        xx += bb + 1.5; i++;
      }
      g.fillStyle = "#a87549"; g.fillRect(x - b / 2 + 3, unten, b - 6, 3);
    }
  }

  function bild(x, y, b, h, art) {
    K(g, x + 2, y + 3, b, h, 2, "rgba(30,20,10,.2)"); K(g, x, y, b, h, 2, "#2b3a42"); K(g, x + 3, y + 3, b - 6, h - 6, 1, "#fbf8f0");
    if (art === "kurve") {
      M.linie(g, [[x + 9, y + h - 10], [x + b * 0.35, y + h - 18], [x + b * 0.55, y + h - 15], [x + b - 10, y + 11]], 2.6, "#2f8f63");
    } else {
      M.oval(g, x + b * 0.66, y + h * 0.36, 5, 5, "#eeb032");
      M.vieleck(g, [[x + 3, y + h - 3], [x + b * 0.4, y + h * 0.4], [x + b * 0.65, y + h - 3]], "#5688a0");
      M.vieleck(g, [[x + b * 0.4, y + h - 3], [x + b * 0.7, y + h * 0.56], [x + b - 3, y + h - 3]], "#3f6f86");
    }
  }

  function pflanze(x, y, gr, takt, art) {
    g.save(); g.translate(x, y); g.scale(gr, gr);
    M.schatten(g, 0, 0, 15, 5);
    var i, w = Math.sin(takt * 0.9 + x) * 0.025;
    if (art === "bogenhanf") {
      for (i = 0; i < 7; i++) blatt((i - 3) * 0.13 + w, 46 + (i * 11) % 17, 5.5, i % 2 ? "#3d7d4c" : "#5a9c58", "#b9cf7a");
    } else {
      // Zimmerpalme: hinten dunkle, vorn helle Blätter
      [[-1.25, 36], [1.25, 36], [-0.85, 48], [0.85, 48], [-0.42, 56], [0.42, 56], [0, 60], [-1.05, 30], [1.0, 31], [-0.25, 42], [0.3, 40]].forEach(function (b, n) {
        blatt(b[0] + w * (1 + n % 3), b[1], 8, n < 7 ? M.mix("#24633f", "#3c8a52", n / 7) : "#5fae62", "#8fce86");
      });
    }
    M.vieleck(g, [[-13, -25], [13, -25], [9.5, 1], [-9.5, 1]], M.verlauf(g, -13, 0, 13, 0, "#fbf8f2", "#cfc6b8"));
    K(g, -14.5, -28, 29, 6, 2, "#f6f2ea"); M.oval(g, 0, -27.5, 12, 2, "#4a3426");
    g.restore();
  }
  function blatt(winkel, laenge, breite, farbe, ader) {
    g.save(); g.translate(0, -27); g.rotate(winkel);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-breite, -laenge * 0.35, -breite * 0.8, -laenge * 0.75, 0, -laenge);
    g.bezierCurveTo(breite * 0.8, -laenge * 0.75, breite, -laenge * 0.35, 0, 0);
    g.fillStyle = farbe; g.fill();
    M.linie(g, [[0, -4], [0, -laenge * 0.86]], 0.9, ader);
    g.restore();
  }

  // ---------- Chefbüro ----------
  function chefbuero(r) {
    var c = r.chef, mx = c.x + c.b / 2, y = r.wand + 128;
    M.oval(g, mx, y + 8, c.b * 0.36, 56, "#7c2f36"); M.oval(g, mx, y + 8, c.b * 0.36 - 7, 50, "#94424a"); M.oval(g, mx, y + 8, c.b * 0.36 - 11, 46, "#8a373f");
    regal(c.x + 44, r.wand + 18, 54, 98);
    // Pokal und Lampe
    var lx = kanten(c) - 34;
    M.schatten(g, lx, r.wand + 34, 13, 4);
    M.linie(g, [[lx, r.wand + 32], [lx, r.wand - 50]], 3, "#3a3f45"); M.oval(g, lx, r.wand + 33, 11, 4, "#3a3f45");
    M.oval(g, lx, r.wand - 46, 34, 26, "rgba(255,226,150,.25)");
    M.vieleck(g, [[lx - 10, r.wand - 72], [lx + 10, r.wand - 72], [lx + 18, r.wand - 46], [lx - 18, r.wand - 46]], "#ffe3a1");
    // Chefsessel
    var s = y - 34;
    M.schatten(g, mx, s + 26, 30, 8);
    K(g, mx - 25, s - 66, 50, 84, 15, M.verlauf(g, mx - 25, 0, mx + 25, 0, "#7a4a2c", "#4a2a18"));
    K(g, mx - 19, s - 60, 38, 24, 9, "#8d5836"); K(g, mx - 19, s - 33, 38, 30, 8, "#83502f");
    [[-9, -48], [9, -48], [-9, -20], [9, -20]].forEach(function (p) { M.oval(g, mx + p[0], s + p[1], 1.6, 1.6, "#4a2a18"); });
    K(g, mx - 31, s - 22, 11, 26, 5, "#5a3520"); K(g, mx + 20, s - 22, 11, 26, 5, "#5a3520");
    // Schreibtisch
    var b = Math.min(190, c.b - 90);
    M.schatten(g, mx, y + 34, b / 2 + 6, 9);
    K(g, mx - b / 2 + 5, y - 2, b - 10, 36, 3, M.verlauf(g, 0, y, 0, y + 34, "#6b3f25", "#4d2b18"));
    K(g, mx - b / 2, y - 26, b, 27, 4, M.verlauf(g, 0, y - 26, 0, y, "#9a6238", "#84502c"));
    g.fillStyle = "#4d2b18"; g.fillRect(mx - b / 2 + 2, y - 1, b - 4, 3);
    K(g, mx - 32, y + 7, 64, 21, 3, "#d8b45a"); M.schrift(g, "CHEF", mx, y + 18, 16, "#3d2412");
    K(g, mx - 26, y - 21, 40, 15, 2, "#2c3a41"); K(g, mx - 23, y - 19, 34, 10, 1, "#5d7a88");
    // Pokal
    var px = mx + b / 2 - 22;
    K(g, px - 7, y - 16, 14, 6, 1, "#3d2412"); M.vieleck(g, [[px - 8, y - 38], [px + 8, y - 38], [px + 2, y - 20], [px + 2, y - 16], [px - 2, y - 16], [px - 2, y - 20]], "#f3c94b");
    K(g, mx - b / 2 + 12, y - 23, 24, 14, 1, "#fbfaf5");
  }

  function chefglas(r) {
    var c = r.chef, y = r.streifen, tuer = 64, a = c.x + 5, e = r.breite;
    [[a, a + (c.b - tuer) * 0.28], [a + (c.b - tuer) * 0.28 + tuer, e]].forEach(function (t) { glas(t[0], t[1], y, 58, "rgba(190,226,238,.26)"); });
  }
  function glas(a, e, y, h, farbe) {
    g.fillStyle = "rgba(38,24,12,.16)"; g.fillRect(a, y, e - a, 6);
    g.fillStyle = farbe; g.fillRect(a, y - h, e - a, h);
    M.vieleck(g, [[a + 14, y - h], [a + 30, y - h], [a + 12, y], [a, y], [a, y - h * 0.3]], "rgba(255,255,255,.18)");
    g.fillStyle = RAHMEN; g.fillRect(a, y - h - 3, e - a, 4); g.fillRect(a, y - 4, e - a, 4);
    for (var x = a; x < e - 20; x += Math.max(60, (e - a) / Math.round((e - a) / 95))) g.fillRect(x, y - h, 3, h);
    g.fillRect(e - 3, y - h, 3, h);
  }

  // ---------- Abteilungen ----------
  function abteilungswand(z, abt, n) {
    var t = z.wandTeile[n];
    glas(t[0], t[1], z.y + 4, 38, M.mix(abt.farbe, "#ffffff", 0.55) + "88");
    if (n) return;
    var b = 164;
    K(g, t[0] + 14, z.y - 38, b, 36, 6, M.dunkler(abt.farbe, 0.3)); K(g, t[0] + 14, z.y - 41, b, 36, 6, abt.farbe);
    M.schrift(g, abt.name, t[0] + 14 + b / 2, z.y - 22, 25, "#ffffff");
  }

  function aufDemTisch(p, abt, f, takt) {
    var x = p.tisch.x, y = p.tisch.y;
    // Fortschritt vorne am Tisch
    K(g, x - 42, y - 12, 84, 9, 4.5, M.dunkler(abt.farbe, 0.55));
    if (f.fall) K(g, x - 40, y - 10, Math.max(5, 80 * f.fall.anteil), 5, 2.5, "#ffffff");
    BI.ausstattung.pc(g, x, y - 27, BI.platz.stufe(f, "pc"), takt, f.zustand === "arbeitet");
    BI.ausstattung.rechner(g, x - 50, y + 8, BI.platz.stufe(f, "pc"), takt);
    if (BI.platz.voll(f)) stern(x + 50, y - 7, 8);
    BI.ausstattung.lampe(g, x - 45, y - 32, BI.platz.stufe(f, "lampe"), abt.farbe, takt);
    // Flasche, Tasse, Snack und das, was zuletzt vom Drucker kam
    [["flasche", 25, -37], ["tasse", 24, -24], ["snack", 12, -21]].forEach(function (d) {
      if (f.aufTisch[d[0]] > 0 && !(f.geste === "trinken" && f.trinkt === d[0])) BI.person.ding(g, d[0], x + d[1], y + d[2]);
    });
    telefon(x - 31, y - 22, f.geste === "telefon", f.geste === "klingeln", takt);
    if (f.geste === "telefon") {   // Kabel zum Hörer
      var t = f.gesteZeit / BI.config.gesten.telefon, dran = Math.min(1, t * 6, (1 - t) * 6);
      if (dran > 0.7) { g.beginPath(); g.moveTo(x - 38, y - 30); g.bezierCurveTo(x - 46, y - 48, x - 26, y - 56, x - 13, y - 84); g.lineWidth = 1.6; g.strokeStyle = "#27333a"; g.stroke(); }
    }
    var papier = f.aufTisch.papier, i;
    if (papier === "hefter") { K(g, x - 7, y - 30, 20, 11, 1, "#b3402f"); K(g, x - 8, y - 32, 20, 11, 1, "#d9583b"); K(g, x - 3, y - 29, 9, 4, 0.5, "#fff3e6"); }
    else if (papier === "ordner") { K(g, x - 10, y - 30, 24, 12, 1, "#1f6a48"); K(g, x - 10, y - 34, 24, 12, 1, "#2f8f63"); K(g, x - 5, y - 31, 10, 4, 0.5, "#ffffff"); }
    else if (papier) {
      var hoch = papier === "stapel" ? 3 : 1;
      for (i = 0; i < hoch; i++) K(g, x - 7 + (i % 2), y - 29 - i * 2, 19, 11, 1, i % 2 ? "#ccd3d5" : "#f4f6f6");
      K(g, x - 7, y - 29 - hoch * 2, 19, 11, 1, "#ffffff");
      g.fillStyle = "#b8c2c6"; g.fillRect(x - 4, y - 26 - hoch * 2, 12, 1); g.fillRect(x - 4, y - 23 - hoch * 2, 9, 1);
    }
    // Der Stapel liegt ganz vorne, damit ihn kein Monitor verdeckt.
    if (hatFaelle(abt.id)) stapel(x + STAPEL_X, y - 20, BI.arbeit.aufTisch(f)); else unterlagen(x + STAPEL_X, y - 20, f.fall ? f.fall.anteil : 0);
  }

  // Goldener Stern vorne am Tisch: Dieser Platz ist voll ausgebaut.
  function stern(x, y, r) {
    M.oval(g, x, y, r + 3, r + 3, "#1d3a45"); M.stern(g, x, y, r, "#ffd75e");
  }

  // Jeder Tisch hat rechts vorne einen Stapel. Bei Marketing entstehen die Fälle erst, dort wächst ein Stapel Unterlagen.
  var STAPEL_X = 46;
  function hatFaelle(id) { return id !== BI.config.abteilungen[0].id; }
  function stapelHoehe(n) { return Math.min(n, 10) * 4.2; }
  function ablage(x, y) { K(g, x - 13, y - 5, 26, 7, 1.5, "#5d4a40"); }
  function unterlagen(x, y, anteil) {
    ablage(x, y);
    for (var i = 0; i < Math.ceil(anteil * 6); i++) { K(g, x - 10 + (i * 5) % 3, y - 9 - i * 3, 20, 7, 0.5, i % 2 ? "#ccd3d5" : "#dfe4e5"); K(g, x - 10 + (i * 5) % 3, y - 10 - i * 3, 20, 6, 0.5, "#ffffff"); }
  }
  function stapel(x, y, faelle) {
    var n = faelle.length;
    ablage(x, y);
    for (var i = 0; i < Math.min(n, 10); i++) {
      var s = (i * 5) % 3 - 1, yy = y - 7 - i * 4.2;
      if (BI.arbeit.gross(faelle[i])) { K(g, x - 12 + s, yy - 9, 24, 12, 1, "#fff3b8"); K(g, x - 12 + s, yy - 6, 24, 9, 1, i % 2 ? "#ffc928" : "#ffd84d"); continue; }   // dicker Auftrag: goldene Mappe
      K(g, x - 11 + s, yy - 7, 22, 11, 1, i % 2 ? "#cfa55a" : "#e3bd74"); K(g, x - 9 + s, yy - 8, 18, 9, 0.5, "#ffffff"); K(g, x - 11 + s, yy - 6, 22, 9, 1, i % 2 ? "#dcb266" : "#edca85");
    }
  }

  function telefon(x, y, abgehoben, klingelt, takt) {
    if (klingelt) {
      x += Math.sin(takt * 55) * 1.1;
      [9, 14].forEach(function (r, n) {
        [-1, 1].forEach(function (k) {
          g.beginPath(); g.arc(x, y - 9, r + 5, k < 0 ? Math.PI - 0.5 : -0.5, k < 0 ? Math.PI + 0.5 : 0.5);
          g.lineWidth = 2; g.strokeStyle = (takt * 5 + n) % 2 < 1.3 ? "#ffffff" : "rgba(255,255,255,.2)"; g.stroke();
        });
      });
    }
    M.vieleck(g, [[x - 8, y - 11], [x + 8, y - 11], [x + 11, y], [x - 11, y]], "#3a4a52"); K(g, x - 11, y - 1, 22, 3, 1, "#27333a");
    g.fillStyle = "#c7d3d7";
    for (var i = 0; i < 6; i++) g.fillRect(x - 5 + (i % 3) * 4, y - 6 + Math.floor(i / 3) * 3, 2.4, 1.8);
    if (!abgehoben) { K(g, x - 12, y - 15, 24, 5, 2.5, "#1f2a30"); K(g, x - 12, y - 14, 6, 5, 2, "#1f2a30"); K(g, x + 6, y - 14, 6, 5, 2, "#1f2a30"); }
    M.oval(g, x + 8, y - 3, 1.5, 1.5, klingelt ? "#ff5a48" : abgehoben ? "#7dffa0" : "#6c7c83");
  }

  // ---------- Typische Möbel der Abteilungen ----------
  function tafel(x, y, b, h, flaeche) {   // Gestell mit Tafel, x = Mitte, y = Boden
    M.schatten(g, x, y + 1, b / 2, 5);
    [-1, 1].forEach(function (k) { M.linie(g, [[x + k * (b / 2 - 12), y - 20], [x + k * (b / 2 - 12), y - 1]], 4, "#7d8b91"); M.linie(g, [[x + k * (b / 2 - 12) - 7, y], [x + k * (b / 2 - 12) + 7, y]], 3.5, "#5d6b71"); });
    K(g, x - b / 2, y - 12 - h, b, h, 4, "#8d9aa0"); K(g, x - b / 2 + 4, y - 8 - h, b - 8, h - 8, 2, flaeche);
  }

  var moebel = {
    // Sales: Verkaufstrichter, Pfeil zum Ziel und Umsatzkurve
    whiteboard: function (x, y) {
      tafel(x, y, 148, 72, "#fdfefe");
      var o = y - 74, rot = "#d9583b", blau = "#2f7fc0", gruen = "#2f8f63";
      [[17, "#f0b24a"], [12, "#ee9a3a"], [7, rot]].forEach(function (s, i) { M.vieleck(g, [[x - 48 - s[0], o + i * 13], [x - 48 + s[0], o + i * 13], [x - 48 + s[0] - 4, o + 10 + i * 13], [x - 48 - s[0] + 4, o + 10 + i * 13]], s[1]); });
      M.linie(g, [[x - 27, o + 18], [x - 11, o + 18]], 2.2, "#33464f"); M.linie(g, [[x - 16, o + 13], [x - 11, o + 18], [x - 16, o + 23]], 2.2, "#33464f");
      M.oval(g, x + 7, o + 18, 14, 14, rot); M.oval(g, x + 7, o + 18, 10, 10, "#ffffff"); M.oval(g, x + 7, o + 18, 6, 6, rot); M.oval(g, x + 7, o + 18, 2.2, 2.2, "#ffffff");
      M.linie(g, [[x + 30, o - 2], [x + 30, o + 36], [x + 65, o + 36]], 1.8, "#33464f");
      M.linie(g, [[x + 34, o + 29], [x + 43, o + 20], [x + 50, o + 24], [x + 63, o + 4]], 2.6, gruen);
      M.linie(g, [[x - 66, o + 45], [x - 32, o + 45]], 1.8, blau); M.linie(g, [[x - 8, o + 42], [x + 20, o + 42]], 1.8, blau);
      K(g, x - 20, y - 16, 40, 4, 1, "#5d6b71"); K(g, x - 15, y - 19, 11, 3, 1, rot); K(g, x + 1, y - 19, 11, 3, 1, blau);
    },
    // Marketing: Kork mit Plakaten, Notizzetteln und Megafon
    pinnwand: function (x, y) {
      tafel(x, y, 148, 72, "#cf9f68");
      var o = y - 78;
      K(g, x - 64, o, 34, 46, 1, "#ffffff"); K(g, x - 61, o + 3, 28, 24, 1, "#d9583b");
      M.vieleck(g, [[x - 56, o + 12], [x - 51, o + 12], [x - 41, o + 6], [x - 41, o + 24], [x - 51, o + 18], [x - 56, o + 18]], "#ffffff"); M.linie(g, [[x - 38, o + 11], [x - 36, o + 9]], 1.6, "#ffffff"); M.linie(g, [[x - 38, o + 19], [x - 36, o + 21]], 1.6, "#ffffff");
      M.linie(g, [[x - 59, o + 33], [x - 36, o + 33]], 2, "#9aa9ad"); M.linie(g, [[x - 59, o + 39], [x - 43, o + 39]], 2, "#9aa9ad");
      [["#ffe27a", -22, 2], ["#8fd0ec", -3, 5], ["#f7a9a0", -20, 26], ["#a9dfa6", 0, 28]].forEach(function (n) { K(g, x + n[1], o + n[2], 16, 16, 0.5, n[0]); M.linie(g, [[x + n[1] + 3, o + n[2] + 7], [x + n[1] + 12, o + n[2] + 7]], 1.2, "rgba(40,50,60,.5)"); M.linie(g, [[x + n[1] + 3, o + n[2] + 11], [x + n[1] + 9, o + n[2] + 11]], 1.2, "rgba(40,50,60,.5)"); });
      K(g, x + 24, o + 3, 42, 42, 1, "#ffffff");
      [[30, 12, "#3f8fb0"], [39, 20, "#eeb032"], [48, 27, "#d9583b"], [57, 33, "#2f8f63"]].forEach(function (s) { K(g, x + s[0], o + 41 - s[1], 6, s[1], 1, s[2]); });
      [[-47, 1], [45, 4], [-14, 3], [5, 6], [-12, 27], [8, 29]].forEach(function (n) { M.oval(g, x + n[0], o + n[1], 2, 2, "#2f7fc0"); });
    },
    // Finance: zwei Regale voller Ordner und ein Aktenschrank
    ordner: function (x, y) {
      M.schatten(g, x, y + 1, 78, 5);
      var farben = ["#2f8f63", "#3f6f86", "#2f8f63", "#d9583b", "#2b3a42", "#2f8f63", "#eeb032"];
      K(g, x - 74, y - 80, 104, 80, 3, "#b98a5c"); K(g, x - 70, y - 76, 96, 72, 1, "#73502f");
      for (var f = 0; f < 3; f++) {
        var u = y - 53 + f * 24.5;
        for (var i = 0; i < 11; i++) {
          if ((i + f * 4) % 9 === 7) continue;   // hier und da eine Lücke
          K(g, x - 68 + i * 8.5, u - 20, 7.4, 20, 1, farben[(i + f * 3) % 7]); K(g, x - 66.5 + i * 8.5, u - 16, 4.4, 7, 0.5, "#ffffff"); M.oval(g, x - 64.3 + i * 8.5, u - 4, 1.4, 1.4, "rgba(255,255,255,.75)");
        }
        g.fillStyle = "#cda070"; g.fillRect(x - 72, u, 100, 3.5);
      }
      K(g, x + 34, y - 60, 42, 60, 3, M.verlauf(g, x + 34, 0, x + 76, 0, "#a9b8bd", "#83949a"));
      for (var s = 0; s < 3; s++) { K(g, x + 37, y - 57 + s * 19, 36, 16, 1.5, "#bccacf"); K(g, x + 49, y - 52 + s * 19, 12, 3, 1, "#5d6b71"); K(g, x + 41, y - 53 + s * 19, 6, 5, 0.5, "#ffffff"); }
      K(g, x + 40, y - 70, 24, 10, 1, "#edca85"); K(g, x + 43, y - 76, 20, 6, 1, "#d9583b");
    }
  };

  // ---------- Fälle, die zum nächsten Tisch fliegen, und das Geld ----------
  // Der Tisch zu einem Platz, undefined = er steht auf einer anderen Etage.
  function tischHier(abteilung, platz) { var p = raumJetzt.zonen[abteilung].plaetze[platz]; return p && p.tisch; }

  function flug(w, lupe, figuren) {
    var von = tischHier(w.von.abteilung, w.von.platz), nach = w.nach && tischHier(w.nach, w.ziel.daten.platz);
    var gr = Math.min(1.7, lupe * 1.15);
    if (w.nach && BI.rohrpost.etagen(w.von, w.ziel.daten)) {
      BI.rohrpost.flug(g, raumJetzt, w, gr, von && { x: von.x, y: von.y - 44 }, nach && { x: nach.x + STAPEL_X, y: nach.y - 34 }, bogen);
      return;
    }
    if (!von) return;   // passiert auf einer anderen Etage
    var ax = von.x, ay = von.y - 44;
    if (!w.nach) {
      var t = w.zeit / BI.config.arbeit.geldDauer, lohn = w.betrag < 0, text = (lohn ? "−" : "+") + Math.abs(w.betrag).toLocaleString("de-DE") + " €";
      if (lohn) {   // über der Person, die ihn bekommt
        var f = figuren.filter(function (k) { return k.daten === w.von; })[0];
        ax = f.x; ay = kopfY(f) + 74;
      }
      g.save(); g.globalAlpha = Math.min(1, (1 - t) * 3); g.translate(ax, ay - 104 - t * 34); g.scale(gr, gr);
      g.font = "800 20px 'Segoe UI', system-ui, sans-serif";
      var b = g.measureText(text).width + 40;
      if (w.extra) K(g, -b / 2 - 3, -18, b + 6, 36, 18, "#ffd75e");   // mit Bonus: goldener Rand
      K(g, -b / 2, -15, b, 30, 15, lohn ? "#8f2f22" : "#1d3a45"); M.oval(g, -b / 2 + 16, 0, 9, 9, "#e0a02a"); M.oval(g, -b / 2 + 16, 0, 6.5, 6.5, "#ffd75e");
      g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.fillText(text, -b / 2 + 30, 1);
      g.restore();
      return;
    }
    bogen({ x: ax, y: ay }, { x: nach.x + STAPEL_X, y: nach.y - 34 }, w.zeit / w.dauer, gr, w);
  }

  // Ein Fall fliegt im Bogen von a nach b, s = 0 bis 1.
  function bogen(a, b, s, gr, w) {
    s = Math.min(1, s); s = s * s * (3 - 2 * s);
    g.save(); g.translate(a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s - Math.sin(s * Math.PI) * 90); g.rotate(Math.sin(s * Math.PI) * 0.18); g.scale(gr, gr);
    var dick = BI.arbeit.gross(w.wert);
    if (dick) { M.oval(g, 0, 0, 34, 34, "rgba(255,216,77,.35)"); K(g, -20, -24, 40, 46, 5, "#ffc928"); }
    else K(g, -15, -17, 32, 38, 3, "rgba(20,30,40,.25)");
    K(g, -16, -20, 32, 38, 3, dick ? "#fff3b8" : "#ffffff");
    if (w.art === "kunde") { K(g, -16, -20, 32, 7, 3, "#d9583b"); M.oval(g, 0, -4, 5.5, 5.5, "#46565e"); M.form(g, -9, 3, 18, 10, 5); g.fillStyle = "#46565e"; g.fill(); }
    else { for (var i = 0; i < 3; i++) K(g, -10, -13 + i * 6, i === 2 ? 12 : 20, 2.4, 1, "#9aa9ad"); M.linie(g, [[-9, 11], [-5, 7], [-2, 12], [3, 8]], 1.8, "#2f7fc0"); M.oval(g, 9, 9, 4.5, 4.5, "#d9951a"); }
    g.restore();
  }

  // Zahl über dem Stapel: so viele Fälle liegen auf diesem Tisch.
  function stapelZahl(f, lupe) {
    var n = hatFaelle(f.daten.abteilung) ? BI.arbeit.aufTisch(f).length : 0, p = raumJetzt.zonen[f.daten.abteilung].plaetze[f.daten.platz];
    if (!n) return;
    var gr = Math.min(1.7, lupe), voll = BI.arbeit.stau(f), text = voll ? "Stau: " + n : String(n), h = 24 * gr, y = p.tisch.y - 34 - stapelHoehe(n) - h / 2;
    bildchen("zahl-" + f.daten.id, [p.tisch.x + 20, y - h / 2 - 4, p.tisch.x + 46 + 90 * gr, y + h / 2 + 4], FEST, text + "/" + gr, function () {
      g.font = "800 " + 16 * gr + "px 'Segoe UI', system-ui, sans-serif";
      var b = Math.max(24 * gr, g.measureText(text).width + 14 * gr), x = Math.max(p.tisch.x + STAPEL_X, p.tisch.x + 26 + b / 2);
      K(g, x - b / 2 - 2, y - h / 2 - 2, b + 4, h + 4, h / 2 + 2, "#ffffff"); K(g, x - b / 2, y - h / 2, b, h, h / 2, voll ? "#c93a26" : "#1d3a45");
      M.schrift(g, text, x, y + gr, 16 * gr, "#ffffff");
    });
  }

  // Freier Platz: gestrichelter Umriss mit Plus. Antippen öffnet die Bewerber.
  function freierPlatz(p, abt, hell) {
    var x = p.tisch.x, y = p.tisch.y - 16, dunkel = M.dunkler(abt.farbe, 0.25);
    g.save();
    M.form(g, x - 59, y - 50, 118, 72, 8); g.fillStyle = hell ? "rgba(255,255,255,.65)" : "rgba(255,255,255,.3)"; g.fill();
    g.setLineDash([9, 7]); g.lineWidth = 2.4; g.strokeStyle = dunkel; g.stroke();
    g.restore();
    M.oval(g, x, y - 14, 17, 17, "#ffffff");
    M.linie(g, [[x - 8, y - 14], [x + 8, y - 14]], 3.6, dunkel); M.linie(g, [[x, y - 22], [x, y - 6]], 3.6, dunkel);
  }

  // Gestrichelter Umriss für Geräte aus dem Laden. Antippen öffnet ihn.
  function zuKaufen(x, y, b, h, hell) {
    g.save();
    M.form(g, x - b / 2, y - h, b, h, 6); g.fillStyle = hell ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.5)"; g.fill();
    g.setLineDash([6, 5]); g.lineWidth = 2.2; g.strokeStyle = "#1d3a45"; g.stroke();
    g.restore();
    M.oval(g, x, y - h / 2, 12, 12, "#ffd75e");
    M.linie(g, [[x - 5.5, y - h / 2], [x + 5.5, y - h / 2]], 3, "#1d3a45"); M.linie(g, [[x, y - h / 2 - 5.5], [x, y - h / 2 + 5.5]], 3, "#1d3a45");
  }

  // ---------- Was sich bewegt ----------
  function fenster(x, takt) {
    var y = 24, b = 84, h = 66;
    K(g, x - 2, y - 2, b + 4, h + 6, 3, "rgba(30,20,10,.18)"); K(g, x - 3, y - 4, b + 6, h + 7, 3, LEISTE);
    g.save(); g.beginPath(); g.rect(x + 2, y + 1, b - 4, h - 4); g.clip();
    g.fillStyle = M.verlauf(g, 0, y, 0, y + h, "#7fc3ea", "#dff2fa"); g.fillRect(x, y, b, h);
    for (var i = 0; i < 2; i++) {   // Wolken ziehen über alle Fenster hinweg
      var wx = ((takt * 5 + i * 95 - x) % 190 + 190) % 190 - 40;
      g.globalAlpha = 0.9;
      M.oval(g, x + wx, y + 15 + i * 9, 13, 5, "#fff"); M.oval(g, x + wx + 8, y + 11 + i * 9, 9, 6, "#fff");
      g.globalAlpha = 1;
    }
    [[0, 26, 18, "#9dbccb"], [20, 40, 13, "#86a9ba"], [35, 22, 17, "#a7c4d1"], [53, 34, 14, "#7d9fb1"], [68, 25, 18, "#9dbccb"]].forEach(function (k, n) {
      g.fillStyle = k[3]; g.fillRect(x + k[0], y + h - k[1], k[2], k[1]);
      g.fillStyle = "rgba(255,246,200,.75)";
      for (var f = 0; f < 6; f++) if ((f + n) % 3) g.fillRect(x + k[0] + 3 + (f % 2) * 6, y + h - k[1] + 4 + Math.floor(f / 2) * 7, 3, 3);
    });
    g.restore();
    g.fillStyle = LEISTE; g.fillRect(x + b / 2 - 1.5, y, 3, h);
    K(g, x - 6, y + h, b + 12, 6, 2, LEISTE);
  }

  function uhr(p, takt) {
    M.oval(g, p.x + 1, p.y + 2, 17, 17, "rgba(30,20,10,.2)"); M.oval(g, p.x, p.y, 17, 17, "#2b3a42"); M.oval(g, p.x, p.y, 14, 14, "#fff");
    function zeiger(w, l, b, f) { M.linie(g, [[p.x, p.y], [p.x + Math.sin(w) * l, p.y - Math.cos(w) * l]], b, f); }
    zeiger(takt * 0.05 + 4.6, 7, 2.2, "#2b3a42"); zeiger(takt * 0.6, 11, 1.6, "#2b3a42");
  }

  function tuer(r, offen) {
    var x = r.tuer.x - 27, w = r.wand, h = 112, b = 54;
    K(g, x - 7, w - h - 7, b + 14, h + 7, 3, RAHMEN);
    g.fillStyle = M.verlauf(g, 0, w - h, 0, w, "#fdf3d8", "#cdb893"); g.fillRect(x, w - h, b, h);   // Treppenhaus
    g.fillStyle = "#a98e66"; g.fillRect(x, w - 12, b, 12);
    var breit = b * (1 - 0.8 * offen), tief = 9 * offen;
    M.vieleck(g, [[x, w - h], [x + breit, w - h + tief * 0.6], [x + breit, w + tief], [x, w]], M.verlauf(g, x, 0, x + breit, 0, "#b9693c", "#99512b"));
    if (offen < 0.6) {
      var i = breit / b;
      M.form(g, x + 9 * i, w - h + 10, 36 * i, 44, 3); g.fillStyle = "rgba(205,232,240,.85)"; g.fill();
      M.form(g, x + 9 * i, w - 46, 36 * i, 34, 3); g.lineWidth = 1.5; g.strokeStyle = "#7c3f20"; g.stroke();
    }
    M.oval(g, x + breit * 0.87, w - 50 + tief * 0.5, 2.8, 2.8, "#f3d27a");
  }

  // ---------- Zusammenbau ----------
  var fest = null, festRaum = null, festMass = 0;

  function festesBild(raum, mass) {
    if (festRaum === raum && festMass === mass) return fest;
    if (fest) fest.width = fest.height = 0;   // Speicher vom alten Hintergrund sofort freigeben
    fest = document.createElement("canvas");
    fest.width = Math.ceil(raum.breite * mass); fest.height = Math.ceil(raum.hoehe * mass);
    g = fest.getContext("2d"); g.scale(mass, mass);
    if (look(raum).fest) look(raum).fest(g, raum, { dielen: dielen, kacheln: kacheln, teppich: teppich, kueche: kueche, chefbuero: chefbuero, sofa: sofa, regal: regal, bild: bild });
    else bueroMalen(raum);
    BI.rohrpost.fest(g, raum);
    festRaum = raum; festMass = mass;
    return fest;
  }

  // Jedes Gebäude kann anders aussehen (siehe js/lagerhalle.js). Was dort fehlt, sieht aus wie im Büro.
  function look(raum) { return BI.looks && BI.looks[raum.look] || {}; }

  function bueroMalen(raum) {
    dielen(0, raum.wand, raum.breite, raum.hoehe - raum.wand, HOLZ);
    kacheln(0, raum.wand, raum.kueche.b, raum.streifen - raum.wand);
    dielen(raum.chef.x, raum.wand, raum.chef.b, raum.streifen - raum.wand, "#7d5233");
    rueckwand(raum);
    K(g, raum.tuer.x - 34, raum.wand + 12, 68, 24, 4, "#5d4a40"); M.form(g, raum.tuer.x - 30, raum.wand + 15, 60, 18, 3); g.lineWidth = 1.5; g.strokeStyle = "#8a7060"; g.stroke();
    if (raum.sofa) M.oval(g, raum.sofa.x + 6, raum.sofa.y + 22, 96, 30, "#d9cdb8");
    sonne(raum);
    kueche(raum);
    chefbuero(raum);
    if (raum.quer) { bild(1502, 28, 70, 52, "kurve"); }
    else bild(598, 32, 46, 40, "kurve");
    if (raum.sofa) { bild(954, 32, 46, 40, "berg"); sofa(raum.sofa.x, raum.sofa.y); regal(raum.regal.x, raum.regal.y, 78, 92); }
    trennwand(raum.halle.x, raum); trennwand(raum.chef.x, raum);
    BI.config.abteilungen.forEach(function (a) { teppich(raum.zonen[a.id], a.farbe); });
  }

  // Malt über ein Zwischenbild (siehe zwischenbild.js). Solange malen() läuft, zeigt g auf dessen kleine Leinwand.
  var Z = BI.zwischenbild, LANGSAM = Z.LANGSAM, FEST = Z.FEST;
  function bildchen(name, box, abstand, stand, malen) {
    var vorher = g;
    Z.malen(name, box, abstand, stand, function (c) { g = c; malen(); g = vorher; });
  }

  // zustand: { figuren, arbeit, gewaehlt, unterMaus, tuerOffen, takt, lupe }
  function alles(ctx, raum, mass, zustand) {
    var hinten = festesBild(raum, mass), takt = zustand.takt, liste = [];
    var arbeit = zustand.arbeit;
    g = ctx; raumJetzt = raum;
    // Breite aus dem Bild selbst, damit es Punkt für Punkt passt und nicht verschwimmt.
    g.drawImage(hinten, 0, 0, hinten.width / mass, hinten.height / mass);
    var eigen = look(raum);
    Z.anfang(ctx, raum, takt);
    raum.fenster.forEach(function (x) { if (!eigen.fensterDa || eigen.fensterDa(raum, x)) bildchen("fenster" + x, [x - 8, 16, x + 92, 100], LANGSAM, "", function () { fenster(x, takt); }); });
    bildchen("uhr", [raum.uhr.x - 20, raum.uhr.y - 20, raum.uhr.x + 20, raum.uhr.y + 22], LANGSAM, "", function () { uhr(raum.uhr, takt); });
    if (eigen.tuer) eigen.tuer(g, raum, zustand.tuerOffen); else tuer(raum, zustand.tuerOffen);
    if (eigen.bewegt) eigen.bewegt(g, raum, takt);

    function dazu(y, malen) { liste.push({ y: y, malen: malen }); }
    // Dasselbe als Zwischenbild: [links, oben, rechts, unten] rund um x, unten, dann wie oft neu gemalt wird
    function fertig(y, name, x, unten, rand, abstand, stand, malen) {
      var box = [x + rand[0], unten + rand[1], x + rand[2], unten + rand[3]];
      if (Z.sichtbar(box)) dazu(y, function () { bildchen(name, box, abstand, stand, malen); });
    }
    function gruen(y, name, x, unten, gr, art) {
      fertig(y, name, x, unten, [-66 * gr, -96 * gr, 66 * gr, 8 * gr], LANGSAM, "", function () { pflanze(x, unten, gr, takt, art); });
    }
    var figuren = zustand.figuren, maus = zustand.unterMaus || {};
    function betont(f) { return f.daten.id === zustand.gewaehlt || maus.figur === f; }
    function macht(ort) { return figuren.some(function (f) { return f.zustand === "pause" && f.ort === ort; }); }

    BI.config.abteilungen.forEach(function (a) {
      var z = raum.zonen[a.id];
      z.wandTeile.forEach(function (t, n) {
        fertig(z.y + 4, "wand-" + a.id + n, t[0], z.y, [-4, -45, Math.max(t[1] - t[0], 178) + 4, 14], FEST, "", function () { abteilungswand(z, a, n); });
      });
      z.plaetze.forEach(function (p, n) {
        var f = figuren.filter(function (k) { return k.daten.abteilung === a.id && k.daten.platz === n; })[0], name = a.id + n, tx = p.tisch.x, ty = p.tisch.y;
        if (!f) { bildchen("frei-" + name, [tx - 63, ty - 70, tx + 63, ty + 10], FEST, maus.platz === p, function () { freierPlatz(p, a, maus.platz === p); }); return; }
        var stuhl = BI.platz.stufe(f, "stuhl");
        fertig(p.y - 1, "stuhl-" + name, p.x, p.y, [-42, -102, 42, 14], FEST, stuhl, function () { BI.ausstattung.stuhl(g, p.x, p.y, stuhl); });
        // Ein klingelndes Telefon zittert schnell, da wird jedes Bild gemalt.
        fertig(ty, "tisch-" + name, tx, ty, [-78, -116, 78, 24], f.geste === "klingeln" ? 0 : LANGSAM, f.daten.id + f.geste + f.zustand, function () {
          BI.ausstattung.tisch(g, tx, ty, a.farbe, BI.platz.stufe(f, "tisch"), takt); aufDemTisch(p, a, f, takt);
        });
      });
      fertig(z.moebel.y, "moebel-" + a.id, z.moebel.x, z.moebel.y, [-86, -94, 86, 10], FEST, "", function () { moebel[a.moebel](z.moebel.x, z.moebel.y); });
      if (raum.quer) {
        gruen(z.y + 40, "palme-" + a.id, z.x + z.b - 24, z.y + 40, 0.95);
        gruen(z.y + z.h - 6, "hanf-" + a.id, z.x + 26, z.y + z.h - 8, 0.8, "bogenhanf");
      } else gruen(z.y + 30, "hanf-" + a.id, z.x + z.b - 20, z.y + 30, 0.8, "bogenhanf");
    });

    BI.raucher.dazu(raum, function (y, name, x, unten, rand, abstand, stand, malen) { fertig(y, name, x, unten, rand, abstand, stand, function () { malen(g); }); }, FEST);
    if (raum.quer) gruen(raum.raucher.y - 66, "lounge-hanf", 1134, raum.raucher.y - 66, 0.95, "bogenhanf");
    else { gruen(raum.raucher.y - 14, "lounge-palme", 584, raum.raucher.y - 14, 1.15); gruen(raum.raucher.y - 14, "lounge-hanf", 654, raum.raucher.y - 14, 0.95, "bogenhanf"); }
    BI.managerbild.dazu(raum, dazu, figuren, maus);   // nutzt selbst Zwischenbilder

    var ti = raum.tisch, w = raum.wasser, d = raum.drucker;
    fertig(ti.y - 33, "hocker", ti.x, ti.y - 24, [-18, -22, 18, 18], FEST, "", function () { hocker(ti.x, ti.y - 24); });
    fertig(ti.y + 16, "kuechentisch", ti.x, ti.y, [-70, -44, 70, 30], FEST, "", function () { kuechentisch(ti.x, ti.y); });
    fertig(w.y, "wasser", w.x, w.y, [-22, -92, 22, 8], FEST, "", function () { wasserspender(w); });
    var kaffee = BI.upgrades.stufe("kaffee"), snack = BI.upgrades.stufe("snack"), kp = raum.kaffee, sp = raum.snack;
    fertig(raum.wand, "kaffee", kp.x, kp.y, [-38, -84, 38, 8], LANGSAM, kaffee + "/" + (maus.kauf === "kaffee"), function () {
      if (kaffee) BI.ausstattung.kaffee(g, kp.x, kp.y, kaffee, takt, macht("kaffee"));
      else zuKaufen(kp.x, kp.y, 34, 38, maus.kauf === "kaffee");
    });
    fertig(sp.y, "snack", sp.x, sp.y, [-38, -128, 38, 10], LANGSAM, snack + "/" + (maus.kauf === "snack"), function () {
      if (snack) BI.ausstattung.snack(g, sp.x, sp.y, snack, takt); else zuKaufen(sp.x, sp.y, 50, 84, maus.kauf === "snack");
    });
    fertig(d.y, "drucker", d.x, d.y, [-36, -68, 36, 10], LANGSAM, macht("drucker"), function () { drucker(d, macht("drucker"), takt); });
    fertig(raum.streifen, "chefglas", raum.chef.x, raum.streifen, [0, -64, raum.breite - raum.chef.x + 4, 10], FEST, "", function () { chefglas(raum); });
    if (!raum.etage && BI.paket.da()) {
      var pk = raum.paket;
      fertig(pk.y, "paket", pk.x, pk.y, [-28, -60, 28, 9], LANGSAM, maus.art === "paket", function () { BI.paketfenster.karton(g, pk.x, pk.y - Math.abs(Math.sin(takt * 2.5)) * 3, maus.art === "paket" ? 1.08 : 0.95, 0); });
    }
    gruen(raum.wand + 66, "palme-chef", kanten(raum.chef) - 34, raum.wand + (raum.quer ? 120 : 96), 1.05);
    if (raum.quer) gruen(raum.wand + 50, "palme-halle", 692, raum.wand + 42, 1.1);

    figuren.forEach(function (f) {
      if (f.zustand === "draussen") return;
      var sitzt = BI.figuren.sitzt(f), fy = f.y + (sitzt ? 30 : 0), anteil = f.geste ? f.gesteZeit / BI.config.gesten[f.geste] : 0;
      fertig(f.y, "person-" + f.daten.id, f.x, fy, [-44, -132, 44, 12], f.zustand === "laeuft" ? 0 : Z.mensch(f.geste, anteil), f.zustand + f.geste + f.ansicht, function () {
        BI.person.malen(g, f.daten, f.x, fy, {
          pose: sitzt ? "sitzt" : f.zustand === "laeuft" ? "laeuft" : "steht", ansicht: f.ansicht, blick: f.blick, takt: f.takt,
          beine: f.zustand === "pause", traegt: f.traegt, trinkt: f.trinkt, stimmung: BI.figuren.stimmung(f), spricht: BI.figuren.spricht(f), schaut: f.schaut,
          geste: f.geste, gesteAnteil: anteil
        });
      });
    });

    // Was weiter vorne steht, wird später gemalt. Smileys liegen über allem.
    liste.sort(function (p, q) { return p.y - q.y; });
    liste.forEach(function (e) { e.malen(); });
    figuren.forEach(function (f) {
      if (f.zustand === "draussen") return;
      var hoch = f.geste === "strecken" ? Math.sin(f.gesteZeit / BI.config.gesten.strecken * Math.PI) * 12 : 0;
      var pop = f.wechselZeit < 0.8 ? Math.sin(f.wechselZeit / 0.8 * Math.PI) * 9 : 0;   // kurz größer, wenn die Laune kippt
      var sy = kopfY(f) - hoch + Math.sin(f.takt * 2) * 1.5;
      var gr = (betont(f) ? 17 : 13) + pop, laune = BI.figuren.stimmung(f);
      if (pop) BI.person.smiley(g, f.x, sy, gr, laune);
      else Z.stempel("smiley-" + laune + gr, f.x, sy, gr * 1.4, function (c) { BI.person.smiley(c, 0, 0, gr, laune); });
      if (f.erholtZeit < 1.6) {   // gute Pause gehabt: grünes Plus steigt auf
        var et = f.erholtZeit / 1.6, r = f.plusGross ? 10 : 6, ex = f.x + 20 + r, ey = sy - 4 - et * 24;
        g.save(); g.globalAlpha = Math.min(1, (1 - et) * 2.5);
        [[r + 2, "#ffffff"], [r * 0.75, "#2fa84a"]].forEach(function (s) {
          M.linie(g, [[ex - r, ey], [ex + r, ey]], s[0], s[1]); M.linie(g, [[ex, ey - r], [ex, ey + r]], s[0], s[1]);
        });
        g.restore();
      }
      if (f.gestresst) stress(f.x, sy, f.takt);
    });
    figuren.forEach(function (f) { stapelZahl(f, zustand.lupe); });
    arbeit.fluege.forEach(function (w) { flug(w, zustand.lupe, figuren); });
    BI.managerbild.sprueche(raum, function (text, x, y) { blase(text, x, y, zustand.lupe, raum); });
    figuren.forEach(function (f) {
      if (BI.figuren.spricht(f)) blase(BI.figuren.satz(f), f.x, kopfY(f) - 20, zustand.lupe, raum);
    });
  }

  // Kleine Blitze neben dem Smiley: gestresst.
  function stress(x, y, takt) {
    [-1, 1].forEach(function (k) {
      var w = Math.sin(takt * 9 + k) * 1.5, px = x + k * 25 + w;
      var p = [[px - k * 3, y - 11], [px + k * 3, y - 4], [px - k * 2, y - 1], [px + k * 4, y + 8]];
      M.linie(g, p, 6, "#ffffff"); M.linie(g, p, 3, "#f0634f");
    });
  }

  function kopfY(f) { return f.y + (BI.figuren.sitzt(f) ? 30 : 0) - 122; }

  // Sprechblase. lupe hält die Schrift auch am Handy lesbar.
  function blase(text, x, y, lupe, raum) {
    var gr = 15 * lupe, zeilen = [""], breite = 0;
    g.font = "600 " + gr + "px 'Segoe UI', system-ui, sans-serif";
    text.split(" ").forEach(function (wort) {
      var z = zeilen[zeilen.length - 1], neu = z ? z + " " + wort : wort;
      if (z && g.measureText(neu).width > gr * 11.5) zeilen.push(wort); else zeilen[zeilen.length - 1] = neu;
    });
    zeilen.forEach(function (z) { breite = Math.max(breite, g.measureText(z).width); });
    var b = breite + gr * 1.5, h = zeilen.length * gr * 1.3 + gr * 0.9, oben = y - h - gr * 0.6;
    var links = Math.max(6, Math.min(raum.breite - b - 6, x - b / 2));
    M.form(g, links, oben + 3, b, h, gr * 0.7); g.fillStyle = "rgba(20,30,40,.22)"; g.fill();
    K(g, links, oben, b, h, gr * 0.7, "#ffffff");
    M.vieleck(g, [[x - gr * 0.5, oben + h - 1], [x + gr * 0.5, oben + h - 1], [x, oben + h + gr * 0.6]], "#ffffff");
    zeilen.forEach(function (z, i) {
      g.font = "600 " + gr + "px 'Segoe UI', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#1d2f36"; g.fillText(z, links + b / 2, oben + gr * 0.45 + gr * 1.3 * (i + 0.5));
    });
  }

  BI.zeichnen = alles;
})();
