// Manager: höchstens einer pro Abteilung, mit einem starken Vorteil und einem Nachteil. Alle Zahlen stehen in config.js.
(function () {
  var stand = {};   // { marketing: { id, typen, star, name, lohn, anteil, Aussehen ... } }, fehlt = kein Manager
  var rest = 0;     // Lohn von Managern, die du in diesem Monat entlassen hast. Wird am Zahltag noch fällig.
  function c() { return BI.config.manager; }
  function typ(id) { return c().typen.filter(function (t) { return t.id === id; })[0]; }
  function von(abteilung) { return stand[abteilung] || null; }
  function alle() { return Object.keys(stand).map(function (id) { return stand[id]; }); }

  // ---------- Wirkung ----------
  function vorteile(m) { return m.typen.map(function (id) { return typ(id).vorteil; }); }
  function nachteile(m) { return m.star ? [] : m.typen.map(function (id) { return typ(id).nachteil; }); }
  // Wirkung auf eine Person, 1 = keine.
  function wert(f, art) {
    var m = von(f.daten.abteilung);
    return !m ? 1 : vorteile(m).concat(nachteile(m)).reduce(function (w, e) { return e.art === art ? w * e.wert : w; }, 1);
  }
  // Ein Teil der Ausstattung zu dem Preis, den der Manager dieser Person aushandelt.
  function angebot(f, teil) {
    var rabatt = wert(f, "ausstattung");
    if (rabatt === 1) return teil;
    return { id: teil.id, name: teil.name, wirkung: teil.wirkung, stufen: teil.stufen.map(function (s) { return { name: s.name, wert: s.wert, preis: Math.round(s.preis * rabatt / 10) * 10 }; }) };
  }
  function typName(m) { return m.star ? "Star-Manager" : typ(m.typen[0]).name; }

  // ---------- Bewerbung ----------
  function leute(figuren, abteilung) { return figuren.filter(function (f) { return f.daten.abteilung === abteilung; }).length; }
  function fehlen(figuren, abteilung) { return Math.max(0, c().abLeuten - leute(figuren, abteilung)); }   // so viele Leute noch bis zur ersten Bewerbung

  // Jeden Monat bewerben sich neue. Gleicher Monat = gleiche Bewerber, auch nach dem Neuladen.
  function liste(saat, monat, abteilung) {
    var nr = BI.config.abteilungen.map(function (a) { return a.id; }).indexOf(abteilung), abt = BI.config.abteilungen[nr];
    var w = BI.bewerber.wuerfel(saat + monat * 6151 + nr * 7919 + 17), aus = BI.config.einstellen.aussehen, fertig = [];
    function eins(l) { return l[Math.floor(w() * l.length)]; }
    function ziehen(l) { return l.splice(Math.floor(w() * l.length), 1)[0]; }
    // Jede Abteilung hat ihre eigenen Namen. So heißen nie zwei Manager gleich.
    var namen = c().namen.filter(function (n, i) { return i % BI.config.abteilungen.length === nr; }), typen = c().typen.map(function (t) { return t.id; });
    var grundlohn = BI.config.mitarbeiter.filter(function (m) { return m.abteilung === abteilung; })[0].lohn;
    while (fertig.length < c().bewerber) {
      var name = ziehen(namen), art = ziehen(typen), star = w() < c().starChance;
      var zweite = eins(c().typen.filter(function (t) { return t.id !== art; })).id;
      var b = { id: monat + "-" + abteilung + "-" + fertig.length, typen: star ? [art, zweite] : [art], star: star, name: name[0], abteilung: abteilung,
        haut: eins(aus.haut), haare: eins(aus.haare), frisur: eins(name[1]), oben: "#2b3442", hemd: "#ffffff", hose: "#222b36", schuhe: "#1d1a1a", krawatte: star ? "#e0a02a" : abt.farbe };
      if (b.frisur === "kurz" && w() < 0.4) b.bart = true;
      if (w() < 0.4) b.brille = true;
      b.lohn = BI.gebaeude.preis(Math.round(grundlohn * (star ? c().starLohn : typ(art).lohn) * (0.95 + w() * 0.1) / 50) * 50);   // im größeren Gebäude teurer, wer schon da ist, behält seinen Lohn
      fertig.push(b);
    }
    return fertig;
  }
  // Wer sich gerade bewirbt. Dein eigener Manager steht nicht noch einmal in der Liste.
  function bewerber(saat, monat, figuren, abteilung) {
    var m = von(abteilung);
    return fehlen(figuren, abteilung) ? [] : liste(saat, monat, abteilung).filter(function (b) { return !m || b.id !== m.id; });
  }
  function stars(saat, monat, figuren) {
    return BI.config.abteilungen.filter(function (a) { return bewerber(saat, monat, figuren, a.id).some(function (b) { return b.star; }); }).map(function (a) { return a.name; });
  }

  // Ein Monatslohn muss auf dem Konto sein, sonst führt der Manager direkt in die Pleite.
  function kann(b, figuren, arbeit, lohnOffen) { return !lohnOffen && !fehlen(figuren, b.abteilung) && arbeit.geld >= b.lohn; }
  function einstellen(b, figuren, arbeit, kasse, zeit) {
    if (!kann(b, figuren, arbeit, kasse.offen)) return false;
    entlassen(b.abteilung);
    b.anteil = BI.kasse.tageBisZahltag(zeit) / BI.kasse.tageProMonat();   // der erste Lohn gilt nur für die Tage bis zum Zahltag
    stand[b.abteilung] = beleben(b);
    return true;
  }
  // Geht sofort, aber der volle Lohn für diesen Monat wird am Zahltag noch fällig.
  function entlassen(abteilung) {
    var m = von(abteilung);
    if (!m) return;
    rest += m.lohn;
    delete stand[abteilung];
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
  var FELDER = ["id", "typen", "star", "name", "abteilung", "haut", "haare", "frisur", "oben", "hemd", "hose", "schuhe", "krawatte", "bart", "brille", "lohn", "anteil"];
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
  // Alte Spielstände haben noch keine Manager, dann bleibt alles leer.
  function setzen(neu) {
    stand = {}; rest = neu && neu.rest > 0 && isFinite(neu.rest) ? Math.round(neu.rest) : 0;
    BI.config.abteilungen.forEach(function (a) {
      var m = neu && neu.wer && neu.wer[a.id];
      if (!brauchbar(m, a.id)) return;
      stand[a.id] = beleben(m);
      m.anteil = m.anteil >= 0 && m.anteil <= 1 ? m.anteil : 1;
    });
  }

  BI.manager = { von: von, wert: wert, angebot: angebot, vorteile: vorteile, nachteile: nachteile, typName: typName, fehlen: fehlen, bewerber: bewerber, stars: stars,
    kann: kann, einstellen: einstellen, entlassen: entlassen, lohnsumme: lohnsumme, faellig: faellig, neuerMonat: neuerMonat, schritt: schritt, stand: kopie, setzen: setzen };
})();
