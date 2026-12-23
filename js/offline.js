// Offline-Geld: War das Spiel zu oder im Hintergrund, hat das Team in der Zeit etwas verdient. Beim Zurückkommen gibt es das Geld auf einmal.
// Die Spielzeit steht dabei still: kein Zahltag, keine Pleite, laufende Boni bleiben stehen. Zahlen in config.js unter "offline".
(function () {
  function c() { return BI.config.offline; }
  var fenster = document.getElementById("offline"), aktion = null;
  var zuletzt = Date.now();       // Uhrzeit, zu der das Spiel zuletzt lief
  var pausiert = false;           // war es beim Verlassen auf Pause? Kommt aus dem Spielstand und gilt nur bis zum ersten Bild
  var schnitt = leer(null);       // gleitender Schnitt der Einnahmen: geld in sekunden (Spielzeit), haus = Gebäude, in dem gemessen wurde
  var wartet = null;              // schon ausgerechnet, aber es ist noch ein anderes Fenster offen
  function leer(haus) { return { geld: 0, sekunden: 0, haus: haus }; }

  // ---------- Messen ----------
  // Glücksrad und Rush Hour sollen offline nicht weiterlaufen, deshalb zählen sie im Schnitt nicht mit.
  function ausnahme() {
    return !!(BI.rushhour && BI.rushhour.laeuft()) || !!(BI.paket && Object.keys(BI.config.paket.boni).some(BI.paket.laeuft));
  }
  function zaehlen(betrag, dt) {
    var haus = BI.gebaeude.jetzt().id;
    if (schnitt.haus !== haus) schnitt = leer(haus);   // nach einem Umzug sind die Aufträge andere
    if (ausnahme()) return;
    var bleibt = Math.exp(-dt / c().schnittAus);
    schnitt.geld = schnitt.geld * bleibt + betrag;
    schnitt.sekunden = schnitt.sekunden * bleibt + dt;
  }

  // Gewinn pro Spielsekunde: Einnahmen minus Löhne. Wer noch kaum gespielt hat, bekommt eher zu wenig als zu viel.
  function gewinn(figuren) {
    if (schnitt.haus !== BI.gebaeude.jetzt().id) return 0;
    var loehne = figuren.reduce(function (s, f) { return s + BI.manager.teamlohn(f); }, BI.manager.lohnsumme());
    return schnitt.geld / Math.max(schnitt.sekunden, c().mindestens) - loehne / (BI.kasse.tageProMonat() * BI.config.zeit.sekundenProTag);
  }
  function betragFuer(sekunden, figuren) {
    var r = BI.config.geld.runden;
    return Math.max(0, Math.floor(Math.min(sekunden, c().hoechstens) * gewinn(figuren) * c().anteil / r) * r);   // Verlust gibt es offline nicht
  }

  // ---------- Zurückkommen ----------
  // Bei jedem Bild aufrufen. Im Hintergrund malt der Browser keine Bilder, eine Lücke heißt also: Das Spiel war weg.
  // Geht die Uhr des Geräts plötzlich rückwärts, ist die Lücke negativ und es passiert nichts.
  function schritt(s) {
    var jetzt = Date.now(), weg = (jetzt - zuletzt) / 1000;
    if (!wartet && weg >= c().abSekunden && !s.zeit.pause && !pausiert && !s.kasse.ende) {
      var betrag = betragFuer(weg, s.figuren);
      if (betrag) wartet = { sekunden: weg, betrag: betrag };
    }
    pausiert = false;
    if (wartet && BI.werkzeug.fensterOffen()) return;   // erst wenn das andere Fenster zu ist. zuletzt bleibt so lange stehen, damit nichts verloren geht
    zuletzt = jetzt;
    if (!wartet) return;
    var w = wartet;
    wartet = null;
    s.arbeit.geld += w.betrag;
    BI.statistik.verdient(w.betrag);
    aktion.speichern();   // sofort, sonst gäbe es das Geld nach dem Neuladen noch einmal
    if (w.sekunden < c().fensterAb) aktion.melden("Dein Team hat in " + dauer(w.sekunden) + " ohne dich " + BI.leiste.euro.format(w.betrag) + " verdient.");
    else zeigen(w);
  }

  function dauer(s) {
    var m = Math.floor(s / 60), h = Math.floor(m / 60), t = Math.floor(h / 24);
    function n(z, eins, viele) { return z + " " + (z === 1 ? eins : viele); }
    if (t) return n(t, "Tag", "Tagen");
    if (h) return n(h, "Stunde", "Stunden") + (m % 60 ? " und " + n(m % 60, "Minute", "Minuten") : "");
    return n(m, "Minute", "Minuten");
  }

  function zeigen(w) {
    var grenze = w.sekunden > c().hoechstens;
    document.getElementById("offline-text").textContent = "Dein Team hat in " + dauer(w.sekunden) + " ohne dich verdient:";
    document.getElementById("offline-betrag").textContent = BI.leiste.euro.format(w.betrag);
    document.getElementById("offline-info").textContent = "Die Löhne für diese Zeit sind schon abgezogen. Ohne dich schafft das Team nur " + Math.round(c().anteil * 100) + " % vom normalen Gewinn" +
      (grenze ? " und arbeitet höchstens " + dauer(c().hoechstens) + "." : ".");
    fenster.showModal();
  }

  // ---------- Spielstand ----------
  function stand(zeit) { return { zuletzt: zuletzt, pause: zeit.pause || pausiert, geld: schnitt.geld, sekunden: schnitt.sekunden }; }
  function gut(w) { return typeof w === "number" && isFinite(w) && w >= 0; }
  // Alte Stände kennen das noch nicht, dann wird ab jetzt gemessen. Nach BI.gebaeude.setzen aufrufen.
  function setzen(neu) {
    zuletzt = Date.now(); pausiert = false; wartet = null;
    schnitt = leer(BI.gebaeude.jetzt().id);
    if (!neu || typeof neu !== "object") return;
    if (gut(neu.zuletzt)) zuletzt = Math.min(zuletzt, neu.zuletzt);   // Zukunft: Die Uhr wurde zurückgestellt
    pausiert = neu.pause === true;
    if (gut(neu.geld) && gut(neu.sekunden) && neu.sekunden <= c().schnittAus * 1.01) { schnitt.geld = neu.geld; schnitt.sekunden = neu.sekunden; }
  }

  // a: speichern() und melden(text)
  function starten(a) {
    aktion = a;
    document.getElementById("offline-weiter").addEventListener("click", function () { fenster.close(); });
  }

  BI.offline = { starten: starten, schritt: schritt, zaehlen: zaehlen, gewinn: gewinn, stand: stand, setzen: setzen };
})();
