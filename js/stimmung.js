// Zufriedenheit: wohin sie sich bewegt, was stresst und wie schnell jemand arbeitet.
(function () {
  function c() { return BI.config.zufriedenheit; }

  // Der Wert, bei dem sich die Zufriedenheit auf Dauer einpendelt.
  function grundwert(f) { return c().grundwert + f.erhoehungen * BI.config.chef.erhoehung.grundwert - (f.gestresst ? c().stressAbzug : 0); }

  // Gibt zurück, wer gerade neu in Stress geraten ist (sonst null).
  function schritt(figuren, arbeit, dt) {
    var tage = dt / BI.config.zeit.sekundenProTag, neu = null;
    figuren.forEach(function (f) {
      var wartet = arbeit.wartet[f.daten.abteilung], vorher = BI.figuren.stimmung(f);
      if (!f.gestresst && BI.arbeit.stau(arbeit, f.daten.abteilung)) { f.gestresst = true; neu = f; }
      else if (f.gestresst && wartet <= c().stressEndeBei + BI.arbeit.spielraum(arbeit, f.daten.abteilung)) f.gestresst = false;
      var rate = c().wandelProTag * (f.gestresst ? c().stressTempo : 1), ziel = grundwert(f);
      if (ziel < f.zufriedenheit) rate *= Math.max(0.1, 1 - BI.upgrades.summe("laune") - BI.platz.summe(f, "laune")) * BI.bewerber.wert(f, "sinken");   // Upgrades bremsen nur das Sinken
      f.zufriedenheit += (ziel - f.zufriedenheit) * (1 - Math.exp(-tage * rate));
      f.erholtZeit = (f.erholtZeit === undefined ? 9 : f.erholtZeit) + dt;
      f.wechselZeit = BI.figuren.stimmung(f) === vorher ? (f.wechselZeit || 0) + dt : 0;
    });
    return neu;
  }

  // Nach einer Pause oder einem Gespräch unter Kollegen.
  function erholen(f, wodurch) {
    var wert = c().erholung[wodurch];
    if (!wert) return;
    aendern(f, wert * BI.bewerber.wert(f, "erholung") * (f.gestresst ? c().stressErholung : 1));
    f.erholtZeit = 0; f.plusGross = false;   // für das kleine grüne Plus
  }

  function aendern(f, wert) { f.zufriedenheit = Math.max(0, Math.min(100, f.zufriedenheit + wert)); }

  // 1 = volles Tempo, je nach Smiley weniger. Stärken, Lohnerhöhungen und Upgrades machen dauerhaft schneller.
  function tempo(f) { return c().tempo[BI.figuren.stimmung(f)] * BI.bewerber.wert(f, "tempo") * (1 + f.erhoehungen * BI.config.chef.erhoehung.leistung) * (1 + BI.upgrades.summe("tempo") + BI.platz.summe(f, "tempo")); }

  // Kurze Erklärung für das Minimenü. Leer, wenn alles gut ist.
  function grund(f, lohnOffen) {
    if (lohnOffen) return "Lohn kommt zu spät";
    if (f.gestresst) return "Stress, zu viele Fälle";
    return BI.figuren.stimmung(f) === "gut" ? "" : BI.chef.voll(f) ? "Möchte mal reden" : "Wünscht sich mehr Lohn";
  }

  BI.stimmung = { schritt: schritt, erholen: erholen, aendern: aendern, tempo: tempo, grund: grund };
})();
