// Das Fenster für New Game+: was bleibt, was weg ist und welcher Bonus dazukommt.
(function () {
  var fenster = document.getElementById("plus"), liste = document.getElementById("plus-boni"), neu = BI.werkzeug.neu, sicher = BI.werkzeug.nachfrage(), holen = null;
  function teil(id) { return document.getElementById("plus-" + id); }

  function oeffnen() {
    if (fenster.open || !BI.durchgang.kann()) return;
    var euro = BI.leiste.euro, g = BI.gebaeude.liste(), letztes = g[g.length - 1], mal = BI.config.durchgang.mal;
    sicher.zurueck();
    teil("titel").textContent = "New Game+: Durchgang " + (BI.durchgang.nr() + 1);
    teil("weg").textContent = "Du fängst wieder im kleinen " + g[0].name + " mit " + BI.config.mitarbeiter.length + " Leuten an. Gebäude, Team, Upgrades und Geld sind dann weg.";
    teil("mal").textContent = "Alle Preise, Löhne und Einnahmen verdoppeln sich: Du startest mit " + euro.format((BI.config.durchgang.startgeld || BI.config.geld.start) * mal) + ", " + letztes.name + " kostet " + euro.format(letztes.preis * mal) + ".";
    liste.textContent = "";
    BI.durchgang.liste().forEach(function (b) {
      var z = neu("li", "angebot", liste), t = neu("div", "", z), k;
      neu("h3", "", t, b.name);
      neu("p", "", t, b.dann);
      if (b.jetzt) neu("p", "stufe", t, "Bisher: " + b.jetzt);
      k = neu("button", "", z, "Starten"); k.type = "button"; k.setAttribute("aria-label", "Neu starten mit " + b.name);
      sicher.knopf(k, function () { if (BI.durchgang.weiter(b.id, holen().arbeit.erledigt)) location.reload(); else teil("fehler").hidden = false; });
    });
    teil("fehler").hidden = true;
    fenster.showModal(); fenster.scrollTop = 0;
  }

  function starten(holenNeu) { holen = holenNeu; BI.werkzeug.schliessbar(fenster, teil("zu")); }

  BI.durchgangfenster = { starten: starten, oeffnen: oeffnen };
})();
