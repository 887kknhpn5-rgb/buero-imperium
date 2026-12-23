// Manager: auf jeder Etage höchstens einer pro Abteilung, er wirkt nur dort, mit einem starken Vorteil und einem Nachteil. Alle Zahlen stehen in config.js.
(function () {
  var stand = {};   // { "marketing-0": { id, typen, star, guete, name, lohn, anteil, Aussehen ... } } mit der Etage dahinter (0 = Etage 1), fehlt = kein Manager
  var rest = 0;     // Lohn von Managern, die du in diesem Monat entlassen hast. Wird am Zahltag noch fällig.
  function c() { return BI.config.manager; }
  function typ(id) { return c().typen.filter(function (t) { return t.id === id; })[0]; }
  function schluessel(abteilung, etage) { return abteilung + "-" + etage; }
  function von(abteilung, etage) { return stand[schluessel(abteilung, etage)] || null; }
  function alle() { return Object.keys(stand).map(function (id) { return stand[id]; }); }

  // ---------- Wirkung ----------
  function guete(m) { return c().guete.filter(function (g) { return g.id === m.guete; })[0] || c().guete.filter(function (g) { return g.id === "normal"; })[0]; }
  // Der Vorteil eines Typs, je nachdem wie gut der Manager ist. Wird bei jedem Bild oft gebraucht, deshalb gemerkt.
  var fertigeVorteile = {};
  function vorteil(id, g) {
    function staerker(v) {
      var w = 1 + (v.wert - 1) * g.vorteil;
      return { art: v.art, wert: w, text: v.text.replace("#", Math.round(Math.abs(w - 1) * 100) + "\u00a0%") };
    }
    var k = id + "-" + g.id, v = typ(id).vorteil;
    if (!fertigeVorteile[k]) {
      var e = fertigeVorteile[k] = staerker(v);
      if (v.dazu) { e.dazu = staerker(v.dazu); e.text += ", " + e.dazu.text; }
    }
    return fertigeVorteile[k];
  }
  function vorteile(m) { return m.typen.map(function (id) { return vorteil(id, guete(m)); }); }
  function nachteile(m) { return m.star ? [] : m.typen.map(function (id) { return typ(id).nachteil; }); }
  // Wirkung auf eine Person, 1 = keine.
  function wert(f, art) {
    var m = von(f.daten.abteilung, BI.etagen.von(f));
    return !m ? 1 : vorteile(m).concat(nachteile(m)).reduce(function (w, e) { return [e, e.dazu].reduce(function (x, d) { return d && d.art === art ? x * d.wert : x; }, w); }, 1);
  }
  // Der Monatslohn einer Person mit dem, was der Manager hier ausmacht. lohn = statt ihres jetzigen, zum Beispiel nach einer Erhöhung.
  function teamlohn(f, lohn) { return Math.round((lohn || f.lohn) * wert(f, "teamlohn")); }
  // Ein Teil der Ausstattung zu dem Preis, den der Manager dieser Person aushandelt.
  function angebot(f, teil) {
    var rabatt = wert(f, "ausstattung");
    if (rabatt === 1) return teil;
    return { id: teil.id, name: teil.name, wirkung: teil.wirkung, stufen: teil.stufen.map(function (s) { return { name: s.name, wert: s.wert, preis: Math.round(s.preis * rabatt / 10) * 10 }; }) };
  }
  function typName(m) { return m.star ? "Star-Manager" : typ(m.typen[0]).name; }

  // ---------- Bewerbung ----------
  function leute(figuren, abteilung, etage) { return figuren.filter(function (f) { return f.daten.abteilung === abteilung && BI.etagen.von(f) === etage; }).length; }
  function fehlen(figuren, abteilung, etage) { return Math.max(0, c().abLeuten - leute(figuren, abteilung, etage)); }   // so viele Leute noch bis zur ersten Bewerbung

  // Alle Pulte im Gebäude, Etage für Etage: { abt, etage }
  function pulte() {
    var l = [];
    for (var e = 0; e < BI.etagen.anzahl(); e++) BI.config.abteilungen.forEach(function (a) { l.push({ abt: a, etage: e }); });
    return l;
  }
  // Hier könnte ein Manager stehen, es ist aber noch keiner da.
  function unbesetzt(figuren) { return pulte().filter(function (p) { return !von(p.abt.id, p.etage) && !fehlen(figuren, p.abt.id, p.etage); }); }

  // Jede Abteilung hat ihre eigenen Namen, und in einer Woche bekommt jede Etage andere. Wer schon hier arbeitet, wird übersprungen.
  function namen(nr) {
    var l = [];
    c().nachnamen.forEach(function (n) { l.push("Frau " + n, "Herr " + n); });
    return l.filter(function (n, i) { return i % BI.config.abteilungen.length === nr; });
  }

  function lohnFuer(m, abteilung) {   // ohne Verhandlungsglück
    var grund = BI.config.mitarbeiter.filter(function (k) { return k.abteilung === abteilung; })[0].lohn;
    return BI.gebaeude.managerlohn(grund * (m.star ? c().starLohn : typ(m.typen[0]).lohn * guete(m).lohn));
  }

  // Jede Woche bewerben sich neue, mal mehr, mal weniger, mal niemand. Gleiche Woche = gleiche Bewerber, auch nach dem Neuladen.
  function liste(saat, woche, abteilung, etage) {
    var nr = BI.config.abteilungen.map(function (a) { return a.id; }).indexOf(abteilung), abt = BI.config.abteilungen[nr];
    function start(t) { return saat + t * 6151 + nr * 7919 + etage * 104729 + 17; }
    var anzahl = BI.bewerber.wieViele(c().bewerber, function (t) { return start(t) + 1; }, woche), hoechstens = c().bewerber.length - 1;
    var w = BI.bewerber.wuerfel(start(woche)), aus = BI.config.einstellen.aussehen, fertig = [];
    function eins(l) { return l[Math.floor(w() * l.length)]; }
    function ziehen(l) { return l.splice(Math.floor(w() * l.length), 1)[0]; }
    var typen = c().typen.map(function (t) { return t.id; }), alleNamen = namen(nr), proWoche = BI.etagen.anzahl() * hoechstens;
    var anfang = Math.floor(BI.bewerber.wuerfel(saat + woche * 6151 + nr * 7919 + 5)() * alleNamen.length);
    function name(id) {
      var i = etage * hoechstens + fertig.length, versuch = 0;
      function n() { return alleNamen[(anfang + i) % alleNamen.length]; }
      while (versuch++ < alleNamen.length && alle().some(function (m) { return m.name === n() && m.id !== id; })) i = i < proWoche ? proWoche + i : i + 1;
      return n();
    }
    while (fertig.length < anzahl) {
      var id = "w" + woche + "-" + abteilung + "-" + fertig.length + (etage ? "-" + etage : ""), wer = name(id);
      var art = ziehen(typen), star = w() < c().starChance / BI.etagen.anzahl();   // mehr Etagen, mehr Bewerber: Stars bleiben trotzdem selten
      var wieGut = c().guete[BI.bewerber.stelle(c().guete.map(function (g) { return g.chance; }), w())].id;
      var zweite = eins(c().typen.filter(function (t) { return t.id !== art; })).id;
      var b = { id: id, typen: star ? [art, zweite] : [art], star: star, guete: star ? "normal" : wieGut, name: wer, abteilung: abteilung, etage: etage,
        haut: eins(aus.haut), haare: eins(aus.haare), frisur: eins(wer.indexOf("Frau") ? ["kurz"] : ["lang", "dutt", "kurz"]), oben: "#2b3442", hemd: "#ffffff", hose: "#222b36", schuhe: "#1d1a1a", krawatte: star ? "#e0a02a" : abt.farbe };
      if (!wer.indexOf("Herr") && w() < 0.4) b.bart = true;
      if (w() < 0.4) b.brille = true;
      b.lohn = Math.round(lohnFuer(b, abteilung) * (0.95 + w() * 0.1) / 50) * 50;   // im größeren Gebäude teurer, wer schon da ist, behält seinen Lohn
      fertig.push(b);
    }
    return fertig;
  }
  // Wer sich gerade bewirbt. Dein eigener Manager steht nicht noch einmal in der Liste.
  function bewerber(saat, woche, figuren, abteilung, etage) {
    var m = von(abteilung, etage);
    return fehlen(figuren, abteilung, etage) ? [] : liste(saat, woche, abteilung, etage).filter(function (b) { return !m || b.id !== m.id; });
  }
  function ort(etage) { return BI.etagen.anzahl() > 1 ? " (" + BI.etagen.name(etage) + ")" : ""; }
  function stars(saat, woche, figuren) {
    return pulte().filter(function (p) { return bewerber(saat, woche, figuren, p.abt.id, p.etage).some(function (b) { return b.star; }); })
      .map(function (p) { return p.abt.name + ort(p.etage); });
  }

  // Ein Monatslohn muss auf dem Konto sein, sonst führt der Manager direkt in die Pleite.
  function kann(b, figuren, arbeit, lohnOffen) { return !lohnOffen && !fehlen(figuren, b.abteilung, b.etage) && arbeit.geld >= b.lohn; }
  function einstellen(b, figuren, arbeit, kasse, zeit) {
    if (!kann(b, figuren, arbeit, kasse.offen)) return false;
    entlassen(b.abteilung, b.etage);
    b.anteil = BI.kasse.tageBisZahltag(zeit) / BI.kasse.tageProMonat();   // der erste Lohn gilt nur für die Tage bis zum Zahltag
    stand[schluessel(b.abteilung, b.etage)] = beleben(b);
    return true;
  }
  // Geht sofort, aber der volle Lohn für diesen Monat wird am Zahltag noch fällig.
  function entlassen(abteilung, etage) {
    var m = von(abteilung, etage);
    if (!m) return;
    rest += m.lohn;
    delete stand[schluessel(abteilung, etage)];
  }

  // ---------- Lohn ----------
  function lohnsumme() { return alle().reduce(function (s, m) { return s + m.lohn; }, 0); }                              // im ganzen Monat
  function faellig() { return alle().reduce(function (s, m) { return s + Math.round(m.lohn * m.anteil); }, rest); }     // am nächsten Zahltag
  function neuerMonat() { rest = 0; alle().forEach(function (m) { m.anteil = 1; }); }

  // ---------- Was sie im Büro tun: ab und zu ein Spruch oder ein Blick aufs Handy ----------
  function zufall(min, max) { return min + Math.random() * (max - min); }
  function beleben(m) { m.leben = { takt: zufall(0, 9), warten: zufall(1, 3), spruch: "", zeit: 0, geste: "", gesteZeit: 0 }; return m; }
  function schritt(dt) {
    alle().forEach(function (m) {
      var l = m.leben;
      l.takt += dt;
      if (l.spruch) { l.zeit += dt; if (l.zeit > BI.config.figuren.satzDauer) l.spruch = ""; return; }
      if (l.geste) { l.gesteZeit += dt; if (l.gesteZeit >= BI.config.gesten[l.geste]) l.geste = ""; return; }
      l.warten -= dt;
      if (l.warten > 0) return;
      l.warten = zufall(c().spruchAlle[0], c().spruchAlle[1]) / 2;
      if (l.redet) { l.geste = Math.random() < 0.6 ? "handy" : "denken"; l.gesteZeit = 0; }
      else { var s = m.star ? c().starSprueche : typ(m.typen[0]).sprueche; l.spruch = s[Math.floor(Math.random() * s.length)]; l.zeit = 0; }
      l.redet = !l.redet;
    });
  }

  // ---------- Spielstand ----------
  var FELDER = ["id", "typen", "star", "guete", "name", "abteilung", "haut", "haare", "frisur", "oben", "hemd", "hose", "schuhe", "krawatte", "bart", "brille", "lohn", "anteil"];
  function kopie() {
    var k = {};
    Object.keys(stand).forEach(function (id) { k[id] = {}; FELDER.forEach(function (n) { k[id][n] = stand[id][n]; }); });
    return { rest: rest, wer: k };
  }
  function brauchbar(m, abteilung) {
    return !!m && typeof m === "object" && m.abteilung === abteilung && typeof m.id === "string" && typeof m.name === "string" && !!m.name && m.lohn > 0 && isFinite(m.lohn) &&
      Array.isArray(m.typen) && m.typen.length === (m.star ? 2 : 1) && m.typen.every(typ) && ["lang", "kurz", "dutt"].indexOf(m.frisur) >= 0 &&
      ["haut", "haare", "oben", "hemd", "hose", "schuhe", "krawatte"].every(function (n) { return /^#[0-9a-f]{6}$/i.test(m[n]); });
  }
  // Alte Spielstände haben noch keine Manager, dann bleibt alles leer. Oder einen pro Abteilung für das ganze Haus:
  // Der leitet jetzt Etage 1 und verlangt nicht mehr als ein neuer, weil er nur noch für diese Etage da ist.
  function setzen(neu) {
    stand = {}; rest = neu && neu.rest > 0 && isFinite(neu.rest) ? Math.round(neu.rest) : 0;
    pulte().forEach(function (p) {
      var wer = neu && neu.wer || {}, id = p.abt.id, k = schluessel(id, p.etage), alt = !wer[k] && !p.etage, m = alt ? wer[id] : wer[k];
      if (!brauchbar(m, id)) return;
      if (alt) m.lohn = Math.min(m.lohn, lohnFuer(m, id));
      m.etage = p.etage;
      stand[k] = beleben(m);
      m.anteil = m.anteil >= 0 && m.anteil <= 1 ? m.anteil : 1;
    });
  }

  BI.manager = { von: von, wert: wert, teamlohn: teamlohn, angebot: angebot, vorteile: vorteile, nachteile: nachteile, typName: typName, guete: guete, fehlen: fehlen, pulte: pulte, unbesetzt: unbesetzt, bewerber: bewerber, stars: stars,
    kann: kann, einstellen: einstellen, entlassen: entlassen, lohnsumme: lohnsumme, faellig: faellig, neuerMonat: neuerMonat, schritt: schritt, stand: kopie, setzen: setzen };
})();
