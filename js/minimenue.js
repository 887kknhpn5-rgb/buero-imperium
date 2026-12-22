// Das kleine Fenster, das sich beim Klick auf einen Mitarbeiter öffnet.
(function () {
  var fenster = document.getElementById("minimenue"), offen = null, gezeigt = {};
  function teil(name) { return fenster.querySelector("[data-teil=" + name + "]"); }

  var STIMMUNG = { gut: "Motiviert", mittel: "Geht so", schlecht: "Unmotiviert" };
  var euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  function setzen(name, wert) {
    if (gezeigt[name] === wert) return;
    gezeigt[name] = wert;
    teil(name).textContent = wert;
  }

  function oeffnen(f) {
    offen = f; gezeigt = {};
    var abt = BI.config.abteilungen.filter(function (a) { return a.id === f.daten.abteilung; })[0];
    fenster.style.setProperty("--abteilung", abt.farbe);
    setzen("name", f.daten.name); setzen("abteilung", abt.name);
    fenster.hidden = false;
  }
  function schliessen() { offen = null; fenster.hidden = true; }

  function zeigen(arbeit, lohnOffen) {
    if (!offen) return;
    var art = BI.figuren.stimmung(offen), wert = Math.round(offen.zufriedenheit);
    setzen("status", BI.figuren.text(offen));
    var abteilung = BI.config.abteilungen.filter(function (a) { return a.id === offen.daten.abteilung; })[0];
    var wartet = arbeit.wartet[abteilung.id];
    setzen("aufgabe", abteilung.aufgabe + (offen.fall ? ", " + Math.floor(offen.fall.anteil * 100) + "\u00a0%" : ""));
    teil("wartezeile").hidden = abteilung === BI.config.abteilungen[0];
    setzen("wartet", wartet === 1 ? "1 Fall" : wartet + " Fälle");
    setzen("lohn", euro.format(offen.lohn) + " im Monat");
    setzen("motivation", STIMMUNG[art] + ", Tempo " + Math.round(BI.stimmung.tempo(offen) * 100) + "\u00a0%");
    var grund = BI.stimmung.grund(offen, lohnOffen);
    teil("grundzeile").hidden = !grund;
    setzen("grund", grund);
    if (gezeigt.wert !== wert) { gezeigt.wert = wert; teil("balken").style.width = wert + "%"; }
    if (gezeigt.art !== art) {
      gezeigt.art = art;
      fenster.setAttribute("data-stimmung", art);
      var abt = BI.config.abteilungen.filter(function (a) { return a.id === offen.daten.abteilung; })[0];
      BI.person.portraet(teil("foto"), offen.daten, abt.farbe, art);
    }
  }

  // Neben der Figur, aber immer ganz im Bild. Am Handy klebt es unten (siehe style.css).
  function platzieren(px, py, halbeBreite, b, h) {
    if (!offen) return;
    if (b < 560) { fenster.style.transform = ""; return; }
    var fb = fenster.offsetWidth, fh = fenster.offsetHeight, x = px + halbeBreite + 14;
    if (x + fb > b - 10) x = px - halbeBreite - 14 - fb;
    x = Math.max(10, x);
    var y = Math.max(10, Math.min(h - fh - 10, py - fh / 2));
    fenster.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
  }

  BI.minimenue = { oeffnen: oeffnen, schliessen: schliessen, zeigen: zeigen, platzieren: platzieren };
})();
