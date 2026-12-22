// Die Rohrpost: Fälle für eine andere Etage reisen in einer Kapsel durch das Glasrohr an der Rückwand.
// Das Rohr läuft auf jeder Etage an derselben Stelle, deshalb klappt es mit beliebig vielen Etagen. Zeiten stehen in config.js.
(function () {
  var M = BI.malen, BREIT = 11;   // halbe Breite des Rohrs
  function c() { return BI.config.arbeit.rohrpost; }
  function etage(platz) { return Math.floor(platz.platz / BI.config.plaetzeProAbteilung); }
  function etagen(von, nach) { return Math.abs(etage(von) - etage(nach)); }   // 0 = beide sitzen auf derselben Etage

  // So lange ist ein Fall zwischen zwei Plätzen unterwegs.
  function imRohr(n) { return c().start + n * c().proEtage; }
  function dauer(von, nach) {
    var n = etagen(von, nach);
    return n ? 2 * c().weg + imRohr(n) : BI.config.arbeit.flugDauer;
  }

  // ---------- Fest an der Wand: Rohr und Station ----------
  function fest(g, r) {
    var x = r.rohr.x, y = r.rohr.y, hoch = r.etage < BI.gebaeude.jetzt().etagen - 1, runter = r.etage > 0;
    if (!hoch && !runter) return;   // nur eine Etage
    if (hoch) rohr(g, x, 0, y);
    if (runter) rohr(g, x, y, r.wand);
    M.kasten(g, x - 19, y - 22, 40, 48, 6, "rgba(30,20,10,.22)");
    M.kasten(g, x - 20, y - 24, 40, 48, 6, "#c9973a"); M.kasten(g, x - 17, y - 21, 34, 42, 4, "#f0c35a");
    M.kasten(g, x - 12, y - 16, 24, 26, 4, "#2b3a42"); M.kasten(g, x - 10, y - 14, 20, 22, 3, "#43606d");
    M.schrift(g, "POST", x, y + 16, 9.5, "#4a3208");
  }
  function rohr(g, x, oben, unten) {
    M.kasten(g, x - BREIT, oben, BREIT * 2, unten - oben, 0, "rgba(214,238,246,.72)");
    M.kasten(g, x - BREIT, oben, 2.5, unten - oben, 0, "#6d8a96"); M.kasten(g, x + BREIT - 2.5, oben, 2.5, unten - oben, 0, "#6d8a96");
    M.kasten(g, x - 6, oben, 3, unten - oben, 0, "rgba(255,255,255,.85)");
    [oben + 14, unten - 8].forEach(function (y) { M.kasten(g, x - BREIT - 3, y - 3, BREIT * 2 + 6, 6, 2, "#c9973a"); });
  }

  // ---------- Unterwegs: Tisch, Rohr, Tisch ----------
  // von und nach fehlen, wenn der Tisch auf einer anderen Etage steht. bogen() malt den fliegenden Fall (siehe zeichnen.js).
  function flug(g, r, w, gr, von, nach, bogen) {
    var weg = c().weg, rohrzeit = w.dauer - 2 * weg, t = w.zeit - weg, station = { x: r.rohr.x, y: r.rohr.y - 3 };
    if (t < 0) { if (von) bogen(von, station, w.zeit / weg, gr, w); return; }
    if (t > rohrzeit) { if (nach) bogen(station, nach, (t - rohrzeit) / weg, gr, w); return; }
    var s = t / rohrzeit, a = etage(w.von), b = etage(w.ziel.daten);
    s = s * s * (3 - 2 * s);
    var hoehe = a + (b - a) * s - r.etage;   // 0 = an der Station, 0,5 = an der Decke, -0,5 = am Boden
    if (Math.abs(hoehe) >= 0.5) return;   // gerade auf einer anderen Etage
    g.save(); g.beginPath(); g.rect(station.x - 20, 0, 40, r.wand); g.clip();   // verschwindet in Decke und Boden
    kapsel(g, station.x, hoehe > 0 ? r.rohr.y * (1 - 2 * hoehe) : r.rohr.y - 2 * hoehe * (r.wand - r.rohr.y), BI.arbeit.gross(w.wert));
    g.restore();
  }
  function kapsel(g, x, y, gross) {
    M.kasten(g, x - 8, y - 14, 16, 28, 7, gross ? "#e0a02a" : "#d9583b");
    M.kasten(g, x - 8, y - 6, 16, 12, 0, gross ? "#fff3b8" : "#ffffff");
    M.kasten(g, x - 8, y - 15, 16, 4, 2, "#2b3a42"); M.kasten(g, x - 8, y + 11, 16, 4, 2, "#2b3a42");
  }

  BI.rohrpost = { etagen: etagen, dauer: dauer, fest: fest, flug: flug };
})();
