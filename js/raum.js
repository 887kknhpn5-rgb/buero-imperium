// Der Raum: wo Zimmer, Tür, Tische und Wege liegen.
// Es gibt zwei Anordnungen: "quer" (PC, Handy quer) und "hoch" (Handy hochkant).
(function () {
  var WAND = 140;   // Höhe der Rückwand

  // etage: 0 = unten. Alle Etagen haben denselben Grundriss, aber eigene Platznummern (siehe gebaeude.js).
  function bauen(quer, etage) {
    var r = quer ? {
      breite: 1760, hoehe: 850, start: { x: 880, y: 425 }, tisch: { x: 170, y: 290 }, streifen: 362, gangY: 396,
      kueche: { x: 0, b: 420 }, halle: { x: 420, b: 1004 }, chef: { x: 1424, b: 336 },
      tuer: { x: 765, y: WAND }, drucker: { x: 935, y: WAND + 30 }, wasser: { x: 378, y: WAND + 28 },
      sofa: { x: 560, y: WAND + 58 }, regal: { x: 1046, y: WAND + 18 },
      fenster: [470, 580, 860, 1596], uhr: { x: 700, y: 48 }
    } : {
      breite: 700, hoehe: 1250, start: { x: 300, y: 500 }, tisch: { x: 102, y: 318 }, streifen: 362, gangY: 392,
      kueche: { x: 0, b: 255 }, halle: { x: 255, b: 170 }, chef: { x: 425, b: 275 },
      tuer: { x: 312, y: WAND }, drucker: { x: 390, y: WAND + 30 }, wasser: { x: 226, y: WAND + 28 },
      sofa: null, regal: null,
      fenster: [504], uhr: { x: 388, y: 48 }
    };
    r.quer = quer; r.etage = etage || 0; r.look = BI.gebaeude.jetzt().look || "";
    r.aufzug = quer && !r.etage && r.look ? { x: 1041, y: WAND } : r.tuer;
    r.rohr = quer ? { x: 828, y: 88 } : { x: 363, y: 84 };   // Station der Rohrpost (siehe rohrpost.js)
    if (BI.gebaeude.jetzt().etagen > 1) {
      r.start.oben = r.rohr.y - 34;   // beim Start soll die ganze Station im Bild sein
      if (!quer) r.drucker = { x: 396, y: WAND + 64 };   // steht weiter vorne, damit das Rohr frei bleibt
    }
    r.wand = WAND;
    r.vorn = quer ? 794 : 1224;   // ab hier zeigen die Gebäude vorne ihren Rand (Fenster, Balkon, Tor)
    // Plätze für Geräte aus dem Laden: auf der Küchenzeile und links an der Wand.
    r.kaffee = { x: quer ? 322 : 136, y: WAND - 25 };
    r.snack = { x: quer ? 48 : 34, y: quer ? 272 : 258 };
    r.paket = quer ? { x: 826, y: WAND + 72 } : { x: 366, y: WAND + 118 };   // hier landet das Paket, neben dem Weg zur Tür
    r.flurX = 42;
    r.raucher = BI.raucher.stelle(quer);
    r.zonen = {};

    var anzahl = BI.config.plaetzeProAbteilung;
    BI.config.abteilungen.forEach(function (a, i) {
      r.zonen[a.id] = quer ? zoneQuer(r, i, anzahl) : zoneHoch(r, i, anzahl);
    });
    return r;
  }

  // Quer: Tische in zwei Spalten, dazwischen ein Weg.
  function zoneQuer(r, i, anzahl) {
    var b = 560, x = 20 + i * 580, y = 432, mitte = x + b / 2;
    var z = { x: x, y: y, b: b, h: 322, wandTeile: [[x, mitte - 52], [mitte + 52, x + b]], plaetze: [] };
    z.moebel = { x: mitte + 124, y: y + 34 };
    z.moebelZugang = [{ x: mitte, y: 396 }, { x: mitte, y: y + 60 }, { x: mitte + 100, y: y + 60 }];
    for (var n = 0; n < anzahl; n++) {
      var px = mitte + (n % 2 ? 160 : -160), py = y + 110 + Math.floor(n / 2) * 152;
      z.plaetze[r.etage * anzahl + n] = {
        x: px, y: py, tisch: { x: px, y: py + 42 },
        zugang: [{ x: mitte, y: 396 }, { x: mitte, y: py - 6 }, { x: px, y: py - 6 }, { x: px, y: py }]
      };
    }
    return z;
  }

  // Hoch: Tische nebeneinander, der Weg läuft hinter den Stühlen.
  function zoneHoch(r, i, anzahl) {
    var x = 84, b = 606, y = 434 + i * 230, zelle = b / anzahl;
    var z = { x: x, y: y, b: b, h: 184, wandTeile: [[x, x + b]], plaetze: [] };
    z.moebel = { x: x + 290, y: y + 30 };
    z.moebelZugang = [{ x: r.flurX, y: y + 90 }, { x: x + 264, y: y + 90 }, { x: x + 264, y: y + 58 }];
    for (var n = 0; n < anzahl; n++) {
      var px = x + zelle * (n + 0.5), py = y + 116, gasse = y + 90;
      z.plaetze[r.etage * anzahl + n] = {
        x: px, y: py, tisch: { x: px, y: py + 42 },
        zugang: [{ x: r.flurX, y: gasse }, { x: px, y: gasse }, { x: px, y: py }]
      };
    }
    return z;
  }

  // Zugang = Punkte vom Flur bis zum Ort. Ein Ort ist "tuer", "kueche", "kaffee", "snack", "drucker", "pausentisch",
  // "rauchen:0" (Stehplatz 0 oder 1), "marketing:0" (Abteilung und Platznummer), "besuch:marketing:0" oder "moebel:marketing" (Whiteboard, Ordnerregal ...).
  function zugang(r, name) {
    if (name === "tuer") return [{ x: r.tuer.x, y: r.gangY }, { x: r.tuer.x, y: r.tuer.y + 6 }];
    if (name === "kueche") return [{ x: r.wasser.x - 8, y: r.gangY }, { x: r.wasser.x - 8, y: r.wasser.y + 20 }];
    var gasse = r.wasser.x - 50;
    if (name === "kaffee") return [{ x: gasse, y: r.gangY }, { x: gasse, y: WAND + 48 }, { x: r.kaffee.x, y: WAND + 48 }];
    if (name === "snack") return [{ x: gasse, y: r.gangY }, { x: gasse, y: r.snack.y - 14 }, { x: r.snack.x + 48, y: r.snack.y - 14 }];
    if (name === "drucker") return [{ x: r.drucker.x, y: r.gangY }, { x: r.drucker.x, y: r.drucker.y + 20 }];
    if (name === "pausentisch") {
      return [{ x: r.wasser.x - 50, y: r.gangY }, { x: r.wasser.x - 50, y: r.tisch.y - 46 }, { x: r.tisch.x, y: r.tisch.y - 46 }, { x: r.tisch.x, y: r.tisch.y - 32 }];
    }
    var t = name.split(":");
    if (t[0] === "rauchen") return BI.raucher.zugang(r, +t[1]);
    if (t[0] === "moebel") return r.zonen[t[1]].moebelZugang;
    if (t[0] === "besuch") {   // neben dem Tisch eines Kollegen, zum Reden
      var p = r.zonen[t[1]].plaetze[+t[2]], z = p.zugang, links = r.quer && p.x > z[0].x;
      return z.slice(0, z.length - 2).concat([{ x: p.x + (links ? -74 : 74), y: z[z.length - 2].y }]);
    }
    return r.zonen[t[0]].plaetze[+t[1]].zugang;
  }

  function ort(r, name) {
    var z = zugang(r, name);
    return z[z.length - 1];
  }

  // Weg als Liste von Punkten: raus auf den Flur, am Flur entlang, rein zum Ziel.
  function weg(r, von, nach) {
    var a = zugang(r, von).slice().reverse(), b = zugang(r, nach).slice();
    // Beides in derselben Abteilung: ohne Umweg über den Flur.
    var e = a.length - 1;
    if (a[e].x === b[0].x && a[e].y === b[0].y && (a[e - 1].x === b[1].x || a[e - 1].y === b[1].y)) return a.slice(0, e).concat(b.slice(1));
    var ende = a[a.length - 1], anfang = b[0];
    var ecke = ende.x !== anfang.x && ende.y !== anfang.y ? [{ x: r.flurX, y: r.gangY }] : [];
    return a.concat(ecke, b);
  }

  BI.raum = { bauen: bauen, ort: ort, weg: weg };
})();
