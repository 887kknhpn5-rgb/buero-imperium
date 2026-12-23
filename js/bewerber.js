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

  // Jeder weitere Schreibtisch kostet mehr, im letzten Gebäude zählt stattdessen die Etage. dazu = so viele kommen vorher noch.
  function preis(figuren, etage, dazu) { return BI.gebaeude.platzpreis(c().tischPreis + c().tischMehr * Math.max(0, figuren.length + (dazu || 0) - BI.config.mitarbeiter.length), etage || 0); }

  function nummer(abteilung) { return BI.config.abteilungen.map(function (a) { return a.id; }).indexOf(abteilung); }

  // Eine neue Person. w = Zufall, vergeben = Namen, die es schon gibt. Jede Abteilung hat eigene Namen, damit sich nicht zwei Gleiche bewerben.
  function person(w, figuren, abteilung, s, vergeben) {
    function eins(l) { return l[Math.floor(w() * l.length)]; }
    var eigene = c().namen.filter(function (n, i) { return i % BI.config.abteilungen.length === nummer(abteilung); });
    var namen = eigene.filter(function (n) { return vergeben.indexOf(n[0]) < 0; }), aus = c().aussehen;
    var name = eins(namen.length ? namen : eigene);   // sehr große Firma: Namen dürfen doppelt vorkommen
    var grundlohn = BI.config.mitarbeiter.filter(function (m) { return m.abteilung === abteilung; })[0].lohn;
    var b = { id: Math.max.apply(null, figuren.map(function (f) { return f.daten.id; })) + 1, name: name[0], abteilung: abteilung, staerke: s.id,
      haut: eins(aus.haut), haare: eins(aus.haare), frisur: eins(name[1]), oben: eins(aus.oben), hemd: eins(aus.hemd), hose: eins(aus.hose), schuhe: eins(aus.schuhe) };
    if (b.frisur === "kurz" && w() < 0.4) b.bart = true;
    if (w() < 0.3) b.brille = true;
    if (b.frisur === "kurz" && w() < 0.4) b.krawatte = eins(aus.krawatte);
    b.lohn = BI.gebaeude.lohn(grundlohn * s.lohn * (0.97 + w() * 0.06));
    return b;
  }

  // Jemand Zufälliges, ohne Auswahl und ohne Warten: nur für die Testadressen. Als Liste mit einem Eintrag.
  function liste(saat, figuren, abteilung) {
    var w = wuerfel(saat + figuren.length * 101 + nummer(abteilung) * 7919);
    return [person(w, figuren, abteilung, c().staerken[Math.floor(w() * c().staerken.length)], figuren.map(function (f) { return f.daten.name; }))];
  }

  // Wer sich heute bewirbt, hängt nur von Tag, Abteilung und Etage ab. Neu laden oder das Fenster schließen bringt also keine anderen Leute.
  function tagesSaat(saat, abteilung, tag, etage) { return saat + tag * 15013 + nummer(abteilung) * 7919 + etage * 104729 + 29; }
  // Zieht eine Stelle aus einer Liste von Wahrscheinlichkeiten. z = Zufall von 0 bis 1.
  function stelle(chancen, z) {
    var n = 0;
    while (n < chancen.length - 1 && z >= chancen[n]) z -= chancen[n++];
    return n;
  }
  // Wie viele sich zu diesem Zeitpunkt (Tag oder Woche) bewerben. saatVon(zeitpunkt) = Startwert. Nie zweimal hintereinander niemand.
  function wieViele(chancen, saatVon, jetzt) {
    function wurf(t) { return stelle(chancen, wuerfel(saatVon(t))()); }
    return wurf(jetzt) || (wurf(jetzt - 1) ? 0 : 1);
  }
  // Jede Etage hat eigene Bewerber, so wächst ein großes Gebäude nicht langsamer als ein kleines.
  // Gibt { anzahl, liste } zurück: wie viele sich heute beworben haben und wer davon noch zu haben ist.
  function heute(saat, figuren, abteilung, tag, etage) {
    var neue = figuren.filter(function (f) { return f.daten.abteilung === abteilung && String(f.daten.bewerbung).indexOf(tag + "-") === 0; }), weg = neue.filter(function (f) { return BI.etagen.von(f) === etage; }).map(function (f) { return f.daten.bewerbung; });
    // Wer heute eingestellt wurde, egal auf welcher Etage, zählt hier nicht als vergeben. Sonst bekämen die anderen Bewerber plötzlich neue Namen.
    var vergeben = figuren.filter(function (f) { return neue.indexOf(f) < 0; }).map(function (f) { return f.daten.name; }), alle;
    // Die Etagen darunter zuerst: Deren Bewerber haben ihre Namen schon, damit nicht zwei Gleiche im Haus anfangen.
    for (var e = 0; e <= etage; e++) alle = bewerbungen(saat, figuren, abteilung, tag, e, vergeben);
    return { anzahl: alle.length, liste: alle.filter(function (b) { return weg.indexOf(b.bewerbung) < 0; }) };
  }
  // Alle, die sich an einem Tag auf einer Etage beworben haben. Ihre Namen kommen zu vergeben dazu.
  function bewerbungen(saat, figuren, abteilung, tag, etage, vergeben) {
    var anzahl = wieViele(c().bewerber, function (t) { return tagesSaat(saat, abteilung, t, etage); }, tag) || (tag < c().ersteTage ? 1 : 0), start = tagesSaat(saat, abteilung, tag, etage), w = wuerfel(start + 1), staerken = c().staerken.slice(), alle = [];
    for (var i = 0; i < anzahl; i++) {
      var eigen = wuerfel(start + 101 * (i + 1)), b = person(eigen, figuren, abteilung, staerken.splice(Math.floor(w() * staerken.length), 1)[0], vergeben);
      b.raucht = eigen() < BI.config.raucher.anteil;
      b.bewerbung = tag + "-" + i;
      vergeben.push(b.name); alle.push(b);
    }
    return alle;
  }

  // Solange noch Löhne offen sind, wird niemand eingestellt.
  function kann(figuren, arbeit, lohnOffen, etage) { return !lohnOffen && arbeit.geld >= preis(figuren, etage); }

  function einstellen(figuren, arbeit, kasse, zeit, bewerber, platz) {
    var etage = BI.etagen.von({ daten: { platz: platz } });
    if (!kann(figuren, arbeit, kasse.offen, etage) || !platzFrei(figuren, bewerber.abteilung, platz)) return null;
    arbeit.geld -= preis(figuren, etage);
    bewerber.platz = platz;
    var f = BI.figuren.dazu(figuren, bewerber);
    f.monatsAnteil = BI.kasse.tageBisZahltag(zeit) / BI.kasse.tageProMonat();   // der erste Lohn gilt nur für die Tage, die jemand da ist
    return f;
  }

  // Alle Bewerbungen von heute auf einer Etage auf einmal annehmen, je Abteilung höchstens so viele, wie Plätze frei sind.
  function offene(spiel, etage) {
    return BI.config.abteilungen.map(function (a) {
      var hier = BI.etagen.auf(spiel.figuren, etage).filter(function (f) { return f.daten.abteilung === a.id; }).length;
      return { abteilung: a.id, hier: hier, noch: Math.min(BI.config.plaetzeProAbteilung - hier, heute(spiel.saat, spiel.figuren, a.id, spiel.zeit.tage, etage).liste.length) };
    }).filter(function (o) { return o.noch > 0; });
  }
  // Was der Knopf dafür zeigt: so viele Bewerber haben hier Platz, so viele davon sind bezahlbar, so viel kostet das.
  function angebot(spiel, etage) {
    var hoechstens = offene(spiel, etage).reduce(function (z, o) { return z + o.noch; }, 0), n = 0, summe = 0;
    while (n < hoechstens && summe + preis(spiel.figuren, etage, n) <= spiel.arbeit.geld) summe += preis(spiel.figuren, etage, n++);
    return { bewerbungen: hoechstens, leute: n, preis: summe };
  }
  // Zuerst dort, wo am wenigsten sitzen. Gibt zurück, wie viele neu sind.
  function annehmen(spiel, etage) {
    var l = offene(spiel, etage), neue = 0;
    while (l.length) {
      var o = l.reduce(function (x, y) { return y.hier < x.hier ? y : x; }), p = etage * BI.config.plaetzeProAbteilung;
      while (!platzFrei(spiel.figuren, o.abteilung, p)) p++;
      if (!einstellen(spiel.figuren, spiel.arbeit, spiel.kasse, spiel.zeit, heute(spiel.saat, spiel.figuren, o.abteilung, spiel.zeit.tage, etage).liste[0], p)) break;
      neue++; o.hier++;
      if (!--o.noch) l.splice(l.indexOf(o), 1);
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

  BI.bewerber = { freierPlatz: freierPlatz, preis: preis, liste: liste, heute: heute, wieViele: wieViele, stelle: stelle, kann: kann, einstellen: einstellen, angebot: angebot, annehmen: annehmen, staerke: staerke, wert: wert, pruefen: pruefen, wuerfel: wuerfel };
})();
