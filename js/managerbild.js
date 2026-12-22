// Malt die Manager an ihrem eigenen Stehpult. Der Platz zählt nicht zu den Schreibtischen der Abteilung.
(function () {
  var M = BI.malen;

  // Füße des Managers. Quer steht das Pult vor der Abteilung, hochkant zwischen den beiden letzten Tischen.
  function ort(raum, abteilung) {
    var z = raum.zonen[abteilung.id], p = z.plaetze.filter(Boolean), n = p.length;
    return raum.quer || n < 2 ? { x: z.x + z.b / 2, y: z.y + z.h + 62 } : { x: (p[n - 2].x + p[n - 1].x) / 2, y: z.y + 52 };
  }

  function stern(g, x, y, r, farbe) {
    var p = [];
    for (var i = 0; i < 10; i++) { var w = i * Math.PI / 5, l = i % 2 ? r * 0.45 : r; p.push([x + Math.sin(w) * l, y - Math.cos(w) * l]); }
    M.vieleck(g, p, farbe);
  }

  function pult(g, x, y, abt, star) {
    var farbe = star ? "#e0a02a" : abt.farbe;
    M.schatten(g, x, y + 1, 42, 7);
    M.kasten(g, x - 30, y - 32, 60, 33, 3, M.dunkler(farbe, 0.35));
    M.kasten(g, x - 27, y - 29, 54, 27, 2, farbe);
    M.kasten(g, x - 37, y - 38, 74, 8, 3, "#e3bd85"); M.kasten(g, x - 37, y - 32, 74, 3, 1, "#b98d55");
    M.schrift(g, "MANAGER", x, y - 15, 9.5, "#ffffff");
    M.vieleck(g, [[x + 14, y - 45], [x + 31, y - 45], [x + 33, y - 37], [x + 12, y - 37]], "#ffffff");   // Klemmbrett
  }

  function frei(g, x, y, abt, zu, star, hell) {
    var dunkel = zu ? "#6b6258" : M.dunkler(abt.farbe, 0.3), my = y - 30;
    g.save();
    M.form(g, x - 40, y - 48, 80, 50, 8); g.fillStyle = star ? "rgba(255,215,94,.85)" : hell ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.45)"; g.fill();
    g.setLineDash([9, 7]); g.lineWidth = 2.4; g.strokeStyle = dunkel; g.stroke();
    g.restore();
    M.schrift(g, "Manager", x, y - 11, 16, M.dunkler(dunkel, 0.35));
    if (star) stern(g, x, my - 3, 12, "#8a5a00");
    else if (zu) {   // Schloss: noch zu wenige Leute
      g.beginPath(); g.arc(x, my - 5, 4.5, Math.PI, 0); g.lineWidth = 2.6; g.strokeStyle = dunkel; g.stroke();
      M.kasten(g, x - 7.5, my - 5, 15, 11, 2, dunkel);
    } else { M.linie(g, [[x - 7, my - 2], [x + 7, my - 2]], 3.4, dunkel); M.linie(g, [[x, my - 9], [x, my + 5]], 3.4, dunkel); }
  }

  // dazu(y, malen) reiht alles nach der Tiefe ein (siehe zeichnen.js).
  // Der Manager leitet seine Abteilung auf allen Etagen, sein Pult steht auf Etage 1.
  function einreihen(g, raum, dazu, figuren, maus) {
    if (raum.etage) return;
    BI.config.abteilungen.forEach(function (a) {
      var o = ort(raum, a), m = BI.manager.von(a.id), hell = maus.art === "manager" && maus.abt === a;
      if (!m) { dazu(o.y + 12, function () { frei(g, o.x, o.y + 12, a, BI.manager.fehlen(figuren, a.id) > 0, BI.managerfenster.star(a), hell); }); return; }
      var l = m.leben;
      dazu(o.y, function () {
        BI.person.malen(g, m, o.x, o.y, { pose: "steht", ansicht: "vorn", blick: 1, takt: l.takt, stimmung: "gut", traegt: "", spricht: !!l.spruch, schaut: 0,
          geste: l.geste, gesteAnteil: l.geste ? l.gesteZeit / BI.config.gesten[l.geste] : 0 });
      });
      dazu(o.y + 12, function () { pult(g, o.x, o.y + 12, a, m.star); if (BI.managerfenster.star(a)) { M.oval(g, o.x + 38, o.y - 26, 12, 12, "#1d3a45"); stern(g, o.x + 38, o.y - 26, 10, "#ffd75e"); } });
    });
  }

  function sprueche(raum, blase) {
    if (raum.etage) return;
    BI.config.abteilungen.forEach(function (a) {
      var m = BI.manager.von(a.id), o = ort(raum, a);
      if (m && m.leben.spruch) blase(m.leben.spruch, o.x, o.y - 104);
    });
  }

  function treffer(raum, x, y, luft) {
    if (raum.etage) return null;
    var a = BI.config.abteilungen.filter(function (k) {
      var o = ort(raum, k);
      return Math.abs(x - o.x) < 40 + luft && y < o.y + 16 + luft && y > o.y - (BI.manager.von(k.id) ? 100 : 38);
    })[0];
    return a ? { art: "manager", abt: a } : null;
  }

  BI.managerbild = { dazu: einreihen, sprueche: sprueche, treffer: treffer };
})();
