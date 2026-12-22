// Einstellen: freie Plätze, was der nächste kostet und wer sich darauf bewirbt. Alle Zahlen stehen in config.js.
(function () {
  function c() { return BI.config.einstellen; }

  // Zufall mit festem Startwert: Fenster zu und wieder auf (oder neu laden) zeigt dieselben Bewerber.
  function wuerfel(saat) {
    return function () {
      saat = (saat + 0x6D2B79F5) | 0;
      var t = Math.imul(saat ^ (saat >>> 15), 1 | saat);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Der erste freie Platz einer Abteilung, null = voll besetzt.
  function freierPlatz(figuren, abteilung) {
    for (var n = 0; n < BI.gebaeude.proAbteilung(); n++) if (platzFrei(figuren, abteilung, n)) return n;
    return null;
  }
  function platzFrei(figuren, abteilung, n) { return !figuren.some(function (f) { return f.daten.abteilung === abteilung && f.daten.platz === n; }); }

  // Jeder weitere Schreibtisch kostet mehr. dazu = so viele kommen vorher noch.
  function preis(figuren, dazu) { return BI.gebaeude.platzpreis(c().tischPreis + c().tischMehr * Math.max(0, figuren.length + (dazu || 0) - BI.config.mitarbeiter.length)); }

  // Drei Bewerber mit verschiedenen Stärken. Nach jeder Einstellung kommen neue.
  function liste(saat, figuren, abteilung) {
    var nr = BI.config.abteilungen.map(function (a) { return a.id; }).indexOf(abteilung);
    var w = wuerfel(saat + figuren.length * 101 + nr * 7919);
    function eins(l) { return l[Math.floor(w() * l.length)]; }
    function ziehen(l) { return l.splice(Math.floor(w() * l.length), 1)[0]; }
    var belegt = figuren.map(function (f) { return f.daten.name; });
    var namen = c().namen.filter(function (n) { return belegt.indexOf(n[0]) < 0; }), staerken = c().staerken.slice();
    if (namen.length < c().bewerber) namen = c().namen.slice();   // sehr große Firma: Namen dürfen doppelt vorkommen
    var grundlohn = BI.config.mitarbeiter.filter(function (m) { return m.abteilung === abteilung; })[0].lohn;
    var id = Math.max.apply(null, figuren.map(function (f) { return f.daten.id; })) + 1, aus = c().aussehen, fertig = [];
    while (fertig.length < c().bewerber) {
      var name = ziehen(namen), s = ziehen(staerken);
      var b = { id: id, name: name[0], abteilung: abteilung, staerke: s.id, haut: eins(aus.haut), haare: eins(aus.haare), frisur: eins(name[1]),
        oben: eins(aus.oben), hemd: eins(aus.hemd), hose: eins(aus.hose), schuhe: eins(aus.schuhe) };
      if (b.frisur === "kurz" && w() < 0.4) b.bart = true;
      if (w() < 0.3) b.brille = true;
      if (b.frisur === "kurz" && w() < 0.4) b.krawatte = eins(aus.krawatte);
      b.lohn = BI.gebaeude.lohn(grundlohn * s.lohn * (0.97 + w() * 0.06));
      fertig.push(b);
    }
    return fertig;
  }

  // Solange noch Löhne offen sind, wird niemand eingestellt.
  function kann(figuren, arbeit, lohnOffen) { return !lohnOffen && arbeit.geld >= preis(figuren); }

  function einstellen(figuren, arbeit, kasse, zeit, bewerber, platz) {
    if (!kann(figuren, arbeit, kasse.offen) || !platzFrei(figuren, bewerber.abteilung, platz)) return null;
    arbeit.geld -= preis(figuren);
    bewerber.platz = platz;
    var f = BI.figuren.dazu(figuren, bewerber);
    f.monatsAnteil = BI.kasse.tageBisZahltag(zeit) / BI.kasse.tageProMonat();   // der erste Lohn gilt nur für die Tage, die jemand da ist
    return f;
  }

  // Mehrere auf einmal: wie viele freie Plätze einer Etage das Konto gerade hergibt und was sie zusammen kosten.
  function etagenAngebot(figuren, arbeit, etage) {
    var frei = BI.config.abteilungen.length * BI.config.plaetzeProAbteilung - BI.etagen.auf(figuren, etage).length, n = 0, summe = 0;
    while (n < frei && summe + preis(figuren, n) <= arbeit.geld) summe += preis(figuren, n++);
    return { plaetze: n, preis: summe };
  }
  // Immer dort zuerst, wo auf der Etage am wenigsten sitzen. Es kommt jeweils der erste Bewerber. Gibt zurück, wie viele neu sind.
  function etageBesetzen(spiel, etage) {
    var n = etagenAngebot(spiel.figuren, spiel.arbeit, etage).plaetze, neue = 0, erster = etage * BI.config.plaetzeProAbteilung;
    function hier(a) { return BI.etagen.auf(spiel.figuren, etage).filter(function (f) { return f.daten.abteilung === a.id; }).length; }
    while (neue < n) {
      var a = BI.config.abteilungen.slice().sort(function (x, y) { return hier(x) - hier(y); })[0], p = erster;
      while (!platzFrei(spiel.figuren, a.id, p)) p++;
      if (!einstellen(spiel.figuren, spiel.arbeit, spiel.kasse, spiel.zeit, liste(spiel.saat, spiel.figuren, a.id)[0], p)) break;
      neue++;
    }
    return neue;
  }

  function staerke(f) { return c().staerken.filter(function (s) { return s.id === f.daten.staerke; })[0] || null; }
  // Wirkung einer Stärke, 1 = wie alle anderen.
  function wert(f, art) { var s = staerke(f); return s && s[art] || 1; }

  // Prüft gespeicherte Daten. null = unbrauchbar.
  function pruefen(d, figuren) {
    if (!d || typeof d !== "object" || typeof d.name !== "string" || !d.name || typeof d.id !== "number" || !(d.lohn > 0)) return null;
    if (!BI.config.abteilungen.some(function (a) { return a.id === d.abteilung; })) return null;
    if (!(d.platz >= 0 && d.platz < BI.gebaeude.proAbteilung() && d.platz % 1 === 0) || !platzFrei(figuren, d.abteilung, d.platz)) return null;
    if (["lang", "kurz", "dutt"].indexOf(d.frisur) < 0) return null;
    var farben = ["haut", "haare", "oben", "hemd", "hose", "schuhe"].concat(d.krawatte ? "krawatte" : []);
    return farben.every(function (k) { return /^#[0-9a-f]{6}$/i.test(d[k]); }) ? d : null;
  }

  BI.bewerber = { freierPlatz: freierPlatz, preis: preis, liste: liste, kann: kann, einstellen: einstellen, etagenAngebot: etagenAngebot, etageBesetzen: etageBesetzen, staerke: staerke, wert: wert, pruefen: pruefen, wuerfel: wuerfel };
})();
