// Zwischenbilder machen das Malen schnell: Möbel, Pflanzen und sitzende Leute werden auf eine eigene kleine Leinwand gemalt
// und danach nur noch kopiert. Ein Tisch besteht aus rund 80 Formen, die Kopie ist ein einziger Befehl.
// Was sich bewegt, wird mehrmals pro Sekunde neu gemalt (abstand in Spielsekunden), aber reihum und nie alles im selben Bild:
// Jedes Bild gibt es ein Guthaben, so groß wie der Durchschnitt. Ist es aufgebraucht, kommt der Rest im nächsten Bild dran.
(function () {
  // So oft wird neu gemalt: FEST = steht still, LANGSAM = Lichter, Blätter und Wolken, FLOTT = Leute (etwa 40-mal pro Sekunde)
  var FEST = 2, LANGSAM = 0.07, FLOTT = 0.025;
  var RUHE = 8;            // so viele Bilder nach dem Zoomen wird wieder scharf gemalt
  var FEIN = 2;            // Stempel sind doppelt so fein, weil sie auch zwischen zwei Bildpunkten liegen dürfen
  var PAUSE = 12;          // steht das Spiel, ist jedes Zwischenbild nach so vielen Bildern einmal dran (z. B. nach einem Kauf)
  var GROESSE = 4e6;       // mehr Bildpunkte bekommt kein Zwischenbild, dann wird direkt gemalt
  var bilder = {}, stempelBilder = {}, nummer = 0, bild = 0, raum = null, g = null;
  var m = 0, tx = 0, ty = 0, massSeit = 0, takt = -1, steht = false, dt = 0, bedarf = 0, guthaben = 0, sicht = [0, 0, 0, 0];

  // Leinwände, die niemand mehr braucht, sofort leeren. Sonst sammelt sich ihr Speicher an, das iPhone erlaubt nur begrenzt viel davon.
  function leeren(e) { if (e) e.leinwand.width = e.leinwand.height = 0; }
  function weg(name) { leeren(bilder[name]); delete bilder[name]; }

  // Einmal am Anfang von jedem Bild
  function anfang(ctx, r, t) {
    var k = ctx.getTransform();
    bild++; g = ctx;
    if (raum !== r) { raum = r; Object.keys(bilder).forEach(weg); }
    if (m !== k.a) { m = k.a; massSeit = bild; }
    tx = k.e; ty = k.f;
    dt = Math.abs(t - takt); steht = !dt; takt = t;
    guthaben = Math.min(guthaben, 1) + bedarf * 1.1; bedarf = 0;
    sicht = [-tx / m, -ty / m, (ctx.canvas.width - tx) / m, (ctx.canvas.height - ty) / m];
    if (bild % 300 === 0) Object.keys(bilder).forEach(function (s) { if (bild - bilder[s].gesehen > 300) weg(s); });
  }

  function sichtbar(b) { return b[2] > sicht[0] && b[0] < sicht[2] && b[3] > sicht[1] && b[1] < sicht[3]; }

  function neu(abstand) {
    var l = document.createElement("canvas"), c = l.getContext("2d");
    nummer++;
    return { leinwand: l, g: c, m: 0, nr: nummer, versatz: abstand * (nummer * 0.618 % 1), stand: null, box: [0, 0, 0, 0], gesehen: 0 };
  }

  function faellig(e, box, abstand, stand) {
    if (!e.m || e.stand !== stand || box.some(function (v, i) { return v !== e.box[i]; })) return true;
    if (e.m !== m && bild - massSeit > RUHE + e.nr % RUHE) return true;
    if (steht) return bild - e.bild >= PAUSE;
    var alt = Math.abs(takt - e.takt);
    if (alt < abstand || (guthaben < 1 && alt < abstand * 2)) return false;
    guthaben--;
    return true;
  }

  // name = eindeutig in diesem Raum, box = [links, oben, rechts, unten] in Büro-Maßen, alles Gemalte muss hineinpassen.
  // Ändert sich stand (ein Text), wird sofort neu gemalt. abstand 0 = immer direkt malen. malen(ctx) malt an der richtigen Stelle im Büro.
  function malen(name, box, abstand, stand, zeichne) {
    if (!sichtbar(box)) return;
    var l = Math.floor(box[0] * m), o = Math.floor(box[1] * m), b = Math.ceil(box[2] * m) - l, h = Math.ceil(box[3] * m) - o;
    if (!abstand || b * h > GROESSE) { weg(name); zeichne(g); return; }
    var e = bilder[name] || (bilder[name] = neu(abstand));
    bedarf += Math.min(1, dt / abstand);
    if (faellig(e, box, abstand, stand)) {
      var c = e.g;
      if (e.leinwand.width !== b || e.leinwand.height !== h) {
        e.leinwand.width = b; e.leinwand.height = h;
        c.lineCap = c.lineJoin = "round";
      } else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, b, h); }
      c.setTransform(m, 0, 0, m, -l, -o);
      zeichne(c);
      e.takt = takt - (e.m ? 0 : e.versatz); e.bild = bild - (e.m ? 0 : e.nr % PAUSE);
      e.l = l; e.o = o; e.m = m; e.stand = stand; e.box = box;
    }
    e.gesehen = bild;
    if (e.m === m) {   // Punkt für Punkt kopieren, dann bleibt es genauso scharf
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(e.leinwand, e.l + tx, e.o + ty);
      g.setTransform(m, 0, 0, m, tx, ty);
    } else g.drawImage(e.leinwand, e.l / e.m, e.o / e.m, e.leinwand.width / e.m, e.leinwand.height / e.m);
  }

  // Wie oft ein Mensch neu gemalt wird, der gerade nicht läuft. Bei schnellen Armbewegungen jedes Bild. anteil = 0 bis 1 der Geste
  function mensch(geste, anteil) { return geste && Math.min(anteil, 1 - anteil) < 0.17 ? 0 : FLOTT; }

  // Kleines Bild, das an vielen Stellen gleich aussieht (Smileys). malen(ctx) malt es rund um 0, 0, r = halbe Breite in Büro-Maßen.
  function stempel(name, x, y, r, zeichne) {
    if (!sichtbar([x - r, y - r, x + r, y + r])) return;
    var e = stempelBilder[name], n = Math.ceil(r * m * FEIN) + 1;
    if (!e || (e.m !== m && bild - massSeit > RUHE)) {
      leeren(e);
      e = stempelBilder[name] = { leinwand: document.createElement("canvas"), m: m, n: n };
      e.leinwand.width = e.leinwand.height = n * 2;
      var c = e.leinwand.getContext("2d");
      c.setTransform(m * FEIN, 0, 0, m * FEIN, n, n); zeichne(c);
    }
    var w = e.n / e.m / FEIN;
    g.drawImage(e.leinwand, x - w, y - w, w * 2, w * 2);
  }

  BI.zwischenbild = { anfang: anfang, sichtbar: sichtbar, malen: malen, stempel: stempel, mensch: mensch, FEST: FEST, LANGSAM: LANGSAM };
})();
