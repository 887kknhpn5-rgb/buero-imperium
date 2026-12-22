// Die Ansicht: verschieben (ziehen, wischen, Pfeiltasten) und zoomen (Mausrad, zwei Finger, Knöpfe).
(function () {
  function erstellen() {
    return { raum: null, b: 1, h: 1, x: 0, y: 0, zoom: 1, grund: 1, folgt: null, verdeckt: 0, verdecktZiel: 0, mausX: 0, mausY: 0, sx: 0, sy: 0 };
  }
  function mass(k) { return k.grund * k.zoom; }

  // grund = Maßstab, bei dem das Büro den ganzen Bildschirm füllt.
  // Ganz rausgezoomt passt das komplette Büro ins Bild.
  function anpassen(k, raum, b, h) {
    var neu = !k.raum || k.raum.quer !== raum.quer;
    k.raum = raum; k.b = b; k.h = h;
    k.grund = Math.max(b / raum.breite, h / raum.hoehe);
    k.minZoom = Math.min(b / raum.breite, h / raum.hoehe) / k.grund;
    if (neu) {
      k.zoom = b < 560 ? BI.config.ansicht.startZoomHandy : BI.config.ansicht.startZoom;
      k.x = raum.start.x; k.y = raum.start.y;
      if (raum.start.oben) k.y = Math.min(k.y, raum.start.oben + h / 2 / mass(k));
    }
    begrenzen(k);
  }

  // x, y ist die Mitte des Bildes. Sie bleibt so, dass man nicht aus dem Büro hinausschiebt.
  function klemme(wert, halb, ganz) { return halb * 2 >= ganz ? ganz / 2 : Math.max(halb, Math.min(ganz - halb, wert)); }
  function begrenzen(k) {
    k.zoom = Math.max(k.minZoom, Math.min(BI.config.ansicht.maxZoom, k.zoom));
    k.x = klemme(k.x, k.b / 2 / mass(k), k.raum.breite);
    k.y = klemme(k.y, k.h / 2 / mass(k), k.raum.hoehe + k.verdeckt / mass(k));
  }

  function schieben(k, dx, dy) { k.folgt = null; k.x -= dx / mass(k); k.y -= dy / mass(k); begrenzen(k); }

  // Zoomt so, dass der Punkt unter Maus oder Fingern an seinem Platz bleibt.
  function zoomen(k, faktor, px, py) {
    var alt = mass(k), wx = k.x + (px - k.b / 2) / alt, wy = k.y + (py - k.h / 2) / alt;
    k.zoom *= faktor; begrenzen(k);
    k.x = wx - (px - k.b / 2) / mass(k); k.y = wy - (py - k.h / 2) / mass(k);
    begrenzen(k);
  }

  function schritt(k, dt) {
    // Liegt am Handy das Minimenü unten im Bild, darf die Ansicht um dessen Höhe weiter nach unten.
    if (Math.abs(k.verdecktZiel - k.verdeckt) > 0.5) { k.verdeckt += (k.verdecktZiel - k.verdeckt) * (1 - Math.exp(-dt * 8)); begrenzen(k); }
    else k.verdeckt = k.verdecktZiel;
    if (k.folgt) {
      var t = 1 - Math.exp(-dt * 4);
      k.x += (k.folgt.x - k.x) * t; k.y += (k.folgt.y + (k.verdeckt ? k.verdeckt / 2 / mass(k) - 65 : 40 / mass(k)) - k.y) * t;
      begrenzen(k);
    }
    // Das Bild folgt der Maus ein kleines Stück.
    var w = BI.config.ansicht.mausSchwenk, s = 1 - Math.exp(-dt * 5);
    k.sx += (k.mausX * w - k.sx) * s; k.sy += (k.mausY * w - k.sy) * s;
  }

  // Linke obere Ecke des Bildes in Büro-Koordinaten.
  function ecke(k) {
    var m = mass(k);
    return {
      x: klemme(k.x + k.sx / m, k.b / 2 / m, k.raum.breite) - k.b / 2 / m,
      y: klemme(k.y + k.sy / m, k.h / 2 / m, k.raum.hoehe + k.verdeckt / m) - k.h / 2 / m
    };
  }

  BI.kamera = { erstellen: erstellen, mass: mass, anpassen: anpassen, schieben: schieben, zoomen: zoomen, schritt: schritt, ecke: ecke };
})();
