// Rush Hour: Einmal pro Woche arbeiten alle einen Tag lang viel schneller und machen kaum Pausen. So kommen viel mehr Aufträge rein, aber jeder bringt etwas weniger.
// Dafür ist das ganze Team sofort gestresst (siehe stimmung.js). Du startest sie selbst.
// Tust du es nicht, kommt sie am letzten Tag der Woche von allein (in config.js abschaltbar).
(function () {
  var stand = { woche: 0, tag: null, rest: 0, neu: 0 }, letzterTag = null;
  // woche und tag = wann die letzte war (tag fehlt bei älteren Spielständen), rest = Sekunden, die sie noch läuft, neu = so viele Kunden hat Marketing dabei gewonnen
  function c() { return BI.config.rushhour; }
  function dauer() { return c().tage * BI.config.zeit.sekundenProTag; }

  function laeuft() { return stand.rest > 0; }
  // So viele Tage braucht das Team noch Ruhe, bevor die nächste starten kann.
  function ruhe(zeit) { return stand.tag === null ? 0 : Math.max(0, Math.ceil(stand.tag + c().tage + c().abstand - zeit.tage - zeit.anteil)); }
  function kann(zeit) { return !laeuft() && stand.woche < BI.zeit.woche(zeit) && !ruhe(zeit); }
  function tageBis(zeit) { return BI.config.zeit.tageProWoche - BI.zeit.tag(zeit); }   // bis sie von allein kommt

  function starten(s) {
    if (!kann(s.zeit)) return false;
    stand = { woche: BI.zeit.woche(s.zeit), tag: s.zeit.tage + s.zeit.anteil, rest: dauer(), neu: 0 };
    s.figuren.forEach(function (f) { BI.figuren.zurueck(f, s.figuren); });   // Pause vorbei, alle an den Platz
    return true;
  }

  // Gibt zurück, was gerade passiert ist: null, "angesagt", "start" oder "ende".
  function schritt(s, dt) {
    var neuerTag = letzterTag !== null && s.zeit.tage !== letzterTag;
    letzterTag = s.zeit.tage;
    druck(s.figuren, dt);
    if (laeuft()) {
      stand.rest = Math.max(0, stand.rest - dt);
      return laeuft() ? null : "ende";
    }
    if (!neuerTag || !c().vonAllein || !kann(s.zeit)) return null;
    if (tageBis(s.zeit) === 1) return "angesagt";
    return tageBis(s.zeit) === 0 && starten(s) ? "start" : null;
  }

  // Auf diesen Wert drückt der Stress die Laune. Jeder Platz hat seinen eigenen, der bleibt immer gleich.
  function tief(f) { return c().sinktAuf + c().streuung * ((f.daten.platz * 5 + f.daten.abteilung.length) % 9 - 4) / 4; }

  // Der Stress drückt auf die Laune: bei allen ein bisschen, bei sehr guter Laune deutlich. Wer schon angeschlagen ist, verliert weniger. Danach kommt das in den nächsten Tagen wieder zurück.
  function druck(figuren, dt) {
    var tage = dt / BI.config.zeit.sekundenProTag;
    figuren.forEach(function (f) {
      var vorher = f.zufriedenheit;
      if (laeuft()) {
        BI.stimmung.aendern(f, -(c().laune * Math.max(0, Math.min(1, (f.zufriedenheit - c().nieUnter) / 10)) + c().sinktTempo * Math.max(0, f.zufriedenheit - tief(f))) * tage / c().tage * BI.bewerber.wert(f, "sinken") * BI.manager.wert(f, "sinken"));
        f.druck += (vorher - f.zufriedenheit) * c().erholtMehr;
      } else if (f.druck) {
        var zurueck = Math.min(f.druck, c().erholtProTag * tage);
        BI.stimmung.aendern(f, zurueck);
        f.druck = Math.min(f.druck - zurueck, 100 - f.zufriedenheit);   // mehr fehlt nicht, sonst sammelt sich von Woche zu Woche immer mehr an
      }
    });
  }

  function wert(w) { return laeuft() ? w * c().wert : w; }
  function tempo(f) { return laeuft() ? c().tempo[f.daten.abteilung] : 1; }
  function auftrag() { if (laeuft()) stand.neu++; }

  // Alte Spielstände haben noch keine Rush Hour, dann war diese Woche eben noch keine.
  function setzen(neu, zeit) {
    function zahl(n, max) { return typeof n === "number" && n > 0 ? Math.min(max, n) : 0; }
    neu = neu || {};
    stand = { woche: Math.floor(zahl(neu.woche, BI.zeit.woche(zeit))), tag: typeof neu.tag === "number" && neu.tag >= 0 ? Math.min(zeit.tage + zeit.anteil, neu.tag) : null, rest: zahl(neu.rest, dauer()), neu: Math.floor(zahl(neu.neu, 9999)) };
    letzterTag = zeit.tage;
  }

  BI.rushhour = { laeuft: laeuft, kann: kann, ruhe: ruhe, tageBis: tageBis, starten: starten, schritt: schritt, wert: wert, tempo: tempo, auftrag: auftrag, setzen: setzen,
    stand: function () { return stand; }, anteil: function () { return 1 - stand.rest / dauer(); } };
})();
