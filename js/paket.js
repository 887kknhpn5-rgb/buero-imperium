// Das Paket mit dem Glücksrad: wann es kommt, was man gewinnt und wie lange ein Bonus noch läuft.
// Hier wird nur gerechnet. Fenster, Rad und Anzeige stehen in paketfenster.js, alle Zahlen in config.js unter "paket".
(function () {
  function c() { return BI.config.paket; }
  var stand = leer();   // da: ein ungeöffnetes Paket wartet. gewinn: schon gedreht, aber noch nicht gutgeschrieben. rest: Spielsekunden je Bonus
  // warten: so viele Tage dauert es mindestens noch bis zum nächsten Paket. Zählt ab dem Öffnen, sonst käme nach einem spät geöffneten gleich das nächste.
  function leer() { return { da: false, gewinn: null, rest: {}, warten: c().ersterTag }; }

  function finden(id) { return c().gewinne.filter(function (g) { return g.id === id; })[0] || null; }
  function gesamt() { return c().gewinne.reduce(function (s, g) { return s + g.chance; }, 0); }

  // Nach jedem vergangenen Tag. Gibt true zurück, wenn gerade ein Paket gekommen ist. Mehr als eins wartet nie,
  // und solange noch ein Bonus läuft, kommt keins. So sammeln sich keine Boni an.
  function tag() {
    if (stand.warten > 0) stand.warten--;
    if (stand.warten || stand.da || stand.gewinn || Object.keys(stand.rest).length) return false;
    return stand.da = true;
  }

  function schritt(dt) {
    Object.keys(stand.rest).forEach(function (id) { if ((stand.rest[id] -= dt) <= 0) delete stand.rest[id]; });
  }
  function laeuft(id) { return stand.rest[id] > 0; }
  function mal(id) { return laeuft(id) ? c().boni[id].mal : 1; }   // Faktor für Geld oder Tempo, 1 = kein Bonus

  // Am Rad drehen. Was herauskommt, steht sofort fest und wird gespeichert. Neu laden ändert nichts mehr daran.
  function drehen() {
    if (!stand.da) return null;
    var z = Math.random() * gesamt(), liste = c().gewinne, i = 0;
    while (i < liste.length - 1 && z >= liste[i].chance) z -= liste[i++].chance;
    stand.da = false; stand.gewinn = liste[i].id; stand.warten = c().alleTage;
    return liste[i];
  }

  // So viel wie einige durchschnittliche Aufträge, je nach Gebäude und Teamgröße.
  function kofferwert(g, figuren) {
    var a = BI.gebaeude.auftrag(), geld = BI.config.geld, schnitt = a.von + (a.bis - a.von) / (geld.kleineHaeufiger + 1);
    return Math.round(schnitt * figuren.length * g.auftraegeProKopf / geld.runden) * geld.runden;
  }

  // Schreibt den Gewinn gut. Gibt { gewinn, betrag } zurück oder null, wenn keiner wartet.
  function einloesen(arbeit, figuren) {
    var g = finden(stand.gewinn), betrag = 0;
    stand.gewinn = null;
    if (!g) return null;
    if (g.bonus) stand.rest[g.bonus] = Math.min(c().hoechstens, (stand.rest[g.bonus] || 0) + g.sekunden);   // läuft er schon, wird er länger
    if (g.laune) figuren.forEach(function (f) { BI.stimmung.aendern(f, g.laune); f.erholtZeit = 0; f.plusGross = true; });
    if (g.auftraegeProKopf) { betrag = kofferwert(g, figuren); arbeit.geld += betrag; }
    return { gewinn: g, betrag: betrag };
  }

  // Für den Spielstand. Alte Stände kennen noch kein Paket oder keine Wartezeit.
  function setzen(neu) {
    stand = leer();
    if (!neu || typeof neu !== "object") return;
    stand.da = neu.da === true;
    stand.warten = typeof neu.warten === "number" && neu.warten >= 0 ? Math.min(c().alleTage, Math.ceil(neu.warten)) : c().alleTage;
    if (!stand.da && typeof neu.gewinn === "string" && finden(neu.gewinn)) stand.gewinn = neu.gewinn;
    Object.keys(c().boni).forEach(function (id) {
      var r = neu.rest && neu.rest[id];
      if (typeof r === "number" && isFinite(r) && r > 0) stand.rest[id] = Math.min(c().hoechstens, r);
    });
  }

  BI.paket = {
    da: function () { return stand.da; }, offen: function () { return !!stand.gewinn; }, bringen: function () { stand.da = true; },
    tag: tag, schritt: schritt, laeuft: laeuft, mal: mal, rest: function (id) { return stand.rest[id] || 0; }, gesamt: gesamt,
    drehen: drehen, einloesen: einloesen, stand: function () { return stand; }, setzen: setzen
  };
})();
