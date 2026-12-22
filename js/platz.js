// Die Ausstattung jedes einzelnen Arbeitsplatzes: PC, Lampe, Stuhl und Tisch. Alle Zahlen stehen in config.js.
(function () {
  var stand = {};   // { "marketing-0": { pc: 1, ... } } 0 = Grundausstattung. Gehört zum Platz, nicht zur Person.
  function teile() { return BI.config.ausstattung; }
  function finden(id) { return teile().filter(function (t) { return t.id === id; })[0]; }
  function platz(d) {
    var k = d.abteilung + "-" + d.platz;
    if (!stand[k]) { stand[k] = {}; teile().forEach(function (t) { stand[k][t.id] = 0; }); }
    return stand[k];
  }

  function stufe(f, id) { return platz(f.daten)[id]; }
  function naechste(f, id) {   // null = voll ausgebaut
    var n = BI.manager.angebot(f, finden(id)).stufen[stufe(f, id)];
    return n ? { name: n.name, wert: n.wert, preis: BI.gebaeude.preis(n.preis) } : null;
  }
  function summe(f, art) {
    return teile().reduce(function (s, t) { var n = stufe(f, t.id); return t.wirkung === art && n ? s + t.stufen[n - 1].wert : s; }, 0);
  }
  function erreicht(f) { return teile().reduce(function (s, t) { return s + stufe(f, t.id); }, 0); }
  function alle() { return teile().reduce(function (s, t) { return s + t.stufen.length; }, 0); }
  function voll(f) { return erreicht(f) === alle(); }
  function irgendwo(id) { return Object.keys(stand).some(function (k) { return stand[k][id] > 0; }); }

  function kannKaufen(f, id, arbeit, lohnOffen) { var n = naechste(f, id); return !!n && !lohnOffen && arbeit.geld >= n.preis; }
  function kaufen(f, id, arbeit, lohnOffen) {
    if (!kannKaufen(f, id, arbeit, lohnOffen)) return false;
    arbeit.geld -= naechste(f, id).preis;
    platz(f.daten)[id]++;
    return true;
  }

  // Alles, was am weitesten zurückliegt, zusammen eine Stufe höher. null = voll ausgebaut.
  function paket(f) {
    if (voll(f)) return null;
    var tief = Math.min.apply(null, teile().map(function (t) { return naechste(f, t.id) ? stufe(f, t.id) : Infinity; }));
    var was = teile().filter(function (t) { return naechste(f, t.id) && stufe(f, t.id) === tief; });
    return { stufe: tief + 1, teile: was, preis: was.reduce(function (s, t) { return s + naechste(f, t.id).preis; }, 0) };
  }
  function paketKaufen(f, arbeit, lohnOffen) {
    var p = paket(f);
    if (!p || lohnOffen || arbeit.geld < p.preis) return false;
    p.teile.forEach(function (t) { kaufen(f, t.id, arbeit, lohnOffen); });
    return true;
  }

  // Die Stufe, die jedes Teil an diesem Platz mindestens hat.
  function ueberall(f) { return Math.min.apply(null, teile().map(function (t) { return stufe(f, t.id); })); }

  // Eine ganze Etage: alle Plätze, die am weitesten zurückliegen, zusammen eine Stufe höher. null = alles voll ausgebaut.
  function etagenPaket(leute) {
    var alle = leute.map(function (f) { return { figur: f, paket: paket(f) }; }).filter(function (p) { return p.paket; });
    if (!alle.length) return null;
    var tief = Math.min.apply(null, alle.map(function (p) { return p.paket.stufe; })), was = alle.filter(function (p) { return p.paket.stufe === tief; });
    return { stufe: tief, plaetze: was.map(function (p) { return p.figur; }), preis: was.reduce(function (s, p) { return s + p.paket.preis; }, 0) };
  }
  function etagenPaketKaufen(leute, arbeit, lohnOffen) {
    var p = etagenPaket(leute);
    if (!p || lohnOffen || arbeit.geld < p.preis) return false;
    p.plaetze.forEach(function (f) { paketKaufen(f, arbeit, lohnOffen); });
    return true;
  }

  // Was ein erledigter Fall von diesem Platz extra bringt (0 = nichts).
  function bonus(f, wert) {
    var b = BI.config.platzBonus[f.daten.abteilung];
    return b && voll(f) && Math.random() < b.chance ? Math.round(wert * b.mehr) : 0;
  }

  // Für den Spielstand
  function setzen(neu) {
    BI.config.abteilungen.forEach(function (a) {
      for (var n = 0; n < BI.gebaeude.proAbteilung(); n++) {
        var alt = neu && neu[a.id + "-" + n], p = platz({ abteilung: a.id, platz: n });
        teile().forEach(function (t) { var s = alt ? Math.floor(alt[t.id]) : 0; p[t.id] = s > 0 ? Math.min(s, t.stufen.length) : 0; });
      }
    });
  }

  BI.platz = { stand: function () { return stand; }, setzen: setzen, stufe: stufe, summe: summe, erreicht: erreicht, alle: alle, voll: voll, irgendwo: irgendwo,
    kannKaufen: kannKaufen, kaufen: kaufen, paket: paket, paketKaufen: paketKaufen, ueberall: ueberall, etagenPaket: etagenPaket, etagenPaketKaufen: etagenPaketKaufen, bonus: bonus };
})();
