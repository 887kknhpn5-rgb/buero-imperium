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
    offen = f; gezeigt = {}; fragen(false);
    var abt = BI.config.abteilungen.filter(function (a) { return a.id === f.daten.abteilung; })[0];
    fenster.style.setProperty("--abteilung", abt.farbe);
    var staerke = BI.bewerber.staerke(f);
    setzen("name", f.daten.name); setzen("abteilung", abt.name + (staerke ? ", " + staerke.name : "") + BI.etagen.zusatz(f));
    fenster.hidden = false;
  }
  // ---------- Knöpfe ----------
  // Eine Lohnerhöhung lässt sich nicht zurücknehmen. Deshalb fragt der Knopf einmal nach.
  var gefragt = false, frageEnde = 0;
  function fragen(ja) {
    gefragt = ja;
    clearTimeout(frageEnde);
    if (ja) frageEnde = setTimeout(function () { gefragt = false; }, 5000);
  }

  function starten(aktionen) {
    teil("reden").addEventListener("click", function () { aktionen.reden(offen); });
    teil("zurueck").addEventListener("click", function () { aktionen.zurueck(offen); });
    teil("platz").addEventListener("click", function () { aktionen.platz(offen); });
    teil("erhoehen").addEventListener("click", function () {
      if (gefragt) { aktionen.erhoehen(offen); fragen(false); } else fragen(true);
    });
  }

  function knoepfeZeigen(lohnOffen, zeit) {
    var f = offen, da = f.zustand !== "draussen", darf = BI.chef.kannReden(f, zeit), erhoehen = BI.chef.kannErhoehen(f, lohnOffen);
    teil("reden").disabled = !darf;
    setzen("redenInfo", darf || !da ? "gratis, wirkt kurz" : "wieder ab Woche " + (BI.zeit.woche(zeit) + 1));
    teil("zurueck").disabled = !BI.figuren.unterwegs(f);
    if (!erhoehen && gefragt) fragen(false);
    teil("erhoehen").disabled = !erhoehen;
    teil("erhoehen").classList.toggle("frage", gefragt);
    setzen("erhoehenTitel", gefragt ? "Sicher? Für immer" : "Lohn erhöhen");
    setzen("erhoehenInfo", BI.chef.voll(f) ? "Maximum erreicht" : lohnOffen ? "erst Löhne zahlen"
      : gefragt ? "dann " + euro.format(BI.chef.neuerLohn(f)) : "+" + euro.format(BI.chef.neuerLohn(f) - f.lohn) + " im Monat");
  }

  function schliessen() { offen = null; fenster.hidden = true; }

  function zeigen(figuren, lohnOffen, zeit) {
    if (!offen) return;
    knoepfeZeigen(lohnOffen, zeit);
    setzen("platzInfo", BI.platz.voll(offen) ? "★ voll ausgebaut" : BI.platz.erreicht(offen) + " von " + BI.platz.alle() + " Stufen");
    var art = BI.figuren.stimmung(offen), wert = Math.round(offen.zufriedenheit);
    setzen("status", offen.spruch ? "„" + offen.spruch.text + "“" : BI.figuren.text(offen));
    var abteilung = BI.config.abteilungen.filter(function (a) { return a.id === offen.daten.abteilung; })[0];
    var liegt = BI.arbeit.aufTisch(offen).length;
    var imTeam = figuren.reduce(function (s, f) { return f.daten.abteilung === abteilung.id ? s + BI.arbeit.aufTisch(f).length : s; }, 0);
    setzen("aufgabe", abteilung.aufgabe + (offen.fall ? ", " + euro.format(offen.fall.wert) : ""));
    teil("wartezeile").hidden = abteilung === BI.config.abteilungen[0];
    setzen("wartet", (liegt === 1 ? "1 Fall" : liegt + " Fälle") + (imTeam > liegt ? ", im Team " + imTeam : ""));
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

  BI.minimenue = { starten: starten, oeffnen: oeffnen, schliessen: schliessen, zeigen: zeigen, platzieren: platzieren };
})();
