// Die Leiste oben: Geld, Woche und Tag, Pause und Tempo.
(function () {
  var datum = document.getElementById("datum"), balken = document.getElementById("tagbalken");
  var pause = document.getElementById("pause"), tempo = document.getElementById("tempo"), leiste = document.getElementById("zeit");
  var geld = document.getElementById("geld"), betrag = null;
  var euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  var gezeigt = "";

  function starten(z) {
    pause.addEventListener("click", function () { z.pause = !z.pause; zeigen(z); });
    tempo.addEventListener("click", function () { z.schnell = !z.schnell; zeigen(z); });
    // Leertaste = Pause, außer man steht gerade auf einem Knopf.
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " || e.repeat || e.target.tagName === "BUTTON") return;
      e.preventDefault(); z.pause = !z.pause; zeigen(z);
    });
    zeigen(z);
  }

  function zeigen(z) {
    balken.style.transform = "scaleX(" + z.anteil.toFixed(3) + ")";
    var stand = [z.tage, z.pause, z.schnell].join();
    if (stand === gezeigt) return;
    gezeigt = stand;
    datum.textContent = "Woche " + BI.zeit.woche(z) + ", Tag " + BI.zeit.tag(z);
    leiste.classList.toggle("steht", z.pause);
    pause.setAttribute("aria-label", z.pause ? "Weiter" : "Pause");
    tempo.setAttribute("aria-pressed", z.schnell);
  }

  function geldZeigen(wert) {
    if (wert === betrag) return;
    geld.classList.remove("neu");
    if (betrag !== null) { void geld.offsetWidth; geld.classList.add("neu"); }   // kurz aufblinken, wenn Geld kommt
    betrag = wert;
    geld.textContent = euro.format(wert);
  }

  BI.leiste = { starten: starten, zeigen: zeigen, geldZeigen: geldZeigen };
})();
