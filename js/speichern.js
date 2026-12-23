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

  // Per Doppelklick geöffnet (file:) gibt Chrome der Seite manchmal einen leeren Speicher, obwohl der Spielstand noch da ist.
  // Beim nächsten Laden ist er wieder da. Deshalb erst ein paar Mal neu laden, bevor ein neues Spiel beginnt. window.name zählt mit.
  (function () {
    var runde = /^laden[1-4]$/.test(window.name) ? +window.name.slice(5) : 0, leer = false;
    try { leer = localStorage.getItem(SPIEL) === null; } catch (e) { /* Speicher ist abgeschaltet */ }
    if (location.protocol === "file:" && !aus && leer && runde < 4) {
      gesperrt = true;
      window.name = "laden" + (runde + 1);
      document.documentElement.style.visibility = "hidden";
      location.reload();
    } else if (runde) window.name = "";
  })();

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
    function stapel(f) { return f.stapel.concat(s.arbeit.fluege.filter(function (w) { return w.ziel === f; }).map(function (w) { return w.wert; })); }   // was gerade fliegt, liegt danach auf dem Stapel
    return schreiben(SPIEL, {
      version: VERSION,
      zeit: { tage: s.zeit.tage, anteil: s.zeit.anteil, schnell: s.zeit.schnell },
      arbeit: { geld: s.arbeit.geld, erledigt: s.arbeit.erledigt },
      kasse: { offen: s.kasse.offen, zielErreicht: s.kasse.zielErreicht, ziel: zielPreis(), letzterMonat: s.kasse.letzterMonat, monat: s.kasse.monat, einnahmen: s.kasse.einnahmen },
      gebaeude: BI.gebaeude.jetzt().id,
      offline: BI.offline.stand(s.zeit),
      upgrades: BI.upgrades.stand(),
      plaetze: BI.platz.stand(),
      manager: BI.manager.stand(),
      statistik: BI.statistik.stand(),
      durchgang: BI.durchgang.stand(),
      rushhour: BI.rushhour.stand(),
      paket: BI.paket.stand(),
      saat: s.saat,
      mitarbeiter: s.figuren.map(function (f) {
        return { id: f.daten.id, daten: feste(f) ? undefined : f.daten, monatsAnteil: f.monatsAnteil, lohn: f.lohn, erhoehungen: f.erhoehungen, zufriedenheit: f.zufriedenheit, gestresst: f.gestresst,
          gespraechWoche: f.gespraechWoche, raucherWoche: f.raucherWoche, verfliegt: f.verfliegt, druck: f.druck, fall: f.fall ? f.fall.anteil : null, wert: f.fall ? f.fall.wert : undefined, stapel: stapel(f) };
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

  // Früher gab es pro Abteilung nur einen Stapel. Der wird reihum auf alle Tische verteilt.
  function verteilen(wartet, figuren) {
    BI.config.abteilungen.slice(1).forEach(function (a) {
      var team = figuren.filter(function (f) { return f.daten.abteilung === a.id; }), n = ganz(wartet[a.id], 0, 0, 999);
      team.forEach(function (f, i) { f.stapel = BI.arbeit.neueFaelle(Math.floor(n / team.length) + (i < n % team.length ? 1 : 0)); });
    });
  }

  function wert(w) { return Math.round(zahl(w, 0, 0, 1e6 * BI.durchgang.faktor())) || BI.arbeit.neueFaelle(1)[0]; }   // unbekannt: neu auswürfeln

  // Trägt den gespeicherten Stand ein. false = es gibt keinen brauchbaren, also neues Spiel.
  function laden(s) {
    var d = aus ? null : lesen(SPIEL);
    if (!d || typeof d !== "object" || !(d.version <= VERSION) || !d.zeit || !d.arbeit || !d.kasse) return false;
    BI.gebaeude.setzen(d.gebaeude);   // zuerst, davon hängt ab, wie viele Plätze es gibt
    s.zeit.tage = ganz(d.zeit.tage, 0, 0); s.zeit.anteil = zahl(d.zeit.anteil, 0, 0, 0.999); s.zeit.schnell = d.zeit.schnell === true;
    s.arbeit.geld = Math.round(zahl(d.arbeit.geld, s.arbeit.geld)); s.arbeit.erledigt = ganz(d.arbeit.erledigt, 0, 0);
    s.kasse.offen = zahl(d.kasse.offen, 0, 0); s.kasse.zielErreicht = d.kasse.zielErreicht === true && d.kasse.ziel === zielPreis();   // ein neues Ziel gilt wieder
    var lm = d.kasse.letzterMonat;
    if (lm && lm.nummer > 0) s.kasse.letzterMonat = { nummer: ganz(lm.nummer, 1, 1), einnahmen: zahl(lm.einnahmen, 0), loehne: zahl(lm.loehne, 0) };
    s.kasse.monat = ganz(d.kasse.monat, 1, 1); s.kasse.einnahmen = zahl(d.kasse.einnahmen, 0);
    BI.upgrades.setzen(d.upgrades || {});
    BI.offline.setzen(d.offline);
    BI.platz.setzen(d.plaetze);
    BI.manager.setzen(d.manager);
    BI.statistik.setzen(d.statistik, s.zeit.tage);
    BI.rushhour.setzen(d.rushhour, s.zeit);
    BI.paket.setzen(d.paket);
    s.saat = ganz(d.saat, s.saat, 0);
    (Array.isArray(d.mitarbeiter) ? d.mitarbeiter : []).forEach(function (m) {
      var f = m && s.figuren.filter(function (k) { return k.daten.id === m.id; })[0];
      var daten = m && !f && BI.bewerber.pruefen(m.daten, s.figuren);   // wen du eingestellt hast
      if (daten) f = BI.figuren.dazu(s.figuren, daten);
      if (!f) return;
      f.monatsAnteil = zahl(m.monatsAnteil, 1, 0, 1);
      f.lohn = Math.round(zahl(m.lohn, f.lohn, 0)); f.erhoehungen = ganz(m.erhoehungen, 0, 0, BI.config.chef.erhoehung.hoechstens);
      f.zufriedenheit = zahl(m.zufriedenheit, f.zufriedenheit, 0, 100); f.gestresst = m.gestresst === true;
      f.gespraechWoche = ganz(m.gespraechWoche, 0, 0); f.raucherWoche = ganz(m.raucherWoche, 0, 0); f.verfliegt = zahl(m.verfliegt, 0, 0, 100); f.druck = zahl(m.druck, 0, 0, 100);
      f.stapel = f.daten.abteilung === BI.config.abteilungen[0].id || !Array.isArray(m.stapel) ? [] : m.stapel.slice(0, 999).map(wert);
      if (m.fall !== null) f.fall = { anteil: zahl(m.fall, 0, 0, 0.99), wert: wert(m.wert) };
      BI.figuren.hinsetzen(f);
    });
    if (d.arbeit.wartet) verteilen(d.arbeit.wartet, s.figuren);
    s.umgezogen = !d.plaetze && umziehen(d.upgrades || {}, s.figuren);
    return true;
  }

  // Der Durchgang (New Game+) wird schon vor allem anderen gebraucht. Testadressen speichern nichts und merken ihn sich nur, solange der Tab offen ist.
  var ZETTEL = "durchgang:" + (/[?&]test=(\w+)/.exec(location.search) || [])[1] + ":";
  function durchgangLesen() {
    if (!aus) { var d = lesen(SPIEL); return d && d.version <= VERSION ? d.durchgang : null; }
    try { return window.name.indexOf(ZETTEL) === 0 ? JSON.parse(window.name.slice(ZETTEL.length)) : null; } catch (e) { return null; }
  }
  // Ersetzt den alten Stand durch einen, in dem nur der Durchgang steht. Danach muss die Seite neu geladen werden.
  function neuerDurchgang(d) {
    if (aus) window.name = ZETTEL + JSON.stringify(d);
    else if (!schreiben(SPIEL, { version: VERSION, durchgang: d })) return false;
    gesperrt = true;
    return true;
  }
  // Nach einer Pleite: Boni und Durchgang bleiben, der Rest fängt neu an.
  function nochmal() { if (BI.durchgang.nr() > 1) neuerDurchgang(BI.durchgang.stand()); else neuesSpiel(); }

  // Danach muss die Seite neu geladen werden. Bis dahin wird nichts mehr gespeichert.
  function neuesSpiel() {
    gesperrt = true;
    if (aus) window.name = "";
    if (!aus) schreiben(SPIEL, "neu");   // überschreibt den alten Stand. Gar nichts hieße: vielleicht nur nicht lesbar (siehe oben)
  }

  // ---------- Einstellungen: bleiben auch bei einem neuen Spiel ----------
  function wahlLesen() { var w = lesen(WAHL); return w && typeof w === "object" ? w : {}; }
  function wahlSchreiben(w) { if (!aus) schreiben(WAHL, w); }

  BI.speichern = { speichern: speichern, laden: laden, neuesSpiel: neuesSpiel, nochmal: nochmal, durchgangLesen: durchgangLesen, neuerDurchgang: neuerDurchgang, wahlLesen: wahlLesen, wahlSchreiben: wahlSchreiben,
    zustand: function () { return aus ? "test" : geht ? "gut" : "fehler"; } };
})();
