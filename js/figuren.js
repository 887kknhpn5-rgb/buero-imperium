// Die Mitarbeiter: was sie gerade tun und wo sie stehen.
(function () {
  function zufall(min, max) { return min + Math.random() * (max - min); }

  function erstellen() {
    var c = BI.config.figuren;
    return BI.config.mitarbeiter.map(function (m, i) {
      return {
        daten: m,
        zufriedenheit: BI.config.zufriedenheit.start,
        zustand: "draussen",   // draussen | laeuft | arbeitet | pause
        ort: "tuer", ziel: null,
        anteil: 0,             // wie viel vom Weg geschafft ist (0 bis 1)
        warten: 0.9 + i * c.abstandBeimReinkommen,
        takt: i * 1.7,         // für Beine, Arme und Blinzeln
        x: 0, y: 0, ansicht: "vorn", blick: 1
      };
    });
  }

  function eigenerPlatz(f) { return f.daten.abteilung + ":" + f.daten.platz; }

  function losgehen(f, ziel) { f.ziel = ziel; f.zustand = "laeuft"; f.anteil = 0; }

  function ankommen(f) {
    var c = BI.config.figuren;
    f.ort = f.ziel; f.ziel = null;
    if (f.ort === eigenerPlatz(f)) {
      f.zustand = "arbeitet"; f.ansicht = "vorn"; f.warten = zufall(c.arbeitszeitMin, c.arbeitszeitMax);
    } else {
      f.zustand = "pause"; f.ansicht = "hinten"; f.warten = zufall(c.pauseMin, c.pauseMax);
    }
  }

  function frei(alle, ort) {
    return !alle.some(function (f) { return f.ort === ort || f.ziel === ort; });
  }

  function schritt(alle, raum, dt) {
    alle.forEach(function (f) {
      f.takt += dt;
      if (f.zustand === "laeuft") { laufen(f, raum, dt); return; }
      f.warten -= dt;
      if (f.warten <= 0) {
        if (f.zustand === "arbeitet") {
          var ziele = ["kueche", "drucker"].filter(function (o) { return frei(alle, o); });
          if (ziele.length) losgehen(f, ziele[Math.floor(Math.random() * ziele.length)]);
          else f.warten = 3;
        } else {
          losgehen(f, eigenerPlatz(f));
        }
      }
      var p = BI.raum.ort(raum, f.ort);
      f.x = p.x; f.y = p.y;
    });
  }

  // Gemerkt wird nur der Anteil des Weges, keine feste Position.
  // Dreht jemand das Handy, läuft die Figur auf dem neuen Weg passend weiter.
  function laufen(f, raum, dt) {
    var p = BI.raum.weg(raum, f.ort, f.ziel), laengen = [], gesamt = 0, i;
    for (i = 0; i < p.length - 1; i++) {
      laengen[i] = Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
      gesamt += laengen[i];
    }
    f.anteil += BI.config.figuren.tempo * dt / gesamt;
    if (f.anteil >= 1) {
      f.x = p[p.length - 1].x; f.y = p[p.length - 1].y;
      ankommen(f);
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

  function stimmung(f) {
    var z = BI.config.zufriedenheit;
    return f.zufriedenheit >= z.gutAb ? "gut" : f.zufriedenheit >= z.mittelAb ? "mittel" : "schlecht";
  }

  function text(f) {
    if (f.zustand === "draussen") return "kommt gleich";
    if (f.zustand === "arbeitet") return "arbeitet";
    if (f.zustand === "pause") return f.ort === "kueche" ? "holt Wasser" : "druckt";
    return f.ziel === "kueche" ? "zur Küche" : f.ziel === "drucker" ? "zum Drucker" : "zum Platz";
  }

  BI.figuren = { erstellen: erstellen, schritt: schritt, text: text, stimmung: stimmung, tuerSollOffen: tuerSollOffen };
})();
