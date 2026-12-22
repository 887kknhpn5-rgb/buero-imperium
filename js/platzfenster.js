// Das Fenster für einen einzelnen Arbeitsplatz. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("platz"), liste = document.getElementById("platz-teile"), alles = document.getElementById("platz-alles");
  var zeilen = {}, aktion = null, offen = null;
  function teil(id) { return document.getElementById("platz-" + id); }

  // holen() gibt { figuren, arbeit, kasse } zurück, gekauft() wird nach jedem Kauf gerufen.
  function starten(holen, gekauft) {
    aktion = { holen: holen, gekauft: gekauft };
    BI.config.ausstattung.forEach(function (t) {
      zeilen[t.id] = BI.laden.zeile(liste, t, function () {
        var s = holen();
        if (BI.platz.kaufen(offen, t.id, s.arbeit, s.kasse.offen)) { gekauft(); zeigen([t.id]); }
      });
    });
    alles.addEventListener("click", function () {
      var s = holen(), p = BI.platz.paket(offen);
      if (BI.platz.paketKaufen(offen, s.arbeit, s.kasse.offen)) { gekauft(); zeigen(p.teile.map(function (t) { return t.id; })); }
    });
    teil("vor").addEventListener("click", function () { blaettern(1); });
    teil("davor").addEventListener("click", function () { blaettern(-1); });
    teil("zu").addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("click", function (e) { if (e.target === fenster) fenster.close(); });
  }

  // Reihenfolge wie im Büro: Etage für Etage, Abteilung für Abteilung, Platz für Platz.
  function reihe() {
    var abt = BI.config.abteilungen.map(function (a) { return a.id; });
    return aktion.holen().figuren.slice().sort(function (a, b) { return BI.etagen.von(a) - BI.etagen.von(b) || abt.indexOf(a.daten.abteilung) - abt.indexOf(b.daten.abteilung) || a.daten.platz - b.daten.platz; });
  }
  function blaettern(n) { var r = reihe(); offen = r[(r.indexOf(offen) + n + r.length) % r.length]; zeigen(); }

  function oeffnen(f) {
    if (fenster.open) return;
    offen = f; zeigen();
    fenster.showModal(); fenster.scrollTop = 0;
  }

  function bonusText(f) {
    var b = BI.config.platzBonus[f.daten.abteilung], mehr = Math.round(b.mehr * 100) + "\u00a0%";
    var was = b.chance < 1 ? Math.round(b.chance * 100) + "\u00a0% Chance auf " + mehr + " mehr Geld pro Vertrag" : mehr + " vom Wert jedes Auftrags extra";
    return BI.platz.voll(f) ? "★ Voll ausgebaut: " + was + "." : "Alles auf der höchsten Stufe bringt: " + was + ".";
  }

  function zeigen(neu) {
    var s = aktion.holen(), euro = BI.leiste.euro, f = offen, zu = s.kasse.offen, p = BI.platz.paket(f);
    var abt = BI.config.abteilungen.filter(function (a) { return a.id === f.daten.abteilung; })[0];
    fenster.style.setProperty("--abteilung", abt.farbe);
    teil("titel").textContent = "Platz von " + f.daten.name;
    teil("text").textContent = abt.name + BI.etagen.zusatz(f) + ", Konto: " + euro.format(s.arbeit.geld);
    var hinweis = teil("bonus");
    hinweis.textContent = zu ? "Erst müssen die offenen Löhne bezahlt sein." : bonusText(f);
    hinweis.classList.toggle("rot", !!zu); hinweis.classList.toggle("gold", !zu && BI.platz.voll(f));
    BI.config.ausstattung.forEach(function (t) {
      BI.laden.zeileZeigen(zeilen[t.id], BI.manager.angebot(f, t), BI.platz.stufe(f, t.id), BI.platz.kannKaufen(f, t.id, s.arbeit, zu), neu && neu.indexOf(t.id) >= 0);
    });
    alles.hidden = !p;
    if (p) { alles.textContent = (p.teile.length > 1 ? "Alles auf Stufe " + p.stufe : "Letztes Teil auf Stufe " + p.stufe) + ": " + euro.format(p.preis); alles.disabled = !!zu || s.arbeit.geld < p.preis; }
    teil("vor").hidden = teil("davor").hidden = s.figuren.length < 2;
  }

  BI.platzfenster = { starten: starten, oeffnen: oeffnen, reihe: reihe, offen: function () { return fenster.open; } };
})();
