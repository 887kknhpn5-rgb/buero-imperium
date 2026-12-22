// Das Fenster für den Manager einer Abteilung: wer gerade da ist und wer sich bewirbt. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("manager"), holen = null, geaendert = null, offen = null, gefragt = null, frageEnde = 0;
  function teil(id) { return document.getElementById("manager-" + id); }
  function neu(typ, klasse, eltern, text) { var e = document.createElement(typ); if (klasse) e.className = klasse; if (text) e.textContent = text; eltern.appendChild(e); return e; }

  // holen() gibt { figuren, arbeit, kasse, zeit, saat } zurück, geaendert(text) wird nach jeder Entscheidung gerufen.
  function starten(h, g) {
    holen = h; geaendert = g;
    teil("zu").addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("click", function (e) { if (e.target === fenster) fenster.close(); });
  }

  // Beim ersten Klick fragt der Knopf nach, erst der zweite zählt.
  function fragen(knopf) {
    clearTimeout(frageEnde);
    if (gefragt) { gefragt.textContent = gefragt.getAttribute("data-text"); gefragt.classList.remove("frage"); }
    gefragt = knopf;
    if (!knopf) return;
    knopf.textContent = "Sicher?"; knopf.classList.add("frage");
    frageEnde = setTimeout(function () { fragen(null); }, 5000);
  }

  function zeile(eltern, m, text, darf, tun) {
    var z = neu("li", "angebot" + (m.star ? " star" : ""), eltern), bild = neu("canvas", "", z), t = neu("div", "", z), k;
    bild.width = bild.height = 168; bild.setAttribute("aria-hidden", "true");
    BI.person.portraet(bild, m, offen.farbe, "gut");
    neu("h3", "", t, (m.star ? "★ " : "") + m.name + ", " + BI.manager.typName(m));
    BI.manager.vorteile(m).forEach(function (v) { neu("p", "plus", t, "+ " + v.text); });
    BI.manager.nachteile(m).forEach(function (n) { neu("p", "minus", t, "− " + n.text); });
    neu("p", "stufe", t, BI.leiste.euro.format(m.lohn) + " Lohn im Monat");
    k = neu("button", "", z, text);
    k.type = "button"; k.disabled = !darf; k.setAttribute("data-text", text); k.setAttribute("aria-label", m.name + ": " + text);
    k.addEventListener("click", function () { if (gefragt !== k) { fragen(k); return; } fragen(null); tun(); });
  }

  function oeffnen(abteilung) {
    if (fenster.open) return;
    offen = abteilung;
    zeigen();
    fenster.showModal(); fenster.scrollTop = 0;
  }

  function zeigen() {
    var s = holen(), euro = BI.leiste.euro, id = offen.id, m = BI.manager.von(id), fehlen = BI.manager.fehlen(s.figuren, id), zu = s.kasse.offen;
    var auswahl = BI.manager.bewerber(s.saat, s.kasse.monat, s.figuren, id), tipp = teil("tipp");
    fragen(null);
    fenster.style.setProperty("--abteilung", offen.farbe);
    teil("titel").textContent = "Manager in " + offen.name;
    teil("geld").textContent = "Konto: " + euro.format(s.arbeit.geld) + ", nächster Zahltag: " + euro.format(BI.kasse.lohnsumme(s.figuren)) + " Löhne";
    var arm = auswahl.length && auswahl.every(function (b) { return s.arbeit.geld < b.lohn; });
    tipp.classList.toggle("rot", !!zu || !!arm);
    tipp.textContent = zu ? "Erst müssen die offenen Löhne bezahlt sein."
      : fehlen ? "Manager bewerben sich erst ab " + BI.config.manager.abLeuten + " Leuten. Hier " + (fehlen === 1 ? "fehlt noch 1 Person." : "fehlen noch " + fehlen + " Leute.")
      : arm ? "Dafür muss mindestens ein Monatslohn auf dem Konto sein."
      : m ? "Wer geht, bekommt am Zahltag noch den vollen Lohn für diesen Monat." : offen === BI.config.abteilungen[0] ? "Mehr Tempo hier bringt mehr Aufträge. Kommen Sales und Finance nicht mit, gibt es Stau."
      : "Mehr Tempo hier lohnt sich, wenn sich Fälle stauen oder Marketing schneller wird.";
    teil("jetzt").hidden = !m;
    teil("eigener").textContent = teil("liste").textContent = "";
    if (m) zeile(teil("eigener"), m, "Entlassen", true, function () {
      BI.manager.entlassen(id); zeigen(); geaendert(m.name + " verlässt das Büro. Der Lohn für diesen Monat wird am Zahltag noch fällig.");
    });
    teil("ueberschrift").hidden = !!fehlen;
    teil("ueberschrift").textContent = auswahl.length ? "Bewerbungen, nur diesen Monat" : "Neue Bewerbungen gibt es nächsten Monat";
    auswahl.forEach(function (b) {
      zeile(teil("liste"), b, m ? "Tauschen" : "Einstellen", BI.manager.kann(b, s.figuren, s.arbeit, zu), function () {
        if (!BI.manager.einstellen(b, s.figuren, s.arbeit, s.kasse, s.zeit)) return;
        fenster.close(); geaendert(b.name + " leitet jetzt " + offen.name + ".");
      });
    });
  }

  // Für das Schild an der Maus
  function beschriftung(abteilung, figuren) {
    var m = BI.manager.von(abteilung.id);
    return m ? m.name + ", " + BI.manager.typName(m) : BI.manager.fehlen(figuren, abteilung.id) ? "Manager, ab " + BI.config.manager.abLeuten + " Leuten in " + abteilung.name : "Manager für " + abteilung.name + " einstellen";
  }
  // Bewirbt sich hier gerade ein Star? Wird bei jedem Bild gefragt, deshalb gemerkt.
  var gemerkt = {};
  function star(abteilung) {
    var s = holen(), m = BI.manager.von(abteilung.id), stand = [s.saat, s.kasse.monat, s.figuren.length, m && m.id].join(), g = gemerkt[abteilung.id];
    if (!g || g.stand !== stand) g = gemerkt[abteilung.id] = { stand: stand, star: BI.manager.bewerber(s.saat, s.kasse.monat, s.figuren, abteilung.id).some(function (b) { return b.star; }) };
    return g.star;
  }

  BI.managerfenster = { starten: starten, oeffnen: oeffnen, beschriftung: beschriftung, star: star, offen: function () { return fenster.open; } };
})();
