// Das Fenster für den Manager einer Abteilung: wer gerade da ist und wer sich bewirbt. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("manager"), holen = null, geaendert = null, offen = null, etage = 0, naechstes = null, neu = BI.werkzeug.neu, sicher = BI.werkzeug.nachfrage();
  function teil(id) { return document.getElementById("manager-" + id); }

  // holen() gibt { figuren, arbeit, kasse, zeit, saat } zurück, geaendert(text) wird nach jeder Entscheidung gerufen.
  function starten(h, g) {
    holen = h; geaendert = g;
    BI.werkzeug.schliessbar(fenster, teil("zu"));
    teil("weiter").addEventListener("click", function () { wechseln(naechstes); });
  }

  function zeile(eltern, m, text, darf, tun) {
    var z = neu("li", "angebot" + (m.star ? " star" : ""), eltern), bild = neu("canvas", "", z), t = neu("div", "", z), k;
    bild.width = bild.height = 168; bild.setAttribute("aria-hidden", "true");
    BI.person.portraet(bild, m, offen.farbe, "gut");
    var kopf = neu("h3", "", t, (m.star ? "★ " : "") + m.name + ", " + BI.manager.typName(m)), g = BI.manager.guete(m);
    if (!m.star) { kopf.append(" "); neu("span", "plakette " + g.id, kopf, g.name); }
    BI.manager.vorteile(m).forEach(function (v) { neu("p", "plus", t, "+ " + v.text); });
    BI.manager.nachteile(m).forEach(function (n) { neu("p", "minus", t, "− " + n.text); });
    neu("p", "stufe", t, BI.leiste.euro.format(m.lohn) + " Lohn im Monat");
    k = neu("button", "", z, text);
    k.type = "button"; k.disabled = !darf; k.setAttribute("aria-label", m.name + ": " + text);
    sicher.knopf(k, tun);
  }

  function wechseln(p) { offen = p.abt; etage = p.etage; zeigen(); fenster.scrollTop = 0; }
  function woanders() { return BI.etagen.anzahl() > 1 ? ", " + BI.etagen.name(etage) : ""; }

  // Mehrere Etagen: alle Pulte auf einen Blick, die oberste Etage oben wie im Aufzug. Antippen wechselt dorthin.
  function haus(s) {
    var mehrere = BI.etagen.anzahl() > 1, tafel = teil("pulte"), fehlt = BI.manager.unbesetzt(s.figuren), alle = BI.manager.pulte(), hier = 0;
    teil("haus").hidden = !mehrere;
    tafel.textContent = "";
    alle.forEach(function (p, i) { if (p.abt === offen && p.etage === etage) hier = i; });
    function platz(p) { return alle.findIndex(function (q) { return q.abt === p.abt && q.etage === p.etage; }); }
    var andere = fehlt.filter(function (p) { return platz(p) !== hier; });
    naechstes = andere.filter(function (p) { return platz(p) > hier; })[0] || andere[0] || null;   // von hier aus weiter, dann wieder von vorn
    teil("weiter").hidden = !mehrere || !naechstes;
    if (naechstes) teil("weiter").textContent = "Weiter: " + naechstes.abt.name + ", " + BI.etagen.name(naechstes.etage) + (andere.length > 1 ? " (" + andere.length + " Plätze frei)" : "");
    if (!mehrere) return;
    neu("span", "", tafel);
    BI.config.abteilungen.forEach(function (a) { neu("b", "", tafel, a.name); });
    for (var e = BI.etagen.anzahl() - 1; e >= 0; e--) {
      neu("b", "", tafel, "" + (e + 1)).setAttribute("aria-label", BI.etagen.name(e));
      alle.filter(function (p) { return p.etage === e; }).forEach(function (p) {
        var m = BI.manager.von(p.abt.id, p.etage), noch = BI.manager.fehlen(s.figuren, p.abt.id, p.etage);
        var text = m ? BI.manager.typName(m) : noch ? "noch " + noch + (noch === 1 ? " Person" : " Leute") : "+ frei";
        var k = neu("button", m ? "da" : noch ? "gesperrt" : "frei", tafel, text);
        k.type = "button"; k.style.setProperty("--farbe", p.abt.farbe);
        k.setAttribute("aria-label", p.abt.name + ", " + BI.etagen.name(p.etage) + ": " + text);
        k.setAttribute("aria-pressed", platz(p) === hier);
        k.addEventListener("click", function () { wechseln(p); });
      });
    }
  }

  function oeffnen(abteilung, e) {
    if (fenster.open) return;
    offen = abteilung; etage = e;
    zeigen();
    fenster.showModal(); fenster.scrollTop = 0;
  }

  function zeigen() {
    var s = holen(), euro = BI.leiste.euro, id = offen.id, m = BI.manager.von(id, etage), fehlen = BI.manager.fehlen(s.figuren, id, etage), zu = s.kasse.offen;
    var auswahl = BI.manager.bewerber(s.saat, BI.zeit.woche(s.zeit), s.figuren, id, etage), tipp = teil("tipp");
    sicher.zurueck();
    fenster.style.setProperty("--abteilung", offen.farbe);
    teil("titel").textContent = "Manager in " + offen.name + woanders();
    teil("geld").textContent = "Konto: " + euro.format(s.arbeit.geld) + ", nächster Zahltag: " + euro.format(BI.kasse.lohnsumme(s.figuren)) + " Löhne";
    var arm = auswahl.length && auswahl.every(function (b) { return s.arbeit.geld < b.lohn; });
    tipp.classList.toggle("rot", !!zu || !!arm);
    tipp.textContent = zu ? "Erst müssen die offenen Löhne bezahlt sein."
      : fehlen ? "Manager bewerben sich erst ab " + BI.config.manager.abLeuten + " Leuten" + (BI.etagen.anzahl() > 1 ? " auf der Etage" : "") + ". Hier " + (fehlen === 1 ? "fehlt noch 1 Person." : "fehlen noch " + fehlen + " Leute.")
      : arm ? "Dafür muss mindestens ein Monatslohn auf dem Konto sein."
      : m ? "Wer geht, bekommt am Zahltag noch den vollen Lohn für diesen Monat." : offen === BI.config.abteilungen[0] ? "Mehr Tempo hier bringt mehr Aufträge. Kommen Sales und Finance nicht mit, gibt es Stau."
      : "Mehr Tempo hier lohnt sich, wenn sich Fälle stauen oder Marketing schneller wird.";
    teil("jetzt").hidden = !m;
    teil("eigener").textContent = teil("liste").textContent = "";
    if (m) zeile(teil("eigener"), m, "Entlassen", true, function () {
      BI.manager.entlassen(id, etage); zeigen(); geaendert(m.name + " verlässt das Büro. Der Lohn für diesen Monat wird am Zahltag noch fällig.");
    });
    teil("ueberschrift").hidden = !!fehlen;
    teil("ueberschrift").textContent = auswahl.length ? (auswahl.length === 1 ? "1 Bewerbung" : auswahl.length + " Bewerbungen") + " in dieser Woche" : m ? "Keine weiteren Bewerbungen in dieser Woche" : "Diese Woche hat sich niemand beworben";
    teil("naechste").hidden = !!fehlen;
    teil("naechste").textContent = "Neue Bewerbungen kommen nächste Woche, das dauert noch " + BI.zeit.dauerBis(s.zeit, BI.config.zeit.tageProWoche) + ".";
    auswahl.forEach(function (b) {
      zeile(teil("liste"), b, m ? "Tauschen" : "Einstellen", BI.manager.kann(b, s.figuren, s.arbeit, zu), function () {
        if (!BI.manager.einstellen(b, s.figuren, s.arbeit, s.kasse, s.zeit)) return;
        zeigen();
        if (teil("weiter").hidden) fenster.close(); else fenster.scrollTop = 0;   // gleich weiter zum nächsten freien Pult
        geaendert(b.name + " leitet jetzt " + offen.name + woanders() + ".");
      });
    });
    haus(s);
  }

  // Für das Schild an der Maus
  function beschriftung(abteilung, e, figuren) {
    var m = BI.manager.von(abteilung.id, e);
    return m ? m.name + ", " + BI.manager.typName(m) : BI.manager.fehlen(figuren, abteilung.id, e) ? "Manager, ab " + BI.config.manager.abLeuten + " Leuten in " + abteilung.name + (BI.etagen.anzahl() > 1 ? " auf dieser Etage" : "") : "Manager für " + abteilung.name + " einstellen";
  }
  // Bewirbt sich hier gerade ein Star? Wird bei jedem Bild gefragt, deshalb gemerkt.
  var gemerkt = {};
  function star(abteilung, e) {
    var s = holen(), pult = abteilung.id + e, m = BI.manager.von(abteilung.id, e), stand = [s.saat, BI.zeit.woche(s.zeit), s.figuren.length, m && m.id].join(), g = gemerkt[pult];
    if (!g || g.stand !== stand) g = gemerkt[pult] = { stand: stand, star: BI.manager.bewerber(s.saat, BI.zeit.woche(s.zeit), s.figuren, abteilung.id, e).some(function (b) { return b.star; }) };
    return g.star;
  }

  BI.managerfenster = { starten: starten, oeffnen: oeffnen, beschriftung: beschriftung, star: star };
})();
