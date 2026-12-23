// New Game+: Nach dem Finale kann man noch einmal im kleinen Büro anfangen. Alle Beträge verdoppeln sich, dafür gibt es einen dauerhaften Bonus.
// Steht direkt hinter speichern.js, denn die Beträge aus config.js müssen verdoppelt sein, bevor sie jemand benutzt.
(function () {
  var c = BI.config.durchgang, SUMMEN = ["sekunden", "verdient", "loehne", "auftraege"];
  var stand = pruefen(BI.speichern.durchgangLesen());   // nr: 0 = erster Durchgang, boni: { tempo: 1, ... }, gesamt = alles aus den Durchgängen davor

  function gut(w) { return typeof w === "number" && isFinite(w) && w >= 0; }
  function pruefen(d) {
    var s = { nr: 0, boni: {}, gesamt: { sekunden: 0, verdient: 0, loehne: 0, auftraege: 0, groesster: 0, luecke: false } };
    if (!d || typeof d !== "object" || !gut(d.nr)) return s;
    s.nr = Math.min(c.hoechstens, Math.floor(d.nr));
    var frei = s.nr;   // pro Durchgang höchstens ein Bonus
    c.boni.forEach(function (b) { var n = d.boni && d.boni[b.id]; n = gut(n) ? Math.min(frei, Math.floor(n)) : 0; if (n) s.boni[b.id] = n; frei -= n; });
    SUMMEN.concat("groesster").forEach(function (n) { if (d.gesamt && gut(d.gesamt[n])) s.gesamt[n] = d.gesamt[n]; });
    s.gesamt.luecke = !!(d.gesamt && d.gesamt.luecke);
    return s;
  }

  function faktor(nr) { return Math.pow(c.mal, nr === undefined ? stand.nr : nr); }
  (function (f) {
    if (f === 1) return;
    function mal(o, namen) { namen.forEach(function (n) { if (o[n]) o[n] *= f; }); }
    mal(BI.config.geld, ["start", "runden"]);
    mal(BI.config.einstellen, ["tischPreis", "tischMehr"]);
    BI.config.mitarbeiter.forEach(function (m) { mal(m, ["lohn"]); });
    BI.config.gebaeude.forEach(function (g) { mal(g, ["preis"]); if (g.etagenPreis) mal(g.etagenPreis, ["erste", "mehr"]); if (g.auftrag) mal(g.auftrag, ["von", "bis"]); });
    BI.config.upgrades.concat(BI.config.ausstattung).forEach(function (u) { u.stufen.forEach(function (s) { mal(s, ["preis"]); }); });
  })(faktor());

  // Jeder weitere gleiche Bonus bringt etwas weniger und kommt nie über die Grenze.
  function wert(b, wieOft) { return b.grenze * (1 - Math.pow(1 - b.erster / b.grenze, wieOft)); }
  function oft(id) { return stand.boni[id] || 0; }
  function bonus(id) { return wert(c.boni.filter(function (b) { return b.id === id; })[0], oft(id)); }
  function prozent(w) { return Math.round(w * 100) + "\u00a0%"; }
  // Für die Anzeige: was ein Bonus jetzt und nach der nächsten Wahl bringt
  function liste() { return c.boni.map(function (b) { return { id: b.id, name: b.name, jetzt: oft(b.id) ? b.text.replace("#", prozent(wert(b, oft(b.id)))) : "", dann: b.text.replace("#", prozent(wert(b, oft(b.id) + 1))) }; }); }

  // Alle Durchgänge zusammen, mit dem laufenden
  function gesamt(erledigt) {
    var st = BI.statistik.stand(), g = stand.gesamt;
    return { sekunden: g.sekunden + st.sekunden, verdient: g.verdient + st.verdient, loehne: g.loehne + st.loehne, auftraege: g.auftraege + erledigt,
      groesster: Math.max(g.groesster, st.groesster), luecke: g.luecke || st.ab !== null };
  }

  function kann() { return !BI.gebaeude.naechstes() && stand.nr < c.hoechstens; }   // erst im letzten Gebäude
  // Danach muss die Seite neu geladen werden.
  function weiter(id, erledigt) {
    if (!kann()) return false;
    var boni = {};
    Object.keys(stand.boni).forEach(function (b) { boni[b] = stand.boni[b]; });
    boni[id] = oft(id) + 1;
    return BI.speichern.neuerDurchgang({ nr: stand.nr + 1, boni: boni, gesamt: gesamt(erledigt) });
  }

  BI.durchgang = { nr: function () { return stand.nr + 1; }, faktor: faktor, bonus: bonus, liste: liste, gesamt: gesamt, kann: kann, weiter: weiter, stand: function () { return stand; } };
})();
