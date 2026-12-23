// Die Mitarbeiter: was sie gerade tun und wo sie stehen.
(function () {
  function zufall(min, max) { return min + Math.random() * (max - min); }
  function eins(liste) { return liste[Math.floor(Math.random() * liste.length)]; }

  function erstellen() {
    return BI.config.mitarbeiter.map(function (m, i) { return person(m, i, 0.9 + i * BI.config.figuren.abstandBeimReinkommen); });
  }

  // Jemand Neues kommt gleich zur Tür herein.
  function dazu(alle, m) { var f = person(m, alle.length, 0.5); alle.push(f); return f; }

  function person(m, i, warten) {
    return {
      daten: m,
      lohn: m.lohn, erhoehungen: 0,
      monatsAnteil: 1,       // weniger als 1 nur im ersten Monat nach dem Einstellen
      zufriedenheit: BI.config.zufriedenheit.start,
      zustand: "draussen",   // draussen | laeuft | arbeitet | pause | besuch
      ort: "tuer", ziel: null,
      anteil: 0,             // wie viel vom Weg geschafft ist (0 bis 1)
      warten: warten,
      traegt: "",            // was in der Hand ist: "flasche", "tasse", "snack", "blatt", "stapel", "hefter", "ordner" oder "zigarette"
      aufTisch: { papier: "", flasche: 0, tasse: 0, snack: 0 },   // was am Platz abgestellt ist (Zahl = Schlucke oder Bissen)
      trinkt: "flasche",     // was bei der Geste "trinken" in der Hand ist
      geste: "", gesteZeit: 0, gesteWarten: zufall(1, 3),
      stapel: [],            // die wartenden Fälle auf dem eigenen Tisch (siehe arbeit.js)
      fall: null,            // woran gerade gearbeitet wird: { anteil, wert }, anteil von 0 bis 1 (siehe arbeit.js)
      gast: null,            // wer gerade zu Besuch kommt oder da ist
      gespraech: null,       // { saetze, nummer, zeit, besuch, gastgeber }
      gestresst: false,      // zu viele Fälle warten (siehe stimmung.js)
      gespraechWoche: 0,     // in welcher Woche du zuletzt mit der Person geredet hast (siehe chef.js)
      erholtZeit: 9, wechselZeit: 0,   // Sekunden seit der letzten Erholung und seit dem letzten Smiley-Wechsel (siehe stimmung.js)
      raucherWoche: 0, geschickt: false,   // wann du die Person zuletzt zum Rauchen geschickt hast, und ob sie es gerade deshalb tut (siehe chef.js)
      verfliegt: 0,          // Laune vom Gespräch, die wieder verschwindet
      druck: 0,              // Laune, die die Rush Hour gekostet hat und die danach zurückkommt (siehe rushhour.js)
      spruch: null,          // Antwort an dich: { text, zeit }
      schaut: 0,             // Kopf zur Seite: -1 links, 1 rechts
      takt: i * 1.7,         // für Beine, Arme und Blinzeln
      x: 0, y: 0, ansicht: "vorn", blick: 1
    };
  }

  // Nach einem Umzug kommen alle nacheinander zur Tür herein und suchen ihren Platz. Die angefangene Arbeit bleibt.
  function einziehen(f, i) {
    f.zustand = "draussen"; f.ort = "tuer"; f.ziel = null; f.warten = 0.6 + i * 0.7; f.geste = f.traegt = "";
    f.gast = f.gespraech = f.spruch = null; f.schaut = 0;
  }

  // Nach dem Laden sitzen alle gleich am Platz.
  function hinsetzen(f) {
    f.zustand = "arbeitet"; f.ort = eigenerPlatz(f); f.ziel = null; f.ansicht = "vorn";
    f.warten = sitzdauer(f);
  }

  // Wie lange jemand jetzt am Platz bleibt, bis die nächste Pause dran ist
  function sitzdauer(f) { var c = BI.config.figuren; return zufall(c.arbeitszeitMin, c.arbeitszeitMax) * BI.bewerber.wert(f, "sitzen") * BI.manager.wert(f, "sitzen"); }

  function eigenerPlatz(f) { return f.daten.abteilung + ":" + f.daten.platz; }

  function losgehen(f, ziel) { f.ziel = ziel; f.zustand = "laeuft"; f.anteil = 0; f.geste = ""; f.schaut = 0; if (f.traegt === "zigarette") f.traegt = ""; f.geschickt = false; }

  function ankommen(f, alle, raum) {
    var c = BI.config.figuren;
    f.ort = f.ziel; f.ziel = null;
    if (f.ort === eigenerPlatz(f)) {
      f.zustand = "arbeitet"; f.ansicht = "vorn"; abstellen(f); f.gesteWarten = zufall(1.5, 3);
      f.warten = sitzdauer(f);
    } else if (f.ort.indexOf("besuch:") === 0) {
      redenAnfangen(f, alle.filter(function (k) { return k.gast === f; })[0], raum);
    } else {
      var raucht = f.ort.indexOf("rauchen:") === 0;
      f.zustand = "pause"; f.ansicht = raucht || f.ort === "pausentisch" ? "vorn" : f.ort === "snack" ? "seite" : "hinten";
      if (f.ort === "snack") f.blick = -1;
      if (f.ort === "pausentisch") f.traegt = "flasche";
      if (raucht) f.traegt = "zigarette";
      f.warten = zufall(c.pauseMin, c.pauseMax) * (f.ort === "pausentisch" ? 2.5 : raucht ? BI.config.raucher.dauer : 1) * BI.manager.wert(f, "pause");
    }
  }

  // Am Drucker und am Wasserspender nimmt man etwas mit ...
  function mitnehmen(f) {
    if (f.ort === "drucker") f.traegt = eins(["blatt", "stapel", "hefter"]);
    if (f.ort === "kueche") f.traegt = "flasche";
    if (f.ort === "kaffee") f.traegt = "tasse";
    if (f.ort === "snack") f.traegt = "snack";
    if (f.ort === "moebel:finance") f.traegt = "ordner";
  }
  // ... und stellt es am eigenen Tisch ab.
  function abstellen(f) {
    if (f.traegt in f.aufTisch) f.aufTisch[f.traegt] = BI.config.figuren.schluckeProFlasche;
    else if (f.traegt) f.aufTisch.papier = f.traegt;
    f.traegt = "";
  }

  function frei(alle, ort) {
    return !alle.some(function (f) { return f.ort === ort || f.ziel === ort; });
  }

  // Kurz weg vom Tisch: Kollegen besuchen oder Küche, Drucker, Pausentisch, Raucherplatz.
  function aufstehen(f, alle) {
    if (BI.rushhour.laeuft() && Math.random() >= BI.config.rushhour.pausen) { f.warten = zufall(4, 8); return; }   // keine Zeit für Pausen
    var kollegen = alle.filter(function (k) { return k !== f && k.zustand === "arbeitet" && !k.gast; });
    if (kollegen.length && Math.random() < BI.config.figuren.gespraechChance) {
      var k = eins(kollegen);
      k.gast = f;                       // wartet am Platz, bis der Besuch wieder weg ist
      losgehen(f, "besuch:" + eigenerPlatz(k));
      return;
    }
    var eigenes = "moebel:" + f.daten.abteilung;   // zweimal in der Liste = doppelt so oft
    var ziele = [eigenes, eigenes, "kueche", "drucker", "pausentisch"].concat(["kaffee", "snack"].filter(BI.upgrades.stufe)).filter(function (o) { return frei(alle, o); }).concat(BI.raucher.ziele(f, function (o) { return frei(alle, o); }));
    if (ziele.length) losgehen(f, eins(ziele)); else f.warten = 3;
  }

  // Du schickst jemanden zum Rauchen. Geht nur vom eigenen Platz aus, ohne Besuch, und wenn in der Kabine etwas frei ist.
  function rauchplatz(f, alle) {
    if (f.zustand !== "arbeitet" || f.gast || f.gespraech) return null;
    return BI.raucher.ziele(f, function (o) { return frei(alle, o); })[0] || null;
  }
  function rauchenGehen(f, alle) {
    var ort = rauchplatz(f, alle);
    if (!ort) return false;
    losgehen(f, ort); f.geschickt = true;
    return true;
  }

  // Ist jemand gerade nicht bei der Arbeit und auch nicht schon auf dem Rückweg?
  function unterwegs(f) { return !!f.gespraech || f.zustand === "pause" || (f.zustand === "laeuft" && f.ziel !== eigenerPlatz(f) && f.ort !== "tuer"); }

  // Du schickst jemanden zurück an die Arbeit: Gespräch, Pause oder Weg enden sofort.
  function zurueck(f, alle) {
    if (!unterwegs(f)) return false;
    var g = f.gespraech;
    if (g) {
      g.besuch.gespraech = g.gastgeber.gespraech = null;
      losgehen(g.besuch, eigenerPlatz(g.besuch));
    } else if (f.zustand === "laeuft") {   // auf demselben Weg umdrehen
      var geschafft = f.anteil;
      f.ort = f.ziel; losgehen(f, eigenerPlatz(f)); f.anteil = 1 - geschafft;
    } else losgehen(f, eigenerPlatz(f));
    // Wer Besuch erwartet hat oder hatte, arbeitet weiter.
    alle.forEach(function (k) {
      if (k.gast !== f && !(g && k === g.gastgeber)) return;
      k.gast = null; k.schaut = 0; k.gesteWarten = 1; k.warten = Math.max(k.warten, BI.config.figuren.arbeitszeitMin);
    });
    return true;
  }

  // ---------- Gespräche ----------
  var letztesThema = -1;
  function themenJetzt() {
    var extra = BI.config.gespraecheUpgrades;
    return Object.keys(extra).reduce(function (l, id) { return l.concat(extra[id][BI.upgrades.stufe(id) || BI.platz.irgendwo(id) ? "mit" : "ohne"]); }, BI.config.gespraeche);
  }
  function redenAnfangen(besuch, gastgeber, raum) {
    var mies = [besuch, gastgeber].some(function (f) { return stimmung(f) !== "gut"; });
    var themen = mies && Math.random() < 0.6 ? BI.config.gespraecheUnzufrieden : themenJetzt(), n;
    do { n = Math.floor(Math.random() * themen.length); } while (n === letztesThema && themen.length > 1);
    letztesThema = n;
    var g = { saetze: themen[n], nummer: 0, zeit: 0, besuch: besuch, gastgeber: gastgeber };
    var rechts = BI.raum.ort(raum, besuch.ort).x > BI.raum.ort(raum, gastgeber.ort).x;
    besuch.zustand = "besuch"; besuch.ansicht = "seite"; besuch.blick = rechts ? -1 : 1;
    besuch.gespraech = gastgeber.gespraech = g;
    gastgeber.geste = ""; gastgeber.schaut = rechts ? 1 : -1;
  }

  function reden(g, dt) {
    g.zeit += dt;
    if (g.zeit < BI.config.figuren.satzDauer) return;
    g.zeit = 0; g.nummer++;
    if (g.nummer < g.saetze.length) return;
    BI.stimmung.erholen(g.besuch, "gespraech"); BI.stimmung.erholen(g.gastgeber, "gespraech");
    g.besuch.gespraech = g.gastgeber.gespraech = null;
    g.gastgeber.gast = null; g.gastgeber.schaut = 0; g.gastgeber.gesteWarten = 2;
    g.gastgeber.warten = Math.max(g.gastgeber.warten, 4);
    losgehen(g.besuch, eigenerPlatz(g.besuch));
  }

  function spricht(f) {
    var g = f.gespraech;
    if (!g) return !!f.spruch;
    return (g.nummer % 2 ? g.gastgeber : g.besuch) === f;
  }
  function satz(f) { return f.gespraech ? f.gespraech.saetze[f.gespraech.nummer] : f.spruch.text; }

  // ---------- Gesten am Tisch ----------
  function gesten(f, dt) {
    var c = BI.config.figuren;
    if (f.geste) {
      f.gesteZeit += dt;
      if (f.gesteZeit >= BI.config.gesten[f.geste]) {
        if (f.geste === "trinken") f.aufTisch[f.trinkt]--;
        if (f.geste === "klingeln") { f.geste = "telefon"; f.gesteZeit = 0; return; }
        f.geste = ""; f.gesteWarten = zufall(c.gesteAbstandMin, c.gesteAbstandMax); }
      return;
    }
    f.gesteWarten -= dt;
    if (f.gesteWarten > 0) return;
    f.gesteZeit = 0;
    if (f.fall && Math.random() < c.arbeitsGesteChance) { f.geste = BI.werkzeug.abteilung(f.daten.abteilung).arbeitsGeste; return; }
    // Telefonieren und Akten lesen gehören zur Arbeit. Klingeln kann es immer.
    var vorrat = ["flasche", "tasse", "snack"].filter(function (d) { return f.aufTisch[d] > 0; });
    var andere = ["klingeln", "strecken", "handy", "trinken", "denken"].filter(function (g) { return g !== f.letzteGeste && (g !== "trinken" || vorrat.length); });
    f.geste = f.letzteGeste = eins(andere);
    if (f.geste === "trinken") f.trinkt = eins(vorrat);
  }

  function schritt(alle, raum, dt) {
    alle.forEach(function (f) {
      f.takt += dt;
      if (f.zustand === "laeuft") { laufen(f, alle, raum, dt); return; }
      if (f.zustand === "besuch") reden(f.gespraech, dt);
      else if (f.zustand === "arbeitet") {
        if (!f.gespraech) gesten(f, dt);
        if (!f.gast) f.warten -= dt;
        if (f.warten <= 0 && !f.geste && !f.gast && !f.fall) aufstehen(f, alle);
      } else {
        f.warten -= dt;
        if (f.warten <= 0) { BI.stimmung.erholen(f, f.ort.split(":")[0]); if (f.geschickt) BI.chef.geraucht(f); mitnehmen(f); losgehen(f, eigenerPlatz(f)); }
      }
      if (f.zustand === "laeuft") return;
      var p = BI.raum.ort(raum, f.ort);
      f.x = p.x; f.y = p.y;
    });
  }

  // Gemerkt wird nur der Anteil des Weges, keine feste Position.
  // Dreht jemand das Handy, läuft die Figur auf dem neuen Weg passend weiter.
  function laufen(f, alle, raum, dt) {
    var p = BI.raum.weg(raum, f.ort, f.ziel), laengen = [], gesamt = 0, i;
    for (i = 0; i < p.length - 1; i++) {
      laengen[i] = Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
      gesamt += laengen[i];
    }
    f.anteil += BI.config.figuren.tempo * dt / gesamt;
    if (f.anteil >= 1) {
      f.x = p[p.length - 1].x; f.y = p[p.length - 1].y;
      ankommen(f, alle, raum);
      return;
    }
    var rest = f.anteil * gesamt;
    for (i = 0; rest > laengen[i]; i++) rest -= laengen[i];
    var dx = p[i + 1].x - p[i].x, dy = p[i + 1].y - p[i].y, t = laengen[i] ? rest / laengen[i] : 0;
    f.x = p[i].x + dx * t; f.y = p[i].y + dy * t;
    if (Math.abs(dx) > Math.abs(dy)) { f.ansicht = "seite"; f.blick = dx > 0 ? 1 : -1; }
    else f.ansicht = dy > 0 ? "vorn" : "hinten";
  }

  // Die Tür geht auf, kurz bevor jemand kommt, und schließt danach wieder.
  function tuerSollOffen(alle, raum) {
    return alle.some(function (f) {
      if (f.zustand === "draussen") return f.warten < 0.6;
      return Math.abs(f.x - raum.tuer.x) < 30 && f.y < raum.tuer.y + 62;
    });
  }

  // Sitzt die Figur gerade (am Schreibtisch oder am Pausentisch)?
  function sitzt(f) { return f.zustand === "arbeitet" || (f.zustand === "pause" && f.ort === "pausentisch"); }

  function stimmung(f) {
    var z = BI.config.zufriedenheit;
    return f.zufriedenheit >= z.gutAb ? "gut" : f.zufriedenheit >= z.mittelAb ? "mittel" : "schlecht";
  }

  function text(f) {
    if (f.zustand === "draussen") return "Kommt gleich";
    if (f.gespraech) {
      var g = f.gespraech;
      return "Redet mit " + (g.besuch === f ? g.gastgeber : g.besuch).daten.name;
    }
    if (f.zustand === "arbeitet") {
      return { strecken: "Streckt sich", telefon: "Telefoniert", handy: "Ist am Handy", trinken: { flasche: "Trinkt Wasser", tasse: "Trinkt Kaffee", snack: "Isst einen Snack" }[f.trinkt], denken: "Denkt nach",
        klingeln: "Telefon klingelt", akte: "Prüft einen Ordner" }[f.geste] || (f.fall ? "Arbeitet" : "Hat nichts zu tun");
    }
    var amMoebel = { marketing: ["Plant die Kampagne", "Geht zur Pinnwand"], sales: ["Plant die Strategie", "Geht zum Whiteboard"], finance: ["Sucht einen Ordner", "Geht zum Ordnerregal"] }[f.daten.abteilung];
    if ((f.ziel || f.ort).indexOf("moebel:") === 0) return amMoebel[f.zustand === "pause" ? 0 : 1];
    if ((f.ziel || f.ort).indexOf("rauchen:") === 0) return f.zustand === "pause" ? "Raucht eine" : "Geht eine rauchen";
    if (f.zustand === "pause") return { kueche: "Holt Wasser", kaffee: "Macht sich einen Kaffee", snack: "Zieht sich einen Snack", drucker: "Druckt etwas aus", pausentisch: "Macht Pause" }[f.ort];
    if (f.ziel.indexOf("besuch:") === 0) return "Geht zu Kollegen";
    return { kueche: "Geht in die Küche", kaffee: "Geht zur Kaffeemaschine", snack: "Geht zum Snackautomaten", drucker: "Geht zum Drucker", pausentisch: "Geht in die Pause" }[f.ziel] || "Geht zum Platz";
  }

  BI.figuren = {
    erstellen: erstellen, dazu: dazu, hinsetzen: hinsetzen, einziehen: einziehen, schritt: schritt, text: text, sitzt: sitzt, stimmung: stimmung,
    unterwegs: unterwegs, rauchplatz: rauchplatz, rauchenGehen: rauchenGehen, zurueck: zurueck, spricht: spricht, satz: satz, tuerSollOffen: tuerSollOffen
  };
})();
