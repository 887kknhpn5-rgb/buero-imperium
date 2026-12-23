// Der Raucherplatz: wer raucht, wo die Glaskabine steht und wie sie aussieht. Jede Etage hat einen, mit zwei Stehplätzen.
// Die Zahlen stehen in config.js unter "raucher", die Laune unter zufriedenheit.erholung.
(function () {
  var M = BI.malen, K = M.kasten, GLAS = "rgba(190,226,238,.3)", RAHMEN = "#33464f", TISCH = 210;   // TISCH: Mitte vom Stehtisch in der Lounge

  // Wer raucht, ergibt sich aus Nummer und Name. Deshalb muss es nicht gespeichert werden und gilt auch für alte Spielstände.
  function raucht(d) {
    if (d.raucht !== undefined) return d.raucht === true;
    var saat = d.id * 7919;
    for (var i = 0; i < d.name.length; i++) saat = saat * 31 + d.name.charCodeAt(i) | 0;
    return BI.bewerber.wuerfel(saat)() < BI.config.raucher.anteil;
  }

  // x = Mitte, y = vorderer Rand. Quer steht die Kabine hinten in der Ecke der Halle, direkt am Chefbüro, hochkant ist es eine breite Lounge unter den Abteilungen.
  function stelle(quer) { return quer ? { x: 1166, y: 270, b: 96 } : { x: 387, y: 1238, b: 606 }; }

  // Weg vom Flur zu Stehplatz n (0 oder 1), siehe raum.js
  function zugang(r, n) {
    var s = r.raucher, x = (r.quer ? s.x : TISCH) + (n ? 1 : -1) * (r.quer ? 23 : 40), y = s.y - 16;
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

  // Quer: Rückwand, Dach mit Abzug und Schild
  function hinten(g, s) {
    var l = s.x - s.b / 2, o = s.y - 178, u = s.y - 54;
    K(g, l, u, s.b, s.y - u, 3, "rgba(60,76,84,.28)");
    g.fillStyle = GLAS; g.fillRect(l, o, s.b, u - o);
    M.vieleck(g, [[l + 14, o], [l + 34, o], [l + 12, u], [l, u], [l, u - 24]], "rgba(255,255,255,.2)");
    [l, l + s.b - 4].forEach(function (x) { K(g, x, o, 4, u - o + 2, 1, RAHMEN); });
    g.fillStyle = RAHMEN; g.fillRect(l, u - 2, s.b, 4);
    K(g, s.x - 15, o - 17, 30, 10, 2, "#8d9aa0"); for (var i = 0; i < 4; i++) K(g, s.x - 11 + i * 6, o - 15, 3, 6, 1, "#5d6b71");
    K(g, l - 3, o - 8, s.b + 6, 23, 4, RAHMEN);
    zigarette(g, l + 14, o + 3, 16); M.schrift(g, "RAUCHER", s.x + 13, o + 4, 13, "#ffffff");
  }

  // ---------- Hochkant: die Lounge ----------
  // Holzboden, Glaswand mit Holzsockel, Lichterkette und Schild. Links ist der Eingang vom Flur.
  function lounge(g, s) {
    var l = s.x - s.b / 2, re = l + s.b, o = s.y - 152, u = s.y - 50, i, x;
    K(g, l, u, s.b, s.y - u + 4, 4, "#7d5236");
    for (i = 0; i < 4; i++) { K(g, l + 3, u + 1 + i * 13, s.b - 6, 12, 1, i % 2 ? "#a8764f" : "#b38159"); for (x = l + 40 + (i * 67) % 120; x < re - 10; x += 134) { g.fillStyle = "rgba(80,48,28,.45)"; g.fillRect(x, u + 1 + i * 13, 1.4, 12); } }
    g.fillStyle = "#bfe0e6"; g.fillRect(l, o, s.b, u - o);   // Glas mit Blick auf eine Hecke
    g.save(); g.beginPath(); g.rect(l, o, s.b, u - o); g.clip();
    for (i = 0; i < 30; i++) M.oval(g, l + 10 + i * 20.2, u - 24 - (i * 7) % 9, 15, 15 + (i * 5) % 8, ["#5f9f63", "#4b8a55", "#74b074"][i % 3]);
    g.restore();
    g.fillStyle = "rgba(226,244,248,.34)"; g.fillRect(l, o, s.b, u - o);
    for (i = 0; i < 6; i++) { x = l + i * s.b / 6; M.vieleck(g, [[x + 40, o], [x + 62, o], [x + 32, u], [x + 10, u]], "rgba(255,255,255,.24)"); }
    K(g, l, u - 22, s.b, 24, 2, "#8a5c3c"); g.fillStyle = "#a87450"; g.fillRect(l, u - 22, s.b, 4);
    for (i = 0; i <= 6; i++) K(g, l + i * (s.b - 5) / 6, o, 5, u - o + 2, 1, RAHMEN);
    K(g, l - 3, o - 4, s.b + 6, 11, 3, RAHMEN);
    g.beginPath(); g.moveTo(l + 4, o + 8); for (i = 0; i < 6; i++) g.quadraticCurveTo(l + (i + 0.5) * s.b / 6, o + 30, l + (i + 1) * s.b / 6, o + 8); g.lineWidth = 1.6; g.strokeStyle = "#2b3940"; g.stroke();
    for (i = 0; i < 6; i++) [0.2, 0.5, 0.8].forEach(function (t) { var lx = l + (i + t) * s.b / 6, ly = o + 8 + 44 * t * (1 - t) + 4; M.oval(g, lx, ly, 9, 9, "rgba(255,214,110,.3)"); M.oval(g, lx, ly, 3.6, 4.4, "#ffe08a"); });
    // Schild
    K(g, 306, o + 26, 208, 34, 6, "#22333b"); M.form(g, 308.5, o + 28.5, 203, 29, 4); g.lineWidth = 1.6; g.strokeStyle = "#ffd75e"; g.stroke();
    zigarette(g, 330, o + 43, 24); M.schrift(g, "RAUCHERLOUNGE", 427, o + 44, 17, "#ffffff");
  }

  function stehtisch(g, x, y) {
    M.schatten(g, x, y + 1, 18, 5);
    M.oval(g, x, y, 13, 4, "#33464f"); K(g, x - 2.5, y - 46, 5, 46, 1, "#5d6b71");
    M.oval(g, x, y - 45, 24, 7.5, "#6e452b"); M.oval(g, x, y - 47.5, 24, 7.5, "#c08a5c");
    M.oval(g, x, y - 49, 9, 3.4, "#5d6b71"); M.oval(g, x, y - 50, 7, 2.2, "#d9d2c4"); K(g, x - 1, y - 53, 8, 2.4, 1, "#ffffff"); K(g, x + 6, y - 53, 2, 2.4, 1, "#f0634f");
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
    if (r.quer) {
      teil(s.y - 54, "hinten", s.x, s.b / 2 + 6, -200, function (g) { hinten(g, s); });
      teil(s.y - 30, "asche", s.x, 14, -72, function (g) { aschenbecher(g, s.x, s.y - 30); });
      return;
    }
    teil(s.y - 52, "lounge", s.x, s.b / 2 + 6, -160, function (g) { lounge(g, s); });
    teil(s.y - 14, "tisch", TISCH, 28, -76, function (g) { stehtisch(g, TISCH, s.y - 14); });
    teil(s.y - 16, "sofa", 410, 88, -68, function (g) { sofa(g, 410, s.y - 16); });
    teil(s.y - 14, "asche", 520, 14, -56, function (g) { aschenbecher(g, 520, s.y - 14); });
  }

  BI.raucher = { raucht: raucht, stelle: stelle, zugang: zugang, ziele: ziele, dazu: dazu };
})();
