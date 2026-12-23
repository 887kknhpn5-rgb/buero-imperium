// Die Spielzeit: zählt Tage und Wochen, kann pausieren und doppelt so schnell laufen.
(function () {
  function erstellen() {
    return { tage: 0, anteil: 0, pause: false, schnell: false };   // tage = schon vergangene Tage, anteil = wie weit der heutige ist
  }

  // Wie viel Spielzeit in dieser echten Zeit vergeht.
  function spielzeit(z, dt) { return z.pause ? 0 : dt * (z.schnell ? BI.config.zeit.schnellFaktor : 1); }

  // Gibt zurück, wie viele Tage gerade zu Ende gegangen sind (meistens 0).
  function schritt(z, dt) {
    z.anteil += dt / BI.config.zeit.sekundenProTag;
    var neu = Math.floor(z.anteil);
    z.anteil -= neu; z.tage += neu;
    return neu;
  }

  function woche(z) { return Math.floor(z.tage / BI.config.zeit.tageProWoche) + 1; }
  function tag(z) { return z.tage % BI.config.zeit.tageProWoche + 1; }

  // Wie lange es noch dauert, bis der nächste Tag oder die nächste Woche beginnt, als Text. tage = 1 oder tageProWoche.
  function dauerBis(z, tage) {
    var n = Math.max(1, Math.ceil((tage - z.tage % tage - z.anteil) * BI.config.zeit.sekundenProTag / (z.schnell ? BI.config.zeit.schnellFaktor : 1)));
    return n === 1 ? "1 Sekunde" : n + " Sekunden";
  }

  BI.zeit = { erstellen: erstellen, spielzeit: spielzeit, schritt: schritt, woche: woche, tag: tag, dauerBis: dauerBis };
})();
