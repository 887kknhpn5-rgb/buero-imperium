// Zahltag, offene Löhne, Pleite und das Ziel: genug für das nächste Gebäude.
(function () {
  function erstellen() {
    return {
      offen: 0,              // Löhne, für die am Zahltag das Geld nicht gereicht hat
      ende: false,           // true = pleite
      zielErreicht: false,
      monat: 1, einnahmen: 0 // im laufenden Monat
    };
  }

  function tageProMonat() { return BI.config.zeit.tageProWoche * BI.config.zeit.wochenProMonat; }
  function tageBisZahltag(zeit) { return tageProMonat() - zeit.tage % tageProMonat(); }
  function faellig(f) { return Math.round(BI.manager.teamlohn(f) * f.monatsAnteil); }   // was am nächsten Zahltag für diese Person fällig ist
  function lohnsumme(figuren) { return figuren.reduce(function (s, f) { return s + faellig(f); }, BI.manager.faellig()); }

  // Nach jedem vergangenen Tag aufrufen. Gibt zurück, was passiert ist:
  // null, "bezahlt", "offen", "pleite" oder "ziel" (bezahlt und Ziel zum ersten Mal erreicht).
  function tagVorbei(k, arbeit, figuren, zeit) {
    if (zeit.tage % tageProMonat()) return null;
    if (k.offen) { k.ende = true; return "pleite"; }
    k.letzterMonat = { nummer: k.monat, einnahmen: k.einnahmen, loehne: lohnsumme(figuren) };
    BI.manager.neuerMonat();
    k.monat++; k.einnahmen = 0;
    if (arbeit.geld < k.letzterMonat.loehne) { k.offen = k.letzterMonat.loehne; return "offen"; }
    zahlen(arbeit, figuren, k.letzterMonat.loehne);
    var weiter = BI.gebaeude.fortschritt(arbeit, figuren);
    if (!k.zielErreicht && weiter && weiter.bereit) { k.zielErreicht = true; return "ziel"; }
    return "bezahlt";
  }

  // Offene Löhne gehen automatisch raus, sobald genug Geld da ist.
  function nachzahlen(k, arbeit, figuren) {
    if (!k.offen || arbeit.geld < k.offen) return false;
    zahlen(arbeit, figuren, k.offen);
    k.offen = 0;
    return true;
  }

  function zahlen(arbeit, figuren, summe) {
    arbeit.geld -= summe;
    BI.statistik.lohn(summe);
    figuren.forEach(function (f) { arbeit.fluege.push({ von: f.daten, nach: null, art: "lohn", betrag: -faellig(f), zeit: 0 }); f.monatsAnteil = 1; });
  }

  BI.kasse = { erstellen: erstellen, tagVorbei: tagVorbei, nachzahlen: nachzahlen, tageBisZahltag: tageBisZahltag, tageProMonat: tageProMonat, lohnsumme: lohnsumme };
})();
