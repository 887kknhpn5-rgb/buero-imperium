// Der Raucherplatz: wer raucht, wo die Glaskabine steht und wie sie aussieht. Jede Etage hat einen, mit zwei Stehplätzen.
// Die Zahlen stehen in config.js unter "raucher", die Laune unter zufriedenheit.erholung.
(function () {
  var M = BI.malen, K = M.kasten, RAHMEN = "#33464f";

  // Wer raucht, ergibt sich aus Nummer und Name. Deshalb muss es nicht gespeichert werden und gilt auch für alte Spielstände.
  function raucht(d) {
    if (d.raucht !== undefined) return d.raucht === true;
    var saat = d.id * 7919;
    for (var i = 0; i < d.name.length; i++) saat = saat * 31 + d.name.charCodeAt(i) | 0;
    return BI.bewerber.wuerfel(saat)() < BI.config.raucher.anteil;
  }

  // Die Lounge: x = Mitte, y = vorderer Rand, b = Breite, h = Höhe, t = Tiefe vom Boden, dazu die Mitten von Schild, Stehtisch und Sofa.
  // Quer liegt sie in der Halle neben dem Chefbüro, die Fenster sitzen in der Rückwand vom Gebäude und der Holzboden beginnt an der Wandkante.
  // Hochkant liegt sie unter den Abteilungen, also mitten im Haus. Dort hat sie eine Holzwand mit Moosbildern statt Fenstern nach draußen.
  function stelle(quer) {
    return quer ? { x: 1264, y: 264, b: 296, h: 238, t: 124, felder: 3, fenster: true, schild: { x: 1264, y: -4 }, tisch: 1184, sofa: { x: 1326, y: 62 }, asche: null }
      : { x: 387, y: 1238, b: 606, h: 152, t: 50, felder: 6, fenster: false, schild: { x: 410, y: 26 }, tisch: 210, sofa: { x: 410, y: 16 }, asche: 520 };
  }

  // Weg vom Flur zu Stehplatz n (0 oder 1), siehe raum.js
  function zugang(r, n) {
    var s = r.raucher, x = s.tisch + (n ? 1 : -1) * 40, y = s.y - 16;
    if (r.quer) return [{ x: x, y: r.gangY }, { x: x, y: y }];
    return [{ x: r.flurX, y: y - 24 }, { x: x, y: y - 24 }, { x: x, y: y }];
  }

  // Freie Stehplätze als Ziele für die Pause, leer = raucht nicht oder alles besetzt
  function ziele(f, frei) {
    if (!raucht(f.daten)) return [];
    var ort = ["rauchen:0", "rauchen:1"].filter(frei)[0], liste = [];
    for (var i = 0; ort && i < BI.config.raucher.gewicht; i++) liste.push(ort);
    return liste;
  }

  // ---------- Malen ----------
  function zigarette(g, x, y, b) {   // Zeichen auf dem Schild
    K(g, x - b / 2, y, b, 4, 1, "#ffffff"); K(g, x - b / 2, y, b * 0.28, 4, 1, "#e0a05a"); K(g, x + b / 2 - 2.5, y, 2.5, 4, 1, "#f0634f");
    M.linie(g, [[x + b / 2 - 2, y - 2], [x + b / 2 - 4, y - 5], [x + b / 2 - 1, y - 8]], 1.4, "#ffffff");
  }

  function aschenbecher(g, x, y) {
    M.schatten(g, x, y, 9, 3);
    K(g, x - 5, y - 34, 10, 34, 2, M.verlauf(g, x - 5, 0, x + 5, 0, "#c3cdd0", "#7d8b91"));
    M.oval(g, x, y - 34, 8, 3, "#5d6b71"); M.oval(g, x, y - 34.5, 5.5, 1.8, "#d9d2c4");
  }

  function aussicht(g, s, l, o, u) {   // Fenster mit Blick auf eine Hecke
    var i, x, n = s.felder;
    g.fillStyle = "#bfe0e6"; g.fillRect(l, o, s.b, u - o);
    g.save(); g.beginPath(); g.rect(l, o, s.b, u - o); g.clip();
    for (i = 0; i * 20.2 < s.b; i++) M.oval(g, l + 10 + i * 20.2, u - 24 - (i * 7) % 9, 15, 15 + (i * 5) % 8, ["#5f9f63", "#4b8a55", "#74b074"][i % 3]);
    g.restore();
    g.fillStyle = "rgba(226,244,248,.34)"; g.fillRect(l, o, s.b, u - o);
    for (i = 0; i < n; i++) { x = l + i * s.b / n; M.vieleck(g, [[x + 40, o], [x + 62, o], [x + 32, u], [x + 10, u]], "rgba(255,255,255,.24)"); }
  }

  function holzwand(g, s, l, o, u) {
    var i, j, x, n = s.felder, feld = s.b / n;
    g.fillStyle = "#6f4830"; g.fillRect(l, o, s.b, u - o);
    for (x = l; x < l + s.b - 2; x += 9) { g.fillStyle = "#9a6a47"; g.fillRect(x, o, 6.5, u - o); g.fillStyle = "rgba(255,226,180,.18)"; g.fillRect(x, o, 1.5, u - o); }
    for (i = 0; i < n; i++) if (Math.abs(l + (i + 0.5) * feld - s.schild.x) > 110) {   // Moosbilder, wo kein Schild hängt
      x = l + (i + 0.5) * feld; K(g, x - 33, o + 32, 66, 42, 3, "#4a2f1f"); g.save(); M.form(g, x - 30, o + 35, 60, 36, 2); g.clip();
      g.fillStyle = "#4b8a55"; g.fillRect(x - 30, o + 35, 60, 36);
      for (j = 0; j < 22; j++) M.oval(g, x - 30 + (j * 23.7) % 60, o + 35 + (j * 13.3) % 36, 8, 6, ["#5f9f63", "#74b074", "#3f7a4b", "#8cc07a"][j % 4]);
      g.restore();
    }
  }

  // Holzboden, Rückwand mit Holzsockel, Lichterkette und Schild. Vorne ist sie offen.
  function lounge(g, s) {
    var l = s.x - s.b / 2, re = l + s.b, o = s.y - s.h, u = s.y - s.t, n = s.felder, i, x;
    K(g, l, u, s.b, s.y - u + 4, 4, "#7d5236");
    for (i = 0; i < Math.round(s.t / 13); i++) { K(g, l + 3, u + 1 + i * 13, s.b - 6, 12, 1, i % 2 ? "#a8764f" : "#b38159"); for (x = l + 40 + (i * 67) % 120; x < re - 10; x += 134) { g.fillStyle = "rgba(80,48,28,.45)"; g.fillRect(x, u + 1 + i * 13, 1.4, 12); } }
    if (s.fenster) aussicht(g, s, l, o, u); else holzwand(g, s, l, o, u);
    K(g, l, u - 22, s.b, 24, 2, "#8a5c3c"); g.fillStyle = "#a87450"; g.fillRect(l, u - 22, s.b, 4);
    for (i = 0; i <= n; i++) K(g, l + i * (s.b - 5) / n, o, 5, u - o + 2, 1, RAHMEN);
    K(g, l - 3, o - 4, s.b + 6, 11, 3, RAHMEN);
    g.beginPath(); g.moveTo(l + 4, o + 8); for (i = 0; i < n; i++) g.quadraticCurveTo(l + (i + 0.5) * s.b / n, o + 30, l + (i + 1) * s.b / n, o + 8); g.lineWidth = 1.6; g.strokeStyle = "#2b3940"; g.stroke();
    for (i = 0; i < n; i++) [0.2, 0.5, 0.8].forEach(function (t) { var lx = l + (i + t) * s.b / n, ly = o + 8 + 44 * t * (1 - t) + 4; M.oval(g, lx, ly, 9, 9, "rgba(255,214,110,.3)"); M.oval(g, lx, ly, 3.6, 4.4, "#ffe08a"); });
    // Schild
    x = s.schild.x; o += s.schild.y;
    K(g, x - 104, o, 208, 34, 6, "#22333b"); M.form(g, x - 101.5, o + 2.5, 203, 29, 4); g.lineWidth = 1.6; g.strokeStyle = "#ffd75e"; g.stroke();
    zigarette(g, x - 80, o + 17, 24); M.schrift(g, "RAUCHERLOUNGE", x + 17, o + 18, 17, "#ffffff");
  }

  function stehtisch(g, x, y) {
    M.schatten(g, x, y + 1, 18, 5);
    M.oval(g, x, y, 13, 4, "#33464f"); K(g, x - 2.5, y - 46, 5, 46, 1, "#5d6b71");
    M.oval(g, x, y - 45, 24, 7.5, "#6e452b"); M.oval(g, x, y - 47.5, 24, 7.5, "#c08a5c");
    M.oval(g, x, y - 49, 9, 3.4, "#5d6b71"); M.oval(g, x, y - 50, 7, 2.2, "#d9d2c4"); K(g, x - 1, y - 53, 8, 2.4, 1, "#ffffff"); K(g, x + 6, y - 53, 2, 2.4, 1, "#f0634f");
  }

  function couchtisch(g, x, y) {
    M.schatten(g, x, y, 34, 5); [-24, 24].forEach(function (d) { K(g, x + d - 2, y - 16, 4, 16, 1, "#5d6b71"); });
    M.oval(g, x, y - 16, 34, 8, "#6e452b"); M.oval(g, x, y - 18.5, 34, 8, "#c08a5c");
    M.oval(g, x - 10, y - 20, 8, 3, "#5d6b71"); M.oval(g, x - 10, y - 21, 6, 2, "#d9d2c4"); K(g, x + 9, y - 29, 9, 10, 2, "#ffffff"); M.oval(g, x + 13.5, y - 28.5, 4, 1.4, "#6b4630");
  }

  function sofa(g, x, y) {
    M.schatten(g, x, y + 2, 82, 8);
    K(g, x - 74, y - 46, 148, 36, 9, "#8c4a35");
    for (var i = 0; i < 3; i++) { K(g, x - 66 + i * 44.5, y - 43, 43, 22, 5, "#a65a41"); K(g, x - 66 + i * 44.5, y - 25, 43, 17, 5, "#b86a4e"); }
    K(g, x - 80, y - 34, 15, 33, 6, "#7b3f2d"); K(g, x + 65, y - 34, 15, 33, 6, "#7b3f2d"); K(g, x - 66, y - 9, 132, 8, 2, "#6b3526");
    K(g, x - 56, y - 38, 20, 19, 4, "#eeb032"); K(g, x + 36, y - 38, 20, 19, 4, "#3f8f8a");
  }

  // Meldet alles bei zeichnen.js an, jedes Teil als festes Zwischenbild.
  function dazu(r, fertig, FEST) {
    var s = r.raucher;
    function teil(y, name, x, h, oben, malen) { fertig(y, "raucher-" + name, x, s.y, [-h, oben, h, 8], FEST, "", malen); }
    teil(s.y - s.t - 2, "lounge", s.x, s.b / 2 + 6, -s.h - 20, function (g) { lounge(g, s); });
    teil(s.y - s.sofa.y, "sofa", s.sofa.x, 88, -s.sofa.y - 52, function (g) { sofa(g, s.sofa.x, s.y - s.sofa.y); });
    teil(s.y - 14, "tisch", s.tisch, 28, -76, function (g) { stehtisch(g, s.tisch, s.y - 14); });
    if (s.asche) teil(s.y - 14, "asche", s.asche, 14, -56, function (g) { aschenbecher(g, s.asche, s.y - 14); });
    else teil(s.y - 8, "couchtisch", s.sofa.x, 40, -44, function (g) { couchtisch(g, s.sofa.x, s.y - 8); });
  }

  BI.raucher = { raucht: raucht, stelle: stelle, zugang: zugang, ziele: ziele, dazu: dazu };
})();
