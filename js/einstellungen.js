// Das Menü mit Grafik, FPS und "Neues Spiel".
(function () {
  var c = BI.config.einstellungen, fenster = document.getElementById("menue"), dpr = function () { return window.devicePixelRatio || 1; };
  var gelesen = BI.speichern.wahlLesen();
  function eins(wert, erlaubt, sonst) { return erlaubt.indexOf(wert) >= 0 ? wert : sonst; }
  var wahl = {
    // Handys haben feine Bildschirme und brauchen "hoch", sonst wirkt das Bild unscharf.
    grafik: eins(gelesen.grafik, ["niedrig", "mittel", "hoch"], dpr() >= 2 ? "hoch" : "mittel"),
    fps: eins(gelesen.fps, c.fpsGrenzen, 0),   // 0 = unbegrenzt
    anzeige: gelesen.anzeige === true
  };
  if (BI.config.testStart && BI.config.testStart.voll === true) { wahl.fps = 0; wahl.anzeige = true; }   // Leistungstest: ohne Grenze messen

  // Bildpunkte der Leinwand pro Punkt auf der Seite, b und h = Größe des Spielfelds.
  function dichte(b, h) {
    var d = dpr();
    if (wahl.grafik === "niedrig") return d < 2 ? d * 0.65 : 1.4;
    if (wahl.grafik === "mittel") return Math.min(d, 2);
    // hoch: am PC doppelt so fein malen, der Browser rechnet es wieder klein. Das glättet alle Kanten.
    if (d < 2 && b * h * d * d * 4 <= 16e6) return d * 2;
    return Math.min(d, 3);
  }
  // So viele Bildpunkte darf der gemerkte Hintergrund haben.
  function hintergrund() { return wahl.grafik === "niedrig" ? 3e6 : wahl.grafik === "hoch" && dpr() < 2 ? 16e6 : 9e6; }

  // ---------- FPS-Grenze und Anzeige ----------
  var naechstes = 0, bilder = 0, seit = 0, schild = document.getElementById("fps");
  // true = dieses Bild malen, false = auslassen
  function dran(jetzt) {
    if (wahl.fps) {
      var abstand = 1000 / wahl.fps;
      if (jetzt < naechstes - 1) return false;   // 1 ms Spielraum, der Bildschirm ist nie ganz genau
      naechstes = Math.max(naechstes + abstand, jetzt - abstand);
    }
    bilder++;
    if (jetzt - seit >= 500) {
      if (wahl.anzeige) schild.textContent = Math.round(bilder * 1000 / (jetzt - seit)) + " FPS";
      bilder = 0; seit = jetzt;
    }
    return true;
  }

  // ---------- Fenster ----------
  var neu = document.getElementById("neuesspiel"), sicher = false, sicherEnde = 0;
  function fragen(ja) {
    sicher = ja;
    clearTimeout(sicherEnde);
    neu.textContent = ja ? "Sicher? " + (BI.durchgang.nr() > 1 ? "Auch deine Boni sind weg" : "Alles wird gelöscht") : "Neues Spiel";
    neu.classList.toggle("frage", ja);
    if (ja) sicherEnde = setTimeout(function () { fragen(false); }, 5000);
  }

  // speichern() sichert den Stand, geaendert() passt die Leinwand an.
  function starten(speichern, geaendert) {
    var fps = document.getElementById("fpsgrenze"), anzeige = document.getElementById("fpsanzeige"), stand = document.getElementById("stand");
    c.fpsGrenzen.forEach(function (n) { fps.add(new Option(n ? n + " FPS" : "Unbegrenzt", n)); });
    fps.value = wahl.fps; anzeige.checked = wahl.anzeige; schild.hidden = !wahl.anzeige;
    var knoepfe = [].slice.call(fenster.querySelectorAll("[name=grafik]"));
    knoepfe.forEach(function (k) { k.checked = k.value === wahl.grafik; k.addEventListener("change", merken); });
    fps.addEventListener("change", merken); anzeige.addEventListener("change", merken);

    function merken() {
      wahl.grafik = knoepfe.filter(function (k) { return k.checked; })[0].value;
      wahl.fps = +fps.value; naechstes = 0;
      wahl.anzeige = anzeige.checked; schild.hidden = !wahl.anzeige;
      BI.speichern.wahlSchreiben(wahl);
      geaendert();
    }

    document.getElementById("zahnrad").addEventListener("click", function () {
      if (fenster.open) return;
      speichern(); fragen(false);
      stand.textContent = { gut: "Gespeichert. Das passiert automatisch, nur auf diesem Gerät und in diesem Browser.",
        test: "Testadresse: Hier wird nichts gespeichert.", fehler: "Dein Browser erlaubt kein Speichern. Beim Schließen ist der Spielstand weg." }[BI.speichern.zustand()];
      fenster.showModal();
    });
    BI.werkzeug.schliessbar(fenster, document.getElementById("menue-zu"));
    neu.addEventListener("click", function () {
      if (!sicher) { fragen(true); return; }
      BI.speichern.neuesSpiel(); location.reload();
    });
  }

  BI.einstellungen = { starten: starten, dichte: dichte, hintergrund: hintergrund, dran: dran };
})();
