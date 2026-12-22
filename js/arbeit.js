// Der Arbeitsablauf: Marketing gewinnt Kunden, Sales macht daraus Verträge, Finance rechnet ab. Dann kommt das Geld.
(function () {
  var kette = BI.config.abteilungen;   // die Reihenfolge in config.js ist die Reihenfolge der Arbeit

  function erstellen() {
    var a = { geld: BI.config.geld.start, wartet: {}, fluege: [], erledigt: 0 };
    kette.forEach(function (abt, i) { a.wartet[abt.id] = i ? BI.config.arbeit.wartetAmAnfang : 0; });
    return a;
  }

  function nummer(id) { for (var i = 0; i < kette.length; i++) if (kette[i].id === id) return i; }

  function schritt(a, figuren, dt) {
    a.leute = {};
    figuren.forEach(function (f) { a.leute[f.daten.abteilung] = (a.leute[f.daten.abteilung] || 0) + 1; });
    figuren.forEach(function (f) {
      if (f.zustand !== "arbeitet" || f.gespraech) return;   // unterwegs oder im Gespräch bleibt die Arbeit liegen
      var i = nummer(f.daten.abteilung), abt = kette[i];
      if (!f.fall) {
        if (f.warten <= 0 && !f.gast) return;                // erst mal Pause, dann der nächste Fall
        if (i && !a.wartet[abt.id]) return;                  // nichts zu tun
        if (i) a.wartet[abt.id]--;
        f.fall = { anteil: 0 };
      }
      f.fall.anteil += dt * BI.stimmung.tempo(f) / abt.sekundenProFall;
      if (f.fall.anteil < 1) return;
      f.fall = null;
      fertig(a, i, f);
    });
    a.fluege.forEach(function (w) {
      w.zeit += dt;
      if (w.nach && w.zeit >= BI.config.arbeit.flugDauer) { a.wartet[w.nach]++; w.fertig = true; }
      if (!w.nach && w.zeit >= BI.config.arbeit.geldDauer) w.fertig = true;
    });
    a.fluege = a.fluege.filter(function (w) { return !w.fertig; });
  }

  // Weiter an die nächste Abteilung. Nach der letzten kommt das Geld.
  function fertig(a, i, f) {
    var naechste = kette[i + 1], betrag = BI.gebaeude.auftrag(), extra = BI.platz.bonus(f, betrag);
    if (!naechste) { a.geld += betrag; a.erledigt++; }
    a.fluege.push({ von: f.daten, nach: naechste ? naechste.id : null, art: kette[i].ergebnis, betrag: naechste ? 0 : betrag + extra, extra: !naechste && extra > 0, zeit: 0 });
    a.geld += extra;
    if (naechste && extra) a.fluege.push({ von: f.daten, nach: null, art: "geld", betrag: extra, extra: true, zeit: 0 });   // Bonus vom voll ausgebauten Platz
  }

  // Mehr Leute schaffen auch einen größeren Stapel.
  function spielraum(a, id) { return BI.config.arbeit.stauProPerson * Math.max(0, (a.leute && a.leute[id] || 1) - 1); }
  function stau(a, id) { return a.wartet[id] >= BI.config.arbeit.stauAb + spielraum(a, id); }

  BI.arbeit = { erstellen: erstellen, schritt: schritt, stau: stau, spielraum: spielraum };
})();
