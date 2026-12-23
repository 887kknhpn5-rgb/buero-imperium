// Rush Hour: Einmal pro Woche rufen einen Tag lang viel mehr Kunden an und zahlen besser. Dafür gerät das Team schneller in Stress.
// Du startest sie selbst. Tust du es nicht, kommt sie am letzten Tag der Woche von allein (in config.js abschaltbar).
(function () {
  var stand = leer(), anruf = 0, letzterTag = null;
  // woche = in welcher Woche die letzte war, rest = Sekunden, die sie noch läuft, dazu = so viele Kunden haben zusätzlich angerufen
  function leer() { return { woche: 0, rest: 0, dazu: 0 }; }
  function c() { return BI.config.rushhour; }
  function dauer() { return c().tage * BI.config.zeit.sekundenProTag; }

  function laeuft() { return stand.rest > 0; }
  function kann(zeit) { return !laeuft() && stand.woche < BI.zeit.woche(zeit); }
  function tageBis(zeit) { return BI.config.zeit.tageProWoche - BI.zeit.tag(zeit); }   // bis sie von allein kommt

  function starten(zeit) {
    if (!kann(zeit)) return false;
    stand = { woche: BI.zeit.woche(zeit), rest: dauer(), dazu: 0 };
    anruf = 0.8;   // der erste Anruf kommt gleich
    return true;
  }

  // Gibt zurück, was gerade passiert ist: null, "angesagt", "start" oder "ende".
  function schritt(s, dt) {
    var neuerTag = letzterTag !== null && s.zeit.tage !== letzterTag;
    letzterTag = s.zeit.tage;
    druck(s.figuren, dt);
    if (laeuft()) {
      anrufe(s, dt);
      stand.rest = Math.max(0, stand.rest - dt);
      return laeuft() ? null : "ende";
    }
    if (!neuerTag || !c().vonAllein || !kann(s.zeit)) return null;
    if (tageBis(s.zeit) === 1) return "angesagt";
    return tageBis(s.zeit) === 0 && starten(s.zeit) ? "start" : null;
  }

  // Die zusätzlichen Kunden rufen im Marketing an und gehen gleich weiter an Sales. Sie kommen am Anfang des Tages,
  // damit sich die Fälle wirklich stapeln. Wie viele, hängt davon ab, wie schnell dein Marketing ist.
  function anrufe(s, dt) {
    if (1 - stand.rest / dauer() > c().anrufeBis) return;
    var abt = BI.config.abteilungen[0], team = s.figuren.filter(function (f) { return f.daten.abteilung === abt.id && f.zustand !== "draussen"; });
    team.forEach(function (f) { anruf += dt * BI.stimmung.tempo(f) / abt.sekundenProFall * c().mehrAuftraege / c().anrufeBis; });
    for (; anruf >= 1; anruf--) {
      var f = team[Math.floor(Math.random() * team.length)];
      if (!BI.arbeit.anruf(s.arbeit, s.figuren, f)) continue;   // überall liegt schon zu viel: besetzt
      stand.dazu++;
      if (f.zustand === "arbeitet" && !f.geste && !f.gespraech) { f.geste = "klingeln"; f.gesteZeit = 0; }
    }
  }

  // Der Druck drückt ein wenig auf die Laune, bei Stress doppelt. Danach kommt genau das in den nächsten Tagen wieder zurück.
  function druck(figuren, dt) {
    var tage = dt / BI.config.zeit.sekundenProTag;
    figuren.forEach(function (f) {
      var vorher = f.zufriedenheit;
      if (laeuft()) BI.stimmung.aendern(f, -c().laune * (f.gestresst ? 2 : 1) * tage / c().tage * BI.bewerber.wert(f, "sinken") * BI.manager.wert(f, "sinken"));
      else if (f.druck) {
        var zurueck = f.druck < 0.05 ? f.druck : f.druck * (1 - Math.exp(-tage * 3 / c().erholtNach));
        BI.stimmung.aendern(f, zurueck);
        f.druck -= zurueck;
        return;
      } else return;
      f.druck += Math.max(0, vorher - f.zufriedenheit);
    });
  }

  function wert(w) { return laeuft() ? w * (1 + c().mehrGeld) : w; }
  // Sales und Finance geben Gas. Marketing nicht, sonst käme noch mehr dazu.
  function tempo(f) { return laeuft() && f.daten.abteilung !== BI.config.abteilungen[0].id ? 1 + c().gas : 1; }
  function stressAb() { return laeuft() ? c().stauAb : BI.config.arbeit.stauAb; }

  // In der Rush Hour bleibt der Stress, bis der Tisch leer ist.
  function stressBis() { return laeuft() ? 0 : BI.config.zufriedenheit.stressEndeBei; }

  // Alte Spielstände haben noch keine Rush Hour, dann war diese Woche eben noch keine.
  function setzen(neu, zeit) {
    function ganz(n, max) { return typeof n === "number" && n > 0 ? Math.min(max, n) : 0; }
    neu = neu || {};
    stand = { woche: Math.floor(ganz(neu.woche, BI.zeit.woche(zeit))), rest: ganz(neu.rest, dauer()), dazu: Math.floor(ganz(neu.dazu, 9999)) };
    anruf = 0; letzterTag = zeit.tage;
  }

  BI.rushhour = { laeuft: laeuft, kann: kann, tageBis: tageBis, starten: starten, schritt: schritt, wert: wert, tempo: tempo, stressAb: stressAb, stressBis: stressBis, setzen: setzen,
    stand: function () { return stand; }, anteil: function () { return 1 - stand.rest / dauer(); } };
})();
