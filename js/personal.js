// Das Fenster zum Einstellen: die Bewerbungen von heute für einen freien Platz. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("personal"), liste = document.getElementById("bewerber");
  var aktion = null, neu = BI.werkzeug.neu, sicher = BI.werkzeug.nachfrage();   // Einstellen lässt sich nicht zurücknehmen
  function teil(id) { return document.getElementById("personal-" + id); }

  // holen() gibt { figuren, arbeit, kasse, zeit, saat } zurück, einstellen(bewerber, platz) und annehmen(etagen) erledigen es.
  var hier = 0;
  function haus() { var l = []; for (var e = 0; e < BI.etagen.anzahl(); e++) l.push(e); return l; }
  function starten(holen, einstellen, annehmen) {
    aktion = { holen: holen, einstellen: einstellen };
    sicher.knopf(teil("alle"), function () { fenster.close(); annehmen([hier]); });
    sicher.knopf(teil("haus"), function () { fenster.close(); annehmen(haus()); });
    BI.werkzeug.schliessbar(fenster, teil("zu"));
  }

  // Knopf für alle Bewerbungen auf einmal. Reicht das Geld nicht für alle, steht das dabei.
  function sammelknopf(knopf, a, wo, zeigen) {
    knopf.hidden = !zeigen || !a.leute;
    knopf.textContent = (a.leute < a.bewerbungen ? a.leute + " von " + a.bewerbungen + " Bewerbungen " : a.leute === 1 ? "Die eine Bewerbung " : "Alle " + a.leute + " Bewerbungen ") + wo + " annehmen: " + BI.leiste.euro.format(a.preis);
  }

  function oeffnen(abteilung, platz) {
    if (fenster.open) return;
    hier = BI.etagen.von({ daten: { platz: platz } });
    var s = aktion.holen(), euro = BI.leiste.euro, preis = BI.bewerber.preis(s.figuren), kann = BI.bewerber.kann(s.figuren, s.arbeit, s.kasse.offen);
    var loehne = s.figuren.reduce(function (n, f) { return n + BI.manager.teamlohn(f); }, BI.manager.lohnsumme()), wartet = BI.arbeit.gesamt(s.figuren, abteilung.id);
    sicher.zurueck();
    fenster.style.setProperty("--abteilung", abteilung.farbe);
    teil("titel").textContent = "Einstellen in " + abteilung.name + BI.etagen.zusatz({ daten: { platz: platz } });
    teil("preis").textContent = "Schreibtisch: " + euro.format(preis) + ", Konto: " + euro.format(s.arbeit.geld);
    var monat = s.kasse.letzterMonat, uebrig = monat ? monat.einnahmen - monat.loehne : 0;
    teil("loehne").textContent = "Löhne: " + euro.format(loehne) + " im Monat" +
      (!monat ? "" : uebrig < 0 ? ", zuletzt fehlten " + euro.format(-uebrig) : ", zuletzt blieben " + euro.format(uebrig) + " übrig");
    var tipp = teil("tipp");
    tipp.classList.toggle("rot", !kann);
    tipp.textContent = s.kasse.offen ? "Erst müssen die offenen Löhne bezahlt sein."
      : !kann ? "Dir fehlen noch " + euro.format(preis - s.arbeit.geld) + "."
      : abteilung === BI.config.abteilungen[0] ? "Mehr Marketing bringt mehr Kunden. Sales und Finance müssen dann mitkommen."
      : wartet > 2 ? "Hier warten " + wartet + " Fälle. Verstärkung hilft." : "Hier wartet kaum etwas. Mehr Marketing bringt gerade mehr.";
    liste.textContent = "";
    var heute = BI.bewerber.heute(s.saat, s.figuren, abteilung.id, s.zeit.tage, hier), n = heute.liste.length;
    teil("heute").textContent = n ? (n === 1 ? "1 Bewerbung" : n + " Bewerbungen") + " heute" : heute.anzahl ? "Alle von heute sind eingestellt" : "Heute hat sich niemand beworben";
    teil("morgen").textContent = "Neue Bewerbungen kommen morgen, das dauert noch " + BI.zeit.dauerBis(s.zeit, 1) + (s.zeit.pause ? " Spielzeit. Gerade ist Pause." : ".") + (n ? "" : " Das Büro läuft weiter, sobald du dieses Fenster schließt.");
    heute.liste.forEach(function (b) {
      var z = neu("li", "angebot", liste), bild = neu("canvas", "", z), t = neu("div", "", z), st = BI.bewerber.staerke({ daten: b });
      bild.width = bild.height = 168; bild.setAttribute("aria-hidden", "true");
      BI.person.portraet(bild, b, abteilung.farbe, "gut");
      var kopf = neu("h3", "", t, b.name + ", " + st.name);
      if (BI.raucher.raucht(b)) { kopf.append(" "); neu("span", "plakette raucht", kopf, "raucht"); }
      neu("p", "", t, st.text);
      neu("p", "stufe", t, euro.format(BI.manager.teamlohn({ daten: { abteilung: b.abteilung, platz: platz }, lohn: b.lohn })) + " Lohn im Monat");
      var k = neu("button", "", z, "Einstellen");
      k.type = "button"; k.disabled = !kann; k.setAttribute("aria-label", b.name + " einstellen");
      sicher.knopf(k, function () { fenster.close(); aktion.einstellen(b, platz); });
    });
    // In Gebäuden mit mehreren Etagen lassen sich alle Bewerbungen von heute auf einmal annehmen: auf dieser Etage und, wenn es woanders noch mehr gibt, im ganzen Gebäude.
    var etage = BI.bewerber.angebot(s, [hier]), alle = BI.bewerber.angebot(s, haus()), mehrere = kann && BI.etagen.anzahl() > 1;
    sammelknopf(teil("alle"), etage, "auf " + BI.etagen.name(hier), mehrere && etage.bewerbungen > (n ? 1 : 0));
    sammelknopf(teil("haus"), alle, "im ganzen Gebäude", mehrere && alle.bewerbungen > etage.bewerbungen);
    fenster.showModal();
    fenster.scrollTop = 0;
  }

  BI.personal = { starten: starten, oeffnen: oeffnen };
})();
