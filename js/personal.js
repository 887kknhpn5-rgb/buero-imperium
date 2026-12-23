// Das Fenster zum Einstellen: die Bewerbungen von heute für einen freien Platz. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("personal"), liste = document.getElementById("bewerber");
  var aktion = null, neu = BI.werkzeug.neu, sicher = BI.werkzeug.nachfrage();   // Einstellen lässt sich nicht zurücknehmen
  function teil(id) { return document.getElementById("personal-" + id); }

  // holen() gibt { figuren, arbeit, kasse, zeit, saat } zurück, einstellen(bewerber, platz) und annehmen(etage) erledigen es.
  var hier = 0;
  function starten(holen, einstellen, annehmen) {
    aktion = { holen: holen, einstellen: einstellen };
    sicher.knopf(teil("alle"), function () { fenster.close(); annehmen(hier); });
    BI.werkzeug.schliessbar(fenster, teil("zu"));
  }

  function oeffnen(abteilung, platz) {
    if (fenster.open) return;
    hier = BI.etagen.von({ daten: { platz: platz } });
    var s = aktion.holen(), euro = BI.leiste.euro, preis = BI.bewerber.preis(s.figuren, hier), kann = BI.bewerber.kann(s.figuren, s.arbeit, s.kasse.offen, hier);
    var loehne = s.figuren.reduce(function (n, f) { return n + BI.manager.teamlohn(f); }, BI.manager.lohnsumme()), wartet = BI.arbeit.gesamt(s.figuren, abteilung.id);
    sicher.zurueck();
    fenster.style.setProperty("--abteilung", abteilung.farbe);
    teil("titel").textContent = "Einstellen in " + abteilung.name + BI.etagen.zusatz({ daten: { platz: platz } });
    teil("preis").textContent = "Schreibtisch: " + euro.format(preis) + ", Konto: " + euro.format(s.arbeit.geld) + (BI.gebaeude.jetzt().etagenPreis ? ". Je höher die Etage, desto teurer." : "");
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
    // In Gebäuden mit mehreren Etagen lassen sich alle Bewerbungen von heute auf dieser Etage auf einmal annehmen. Reicht das Geld nicht für alle, steht das dabei.
    var a = BI.bewerber.angebot(s, hier);
    teil("alle").hidden = !kann || BI.etagen.anzahl() < 2 || a.bewerbungen <= (n ? 1 : 0);
    teil("alle").textContent = (a.leute < a.bewerbungen ? a.leute + " von " + a.bewerbungen + " Bewerbungen" : a.leute === 1 ? "Die eine Bewerbung" : "Alle " + a.leute + " Bewerbungen") + " auf " + BI.etagen.name(hier) + " annehmen: " + euro.format(a.preis);
    fenster.showModal();
    fenster.scrollTop = 0;
  }

  BI.personal = { starten: starten, oeffnen: oeffnen };
})();
