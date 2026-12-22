// Das Fenster zum Einstellen: drei Bewerber für einen freien Platz. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("personal"), liste = document.getElementById("bewerber");
  var aktion = null, gefragt = null, frageEnde = 0;
  function teil(id) { return document.getElementById("personal-" + id); }
  function neu(typ, klasse, eltern, text) { var e = document.createElement(typ); if (klasse) e.className = klasse; if (text) e.textContent = text; eltern.appendChild(e); return e; }

  // holen() gibt { figuren, arbeit, kasse, tage, saat } zurück, einstellen(bewerber, platz) erledigt es.
  function starten(holen, einstellen) {
    aktion = { holen: holen, einstellen: einstellen };
    teil("zu").addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("click", function (e) { if (e.target === fenster) fenster.close(); });
  }

  // Einstellen lässt sich nicht zurücknehmen. Deshalb fragt der Knopf einmal nach.
  function fragen(knopf) {
    clearTimeout(frageEnde);
    if (gefragt) { gefragt.textContent = "Einstellen"; gefragt.classList.remove("frage"); }
    gefragt = knopf;
    if (!knopf) return;
    knopf.textContent = "Sicher?"; knopf.classList.add("frage");
    frageEnde = setTimeout(function () { fragen(null); }, 5000);
  }

  function oeffnen(abteilung, platz) {
    if (fenster.open) return;
    var s = aktion.holen(), euro = BI.leiste.euro, preis = BI.bewerber.preis(s.figuren), kann = BI.bewerber.kann(s.figuren, s.arbeit, s.kasse.offen);
    var loehne = s.figuren.reduce(function (n, f) { return n + f.lohn; }, BI.manager.lohnsumme()), wartet = BI.arbeit.gesamt(s.figuren, abteilung.id);
    fragen(null);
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
    BI.bewerber.liste(s.saat, s.figuren, abteilung.id).forEach(function (b) {
      var z = neu("li", "angebot", liste), bild = neu("canvas", "", z), t = neu("div", "", z), st = BI.bewerber.staerke({ daten: b });
      bild.width = bild.height = 168; bild.setAttribute("aria-hidden", "true");
      BI.person.portraet(bild, b, abteilung.farbe, "gut");
      neu("h3", "", t, b.name + ", " + st.name);
      neu("p", "", t, st.text);
      neu("p", "stufe", t, euro.format(b.lohn) + " Lohn im Monat");
      var k = neu("button", "", z, "Einstellen");
      k.type = "button"; k.disabled = !kann; k.setAttribute("aria-label", b.name + " einstellen");
      k.addEventListener("click", function () {
        if (gefragt !== k) { fragen(k); return; }
        fragen(null); fenster.close(); aktion.einstellen(b, platz);
      });
    });
    fenster.showModal();
    fenster.scrollTop = 0;
  }

  BI.personal = { starten: starten, oeffnen: oeffnen, offen: function () { return fenster.open; } };
})();
