// Das Fenster vom Laden. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("laden"), liste = document.getElementById("angebote");
  var zeilen = {}, aktion = null, neu = BI.werkzeug.neu;
  function prozent(w) { return Math.round(w * 100) + "\u00a0%"; }
  function wirkung(u, wert) {
    var alle = BI.config.upgrades.indexOf(u) >= 0;
    return u.wirkung === "tempo" ? (alle ? "Alle " : "Arbeitet ") + prozent(wert) + " schneller" : "Laune sinkt " + prozent(wert) + " langsamer";
  }

  // Eine Zeile mit Bild, Stufe, Wirkung und Preis. Auch das Fenster für einzelne Plätze benutzt sie.
  function zeile(eltern, u, kaufen) {
    var z = neu("li", "angebot", eltern), t;
    z.bild = neu("canvas", "", z); z.bild.width = z.bild.height = 168; z.bild.setAttribute("aria-hidden", "true");
    t = neu("div", "", z);
    neu("h3", "", t, u.name);
    z.stufe = neu("p", "stufe", t);
    t = neu("p", "", t); z.wirkung = neu("span", "", t); z.jetzt = neu("span", "jetzt", t);
    z.knopf = neu("button", "", z); z.knopf.type = "button";
    z.knopf.addEventListener("click", kaufen);
    return z;
  }
  function zeileZeigen(z, u, s, kann, gekauft) {
    var euro = BI.leiste.euro, n = u.stufen[s] || null, preis = n && BI.gebaeude.preis(n.preis);
    BI.ausstattung.bild(z.bild, u.id, Math.min(s + 1, u.stufen.length));
    z.stufe.textContent = n ? "Stufe " + (s + 1) + "/" + u.stufen.length + ": " + n.name : "Voll ausgebaut: " + u.stufen[s - 1].name;
    z.wirkung.textContent = wirkung(u, n ? n.wert : u.stufen[s - 1].wert);
    z.jetzt.textContent = s && n ? " (jetzt " + prozent(u.stufen[s - 1].wert) + ")" : "";
    z.knopf.disabled = !kann;
    z.knopf.textContent = n ? euro.kurz(preis).replace("\u00a0", " ") : "Fertig";
    z.knopf.setAttribute("aria-label", n ? u.name + ", " + n.name + " kaufen für " + euro.format(preis) : u.name + " ist voll ausgebaut");
    z.classList.remove("neu");
    if (gekauft) { void z.offsetWidth; z.classList.add("neu"); }
  }

  // holen() gibt { figuren, arbeit, kasse, loehne, tage } zurück, kaufen(id) und etageKaufen(leute) erledigen den Kauf.
  function starten(holen, kaufen, etageKaufen) {
    aktion = { holen: holen, kaufen: kaufen, etageKaufen: etageKaufen };
    BI.config.upgrades.forEach(function (u) { zeilen[u.id] = zeile(liste, u, function () { aktion.kaufen(u.id); zeigen(u.id); }); });
    document.getElementById("shop").addEventListener("click", function () { oeffnen(); });
    BI.werkzeug.schliessbar(fenster, document.getElementById("laden-zu"));
  }

  function oeffnen(id) {
    if (fenster.open) return;
    zeigen();
    fenster.showModal();
    if (id) { zeilen[id].scrollIntoView({ block: "center" }); (zeilen[id].knopf.disabled ? document.getElementById("laden-zu") : zeilen[id].knopf).focus(); }
  }

  function zeigen(gekauft) {
    var stand = aktion.holen(), euro = BI.leiste.euro, offen = stand.kasse.offen;
    document.getElementById("laden-geld").textContent = euro.format(stand.arbeit.geld);
    var warnung = document.getElementById("laden-lohn");
    warnung.textContent = offen ? "Erst müssen die offenen Löhne bezahlt sein." : "Löhne in " + (stand.tage === 1 ? "1 Tag: " : stand.tage + " Tagen: ") + euro.format(stand.loehne);
    warnung.classList.toggle("rot", !!offen);
    BI.config.upgrades.forEach(function (u) { zeileZeigen(zeilen[u.id], u, BI.upgrades.stufe(u.id), BI.upgrades.kannKaufen(u.id, stand.arbeit, offen), gekauft === u.id); });
    plaetzeZeigen(stand);
  }

  // Darunter: jeder Arbeitsplatz mit seinem Ausbau.
  function plaetzeZeigen(stand) {
    var plaetze = document.getElementById("laden-plaetze");
    plaetze.textContent = "";
    var etage = -1;
    BI.platzfenster.reihe().forEach(function (f) {
      if (BI.etagen.anzahl() > 1 && BI.etagen.von(f) !== etage) { etage = BI.etagen.von(f); etageZeigen(neu("li", "ladenetage", plaetze), etage, stand); }
      var abt = BI.werkzeug.abteilung(f.daten.abteilung), n = BI.platz.erreicht(f), alle = BI.platz.alle();
      var z = neu("li", "angebot", plaetze), b = neu("canvas", "", z), t = neu("div", "", z), k;
      b.width = b.height = 168; b.setAttribute("aria-hidden", "true");
      BI.person.portraet(b, f.daten, abt.farbe, BI.figuren.stimmung(f));
      neu("h3", "", t, f.daten.name + ", " + abt.name);
      neu("p", "stufe", t, BI.platz.voll(f) ? "★ Voll ausgebaut" : n + " von " + alle + " Stufen");
      neu("span", "", neu("div", "sparbalken", t)).style.transform = "scaleX(" + n / alle + ")";
      k = neu("button", "", z, "Ansehen"); k.type = "button"; k.setAttribute("aria-label", "Platz von " + f.daten.name + " ansehen");
      k.addEventListener("click", function () { fenster.close(); BI.platzfenster.oeffnen(f); });
    });
  }

  // Über jeder Etage: ihr Name und ein Knopf, der alle Plätze dort auf einmal verbessert.
  function etageZeigen(z, e, stand) {
    var leute = BI.etagen.auf(stand.figuren, e), p = BI.platz.etagenPaket(leute);
    neu("span", "", z, BI.etagen.name(e));
    if (!p) { neu("span", "", z, "★ Voll ausgebaut"); return; }
    var k = neu("button", "", z, (p.plaetze.length === 1 ? "1 Platz" : p.plaetze.length + " Plätze") + " auf Stufe " + p.stufe + ": " + BI.leiste.euro.format(p.preis));
    k.type = "button"; k.disabled = !!stand.kasse.offen || stand.arbeit.geld < p.preis;
    k.setAttribute("aria-label", BI.etagen.name(e) + ", " + k.textContent);
    k.addEventListener("click", function () { aktion.etageKaufen(leute); zeigen(); });
  }

  BI.laden = { starten: starten, oeffnen: oeffnen, zeile: zeile, zeileZeigen: zeileZeigen };
})();
