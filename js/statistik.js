// Zählt für die Abschlussfeier mit: Spielzeit, verdientes Geld, bezahlte Löhne, größter Auftrag und wann du wo eingezogen bist.
// Alles andere (Aufträge, Leute, Upgrades) steht schon im Spielstand und wird hier nicht doppelt gezählt.
(function () {
  var ZAHLEN = ["sekunden", "verdient", "loehne", "groesster"];
  var stand = leer(null);
  // ab: null = von Anfang an gezählt, sonst der Spieltag, an dem das Zählen in einem älteren Spielstand begonnen hat
  function leer(ab) { return { ab: ab, sekunden: 0, verdient: 0, loehne: 0, groesster: 0, einzuege: {} }; }

  function spielzeit(s) { stand.sekunden += s; }           // echte Sekunden, nicht Spieltage
  function verdient(betrag) { stand.verdient += betrag; }
  function lohn(betrag) { stand.loehne += betrag; }
  function auftrag(wert) { if (wert > stand.groesster) stand.groesster = wert; }
  function einzug(id, tag) { stand.einzuege[id] = tag; }

  function tagOk(t) { return typeof t === "number" && isFinite(t) && t >= 0; }
  // Alte Stände haben noch keine Statistik. Dann wird ab heute gezählt und nichts dazugedichtet.
  function setzen(neu, heute) {
    if (!neu || typeof neu !== "object") { stand = leer(heute); return; }
    stand = leer(neu.ab === null ? null : tagOk(neu.ab) ? Math.floor(neu.ab) : heute);
    ZAHLEN.forEach(function (n) { if (tagOk(neu[n])) stand[n] = neu[n]; else if (stand.ab === null) stand.ab = heute; });   // kaputte Zahl: neu anfangen und es auch sagen
    BI.gebaeude.liste().forEach(function (g) { var t = neu.einzuege && neu.einzuege[g.id]; if (tagOk(t)) stand.einzuege[g.id] = Math.floor(t); });
  }

  BI.statistik = { spielzeit: spielzeit, verdient: verdient, lohn: lohn, auftrag: auftrag, einzug: einzug, stand: function () { return stand; }, setzen: setzen };
})();
