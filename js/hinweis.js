// Kurze Infomeldung oben im Bild. Antippen oder Wegwischen schließt sie, sonst geht sie von selbst.
(function () {
  var hinweis = document.getElementById("hinweis"), uhr = 0;

  // Ohne Angabe richtet sich die Dauer nach der Länge des Textes: mindestens 3 Sekunden.
  function zeigen(text, dauer) {
    hinweis.textContent = text;
    hinweis.classList.add("sichtbar");
    clearTimeout(uhr);
    uhr = setTimeout(schliessen, dauer || Math.max(3000, text.length * 50));
  }
  function schliessen() { clearTimeout(uhr); hinweis.classList.remove("sichtbar"); }

  // Loslassen reicht: So zählen Tippen und Wischen in jede Richtung.
  hinweis.addEventListener("pointerdown", function (e) { hinweis.setPointerCapture(e.pointerId); });
  hinweis.addEventListener("pointerup", schliessen);

  BI.hinweis = { zeigen: zeigen, schliessen: schliessen };
})();
