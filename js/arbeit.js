// Der Arbeitsablauf: Marketing gewinnt Kunden, Sales macht daraus Verträge, Finance rechnet ab. Dann kommt das Geld.
(function () {
  var kette = BI.config.abteilungen;   // die Reihenfolge in config.js ist die Reihenfolge der Arbeit

  // Jeder hat seinen eigenen Stapel: f.stapel ist die Liste mit dem Wert jedes wartenden Falls in Euro. Marketing nicht, dort entstehen die Fälle.
  function erstellen(figuren) {
    figuren.forEach(function (f) { f.stapel = nummer(f.daten.abteilung) ? neueFaelle(BI.config.arbeit.wartetAmAnfang) : []; });
    return { geld: BI.config.geld.start, fluege: [], erledigt: 0, ausgleich: 0 };
  }

  function nummer(id) { for (var i = 0; i < kette.length; i++) if (kette[i].id === id) return i; }

  // Was ein neuer Auftrag wert ist: Die Spanne gehört zum Gebäude, kleine Aufträge sind häufiger als große.
  function neuerWert() {
    var g = BI.gebaeude.auftrag(), c = BI.config.geld;
    return Math.round((g.von + (g.bis - g.von) * Math.pow(Math.random(), c.kleineHaeufiger)) / c.runden) * c.runden;
  }
  function neueFaelle(n) { var l = []; while (l.length < n) l.push(neuerWert()); return l; }
  function gross(wert) { var g = BI.gebaeude.auftrag(); return wert >= g.von + (g.bis - g.von) * BI.config.geld.grossAb; }

  function schritt(a, figuren, dt) {
    figuren.forEach(function (f) {
      if (f.zustand !== "arbeitet" || f.gespraech) return;   // unterwegs oder im Gespräch bleibt die Arbeit liegen
      var i = nummer(f.daten.abteilung), abt = kette[i];
      if (!f.fall) {
        if (f.warten <= 0 && !f.gast) return;                // erst mal Pause, dann der nächste Fall
        if (i && !f.stapel.length) { holen(a, f, figuren); return; }   // nichts zu tun: bei Kollegen aushelfen
        f.fall = { anteil: 0, wert: i ? f.stapel.shift() : neuerWert() };
      }
      f.fall.anteil += dt * BI.stimmung.tempo(f) / abt.sekundenProFall;
      if (f.fall.anteil < 1) return;
      var wert = f.fall.wert;
      f.fall = null;
      fertig(a, i, f, figuren, wert);
    });
    a.ausgleich += dt;
    if (a.ausgleich >= BI.config.arbeit.ausgleichAlle) { a.ausgleich = 0; kette.slice(1).forEach(function (abt) { ausgleichen(a, team(figuren, abt.id)); }); }
    a.fluege.forEach(function (w) {
      w.zeit += dt;
      if (w.nach && w.zeit >= BI.config.arbeit.flugDauer) { w.ziel.stapel.push(w.wert); w.fertig = true; }
      if (!w.nach && w.zeit >= BI.config.arbeit.geldDauer) w.fertig = true;
    });
    a.fluege = a.fluege.filter(function (w) { return !w.fertig; });
  }

  function team(figuren, id) { return figuren.filter(function (f) { return f.daten.abteilung === id; }); }
  function gesamt(figuren, id) { return team(figuren, id).reduce(function (s, f) { return s + f.stapel.length; }, 0); }
  // Alles, was auf dem Tisch liegt: der Fall, an dem gerade gearbeitet wird, und die wartenden.
  function aufTisch(f) { return f.fall ? [f.fall.wert].concat(f.stapel) : f.stapel; }
  function unterwegs(a, f) { return a.fluege.filter(function (w) { return w.ziel === f; }).length; }

  // Ein neuer Fall geht an den Platz mit dem kleinsten Stapel. Bei Gleichstand entscheidet der Zufall.
  function empfaenger(a, figuren, id) {
    function last(f) { return f.stapel.length + unterwegs(a, f) + (f.fall ? 0.5 : 0); }
    return team(figuren, id).map(function (f) { return { f: f, last: last(f) + Math.random() * 0.1 }; })
      .sort(function (x, y) { return x.last - y.last; })[0].f;
  }

  // Wer nichts zu tun hat, holt sich einen Fall vom vollsten Tisch der eigenen Abteilung.
  function holen(a, f, figuren) {
    if (unterwegs(a, f)) return;
    var k = team(figuren, f.daten.abteilung).filter(function (k) {
      return k !== f && (k.stapel.length > 1 || k.stapel.length && (k.fall || k.zustand !== "arbeitet"));   // den einzigen Fall behält, wer gleich selbst anfängt
    }).sort(function (x, y) { return y.stapel.length - x.stapel.length; })[0];
    if (k) abgeben(a, k, f);
  }
  function abgeben(a, k, f) {
    a.fluege.push({ wert: k.stapel.shift(), von: k.daten, nach: f.daten.abteilung, ziel: f, art: kette[nummer(f.daten.abteilung) - 1].ergebnis, betrag: 0, zeit: 0 });
  }

  // Liegt bei jemandem deutlich mehr als bei anderen, wandern Fälle zum kleinsten Stapel. So bekommen auch Neue sofort ihren Anteil.
  function ausgleichen(a, leute) {
    function last(f) { return f.stapel.length + unterwegs(a, f); }
    var sortiert = leute.slice().sort(function (x, y) { return last(x) - last(y); }), wenig = sortiert[0], viel = sortiert[sortiert.length - 1];
    if (viel.stapel.length && last(viel) - last(wenig) > 1) abgeben(a, viel, wenig);
  }

  // Weiter an die nächste Abteilung. Nach der letzten kommt das Geld.
  function fertig(a, i, f, figuren, wert) {
    var naechste = kette[i + 1], extra = BI.platz.bonus(f, wert);
    if (!naechste) { a.geld += wert; a.erledigt++; }
    a.fluege.push({ wert: wert, von: f.daten, nach: naechste ? naechste.id : null, ziel: naechste ? empfaenger(a, figuren, naechste.id) : null, art: kette[i].ergebnis, betrag: naechste ? 0 : wert + extra, extra: !naechste && extra > 0, zeit: 0 });
    a.geld += extra;
    if (naechste && extra) a.fluege.push({ von: f.daten, nach: null, art: "geld", betrag: extra, extra: true, zeit: 0 });   // Bonus vom voll ausgebauten Platz
  }

  function stau(f) { return f.stapel.length >= BI.config.arbeit.stauAb; }

  BI.arbeit = { erstellen: erstellen, schritt: schritt, stau: stau, gesamt: gesamt, aufTisch: aufTisch, neueFaelle: neueFaelle, gross: gross };
})();
