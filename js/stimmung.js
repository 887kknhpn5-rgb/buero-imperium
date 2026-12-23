// Zufriedenheit: wohin sie sich bewegt, was stresst und wie schnell jemand arbeitet.
(function () {
  function c() { return BI.config.zufriedenheit; }

  // Der Stress der Rush Hour kostet Laune in rushhour.js und kommt zurück. Hier zählt nur der Stress durch zu viele Fälle.
  function stau(f) { return f.gestresst && !BI.rushhour.laeuft(); }

  // Der Wert, bei dem sich die Zufriedenheit auf Dauer einpendelt.
  function grundwert(f) { return c().grundwert + f.erhoehungen * BI.config.chef.erhoehung.grundwert - (stau(f) ? c().stressAbzug : 0); }

  // Gibt zurück, wer gerade neu in Stress geraten ist (sonst null).
  function schritt(figuren, dt) {
    var tage = dt / BI.config.zeit.sekundenProTag, neu = null;
    figuren.forEach(function (f) {
      var vorher = BI.figuren.stimmung(f);
      if (BI.rushhour.laeuft()) f.gestresst = true;   // alle, sofort
      else if (!f.gestresst && BI.arbeit.stau(f)) { f.gestresst = true; neu = f; }
      else if (f.gestresst && f.stapel.length <= c().stressEndeBei) f.gestresst = false;
      var rate = c().wandelProTag * (stau(f) ? c().stressTempo : 1), ziel = grundwert(f);
      if (ziel < f.zufriedenheit) rate *= Math.max(0.1, 1 - BI.upgrades.summe("laune") - BI.platz.summe(f, "laune")) * BI.bewerber.wert(f, "sinken") * BI.manager.wert(f, "sinken") * (1 - BI.durchgang.bonus("laune"));   // Upgrades bremsen nur das Sinken
      if (ziel < f.zufriedenheit && BI.paket.laeuft("laune")) rate = 0;
      f.zufriedenheit += (ziel - f.zufriedenheit) * (1 - Math.exp(-tage * rate));
      f.erholtZeit = f.erholtZeit + dt;
      f.wechselZeit = BI.figuren.stimmung(f) === vorher ? f.wechselZeit + dt : 0;
    });
    return neu;
  }

  // Nach einer Pause oder einem Gespräch unter Kollegen.
  function erholen(f, wodurch) {
    var wert = c().erholung[wodurch];
    if (!wert) return;
    aendern(f, wert * BI.bewerber.wert(f, "erholung") * BI.manager.wert(f, "erholung") * (f.gestresst ? c().stressErholung : 1));
    f.erholtZeit = 0; f.plusGross = false;   // für das kleine grüne Plus
  }

  // Mit "Gute Laune" aus dem Paket geht es nur nach oben.
  function aendern(f, wert) { if (wert < 0 && BI.paket.laeuft("laune")) return; f.zufriedenheit = Math.max(0, Math.min(100, f.zufriedenheit + wert)); }

  // 1 = volles Tempo, je nach Smiley weniger. Stärken, Lohnerhöhungen und Upgrades machen dauerhaft schneller.
  function tempo(f) { return c().tempo[BI.figuren.stimmung(f)] * BI.rushhour.tempo(f) * BI.bewerber.wert(f, "tempo") * BI.manager.wert(f, "tempo") * BI.paket.mal("tempo") * (1 + BI.durchgang.bonus("tempo")) * (1 + f.erhoehungen * BI.config.chef.erhoehung.leistung * BI.manager.wert(f, "leistung")) * (1 + BI.upgrades.summe("tempo") + BI.platz.summe(f, "tempo")); }

  // Kurze Erklärung für das Minimenü. Leer, wenn alles gut ist.
  function grund(f, lohnOffen) {
    if (lohnOffen) return "Lohn kommt zu spät";
    if (BI.rushhour.laeuft()) return "Stress, es ist Rush Hour";
    if (f.gestresst) return "Stress, zu viele Fälle";
    if (f.druck > 1 && BI.figuren.stimmung(f) !== "gut") return "Erholt sich noch von der Rush Hour";
    return BI.figuren.stimmung(f) === "gut" ? "" : BI.chef.voll(f) ? "Möchte mal reden" : "Wünscht sich mehr Lohn";
  }

  BI.stimmung = { schritt: schritt, erholen: erholen, aendern: aendern, tempo: tempo, grund: grund };
})();
