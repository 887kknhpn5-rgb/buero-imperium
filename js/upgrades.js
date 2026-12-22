// Der Laden: was schon gekauft ist, was die nächste Stufe kostet und was sie bringt. Alle Zahlen stehen in config.js.
(function () {
  var stand = {};   // { kaffee: 0, snack: 0, ... } 0 = noch nicht gekauft
  BI.config.upgrades.forEach(function (u) { stand[u.id] = 0; });

  function finden(id) { return BI.config.upgrades.filter(function (u) { return u.id === id; })[0]; }
  function stufe(id) { return stand[id]; }
  function naechste(id) {   // null = voll ausgebaut
    var n = finden(id).stufen[stand[id]];
    return n ? { name: n.name, wert: n.wert, preis: BI.gebaeude.preis(n.preis) } : null;
  }

  // Die Wirkung einer Stufe gilt statt der vorigen. Verschiedene Upgrades zählen zusammen.
  function summe(art) {
    return BI.config.upgrades.reduce(function (s, u) { return u.wirkung === art && stand[u.id] ? s + u.stufen[stand[u.id] - 1].wert : s; }, 0);
  }

  // Solange noch Löhne offen sind, wird nichts gekauft.
  function kannKaufen(id, arbeit, lohnOffen) { var n = naechste(id); return !!n && !lohnOffen && arbeit.geld >= n.preis; }

  function kaufen(id, arbeit, lohnOffen) {
    if (!kannKaufen(id, arbeit, lohnOffen)) return false;
    arbeit.geld -= naechste(id).preis;
    stand[id]++;
    return true;
  }

  // Für den Spielstand
  function kopie() { var k = {}; Object.keys(stand).forEach(function (id) { k[id] = stand[id]; }); return k; }
  function setzen(neu) {
    BI.config.upgrades.forEach(function (u) { var s = Math.floor(neu[u.id]); if (s > 0) stand[u.id] = Math.min(s, u.stufen.length); });
  }

  BI.upgrades = { stand: kopie, setzen: setzen, finden: finden, stufe: stufe, naechste: naechste, summe: summe, kannKaufen: kannKaufen, kaufen: kaufen };
})();
