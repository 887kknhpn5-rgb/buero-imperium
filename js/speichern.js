// Spielstand und Einstellungen. Beides liegt nur in diesem Browser auf diesem Gerät (localStorage).
(function () {
  var SPIEL = "buero-imperium-spiel", WAHL = "buero-imperium-einstellungen", VERSION = 1;
  var aus = /[?&]test=/.test(location.search);   // Testadressen speichern nichts und überschreiben nichts
  var gesperrt = false, geht = true;

  function schreiben(name, wert) {
    try { localStorage.setItem(name, JSON.stringify(wert)); geht = true; } catch (e) { geht = false; }
    return geht;
  }
  function lesen(name) {
    try { return JSON.parse(localStorage.getItem(name)); } catch (e) { return null; }   // fehlt oder kaputt
  }

  // Nimmt den gespeicherten Wert nur, wenn er eine brauchbare Zahl ist. So schadet ein kaputter Stand nicht.
  function zahl(wert, sonst, min, max) {
    if (typeof wert !== "number" || !isFinite(wert)) return sonst;
    return Math.max(min === undefined ? -Infinity : min, Math.min(max === undefined ? Infinity : max, wert));
  }
  function ganz(wert, sonst, min, max) { return Math.floor(zahl(wert, sonst, min, max)); }

  // ---------- Spielstand ----------
  // Alles hat einen Namen oder eine id. Neue Mitarbeiter, Upgrades oder Gebäude können also später dazukommen:
  // Was im alten Stand fehlt, behält einfach seinen Startwert.
  function zielPreis() { var n = BI.gebaeude.naechstes(); return n ? n.preis : 0; }
  function feste(f) { return BI.config.mitarbeiter.indexOf(f.daten) >= 0; }   // von Anfang an dabei, steht in config.js
  function speichern(s) {
    if (aus || gesperrt || s.kasse.ende) return false;
    var wartet = {};
    Object.keys(s.arbeit.wartet).forEach(function (id) { wartet[id] = s.arbeit.wartet[id]; });
    s.arbeit.fluege.forEach(function (w) { if (w.nach) wartet[w.nach]++; });   // was gerade fliegt, liegt danach auf dem Stapel
    return schreiben(SPIEL, {
      version: VERSION,
      zeit: { tage: s.zeit.tage, anteil: s.zeit.anteil, schnell: s.zeit.schnell },
      arbeit: { geld: s.arbeit.geld, erledigt: s.arbeit.erledigt, wartet: wartet },
      kasse: { offen: s.kasse.offen, zielErreicht: s.kasse.zielErreicht, ziel: zielPreis(), letzterMonat: s.kasse.letzterMonat, monat: s.kasse.monat, einnahmen: s.kasse.einnahmen },
      gebaeude: BI.gebaeude.jetzt().id,
      upgrades: BI.upgrades.stand(),
      plaetze: BI.platz.stand(),
      saat: s.saat,
      mitarbeiter: s.figuren.map(function (f) {
        return { id: f.daten.id, daten: feste(f) ? undefined : f.daten, monatsAnteil: f.monatsAnteil, lohn: f.lohn, erhoehungen: f.erhoehungen, zufriedenheit: f.zufriedenheit, gestresst: f.gestresst,
          gespraechWoche: f.gespraechWoche, verfliegt: f.verfliegt, fall: f.fall ? f.fall.anteil : null };
      })
    });
  }

  // Früher galten Stühle, Tische und Lampen für alle. Ein alter Stand behält sie: Jeder besetzte Platz bekommt die gekaufte Stufe.
  var ALT = { stuehle: "stuhl", tische: "tisch", lampen: "lampe" };
  function umziehen(upgrades, figuren) {
    var plaetze = {}, etwas = false;
    Object.keys(ALT).forEach(function (alt) {
      var stufe = ganz(upgrades[alt], 0, 0, 3);
      if (!stufe) return;
      etwas = true;
      figuren.forEach(function (f) { var k = f.daten.abteilung + "-" + f.daten.platz; (plaetze[k] = plaetze[k] || {})[ALT[alt]] = stufe; });
    });
    BI.platz.setzen(plaetze);
    return etwas;
  }

  // Trägt den gespeicherten Stand ein. false = es gibt keinen brauchbaren, also neues Spiel.
  function laden(s) {
    var d = aus ? null : lesen(SPIEL);
    if (!d || typeof d !== "object" || !(d.version <= VERSION) || !d.zeit || !d.arbeit || !d.kasse) return false;
    BI.gebaeude.setzen(d.gebaeude);   // zuerst, davon hängt ab, wie viele Plätze es gibt
    s.zeit.tage = ganz(d.zeit.tage, 0, 0); s.zeit.anteil = zahl(d.zeit.anteil, 0, 0, 0.999); s.zeit.schnell = d.zeit.schnell === true;
    s.arbeit.geld = Math.round(zahl(d.arbeit.geld, s.arbeit.geld)); s.arbeit.erledigt = ganz(d.arbeit.erledigt, 0, 0);
    Object.keys(s.arbeit.wartet).forEach(function (id) { s.arbeit.wartet[id] = ganz((d.arbeit.wartet || {})[id], s.arbeit.wartet[id], 0); });
    s.kasse.offen = zahl(d.kasse.offen, 0, 0); s.kasse.zielErreicht = d.kasse.zielErreicht === true && d.kasse.ziel === zielPreis();   // ein neues Ziel gilt wieder
    var lm = d.kasse.letzterMonat;
    if (lm && lm.nummer > 0) s.kasse.letzterMonat = { nummer: ganz(lm.nummer, 1, 1), einnahmen: zahl(lm.einnahmen, 0), loehne: zahl(lm.loehne, 0) };
    s.kasse.monat = ganz(d.kasse.monat, 1, 1); s.kasse.einnahmen = zahl(d.kasse.einnahmen, 0);
    BI.upgrades.setzen(d.upgrades || {});
    BI.platz.setzen(d.plaetze);
    s.saat = ganz(d.saat, s.saat, 0);
    (Array.isArray(d.mitarbeiter) ? d.mitarbeiter : []).forEach(function (m) {
      var f = m && s.figuren.filter(function (k) { return k.daten.id === m.id; })[0];
      var daten = m && !f && BI.bewerber.pruefen(m.daten, s.figuren);   // wen du eingestellt hast
      if (daten) f = BI.figuren.dazu(s.figuren, daten);
      if (!f) return;
      f.monatsAnteil = zahl(m.monatsAnteil, 1, 0, 1);
      f.lohn = Math.round(zahl(m.lohn, f.lohn, 0)); f.erhoehungen = ganz(m.erhoehungen, 0, 0, BI.config.chef.erhoehung.hoechstens);
      f.zufriedenheit = zahl(m.zufriedenheit, f.zufriedenheit, 0, 100); f.gestresst = m.gestresst === true;
      f.gespraechWoche = ganz(m.gespraechWoche, 0, 0); f.verfliegt = zahl(m.verfliegt, 0, 0, 100);
      if (m.fall !== null) f.fall = { anteil: zahl(m.fall, 0, 0, 0.99) };
      BI.figuren.hinsetzen(f);
    });
    s.umgezogen = !d.plaetze && umziehen(d.upgrades || {}, s.figuren);
    return true;
  }

  // Danach muss die Seite neu geladen werden. Bis dahin wird nichts mehr gespeichert.
  function neuesSpiel() {
    gesperrt = true;
    if (!aus) try { localStorage.removeItem(SPIEL); } catch (e) { /* dann war auch nichts gespeichert */ }
  }

  // ---------- Einstellungen: bleiben auch bei einem neuen Spiel ----------
  function wahlLesen() { var w = lesen(WAHL); return w && typeof w === "object" ? w : {}; }
  function wahlSchreiben(w) { schreiben(WAHL, w); }

  BI.speichern = { speichern: speichern, laden: laden, neuesSpiel: neuesSpiel, wahlLesen: wahlLesen, wahlSchreiben: wahlSchreiben,
    zustand: function () { return aus ? "test" : geht ? "gut" : "fehler"; } };
})();
