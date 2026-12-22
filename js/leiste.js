// Die Leiste oben: Geld, Woche und Tag, Pause und Tempo.
(function () {
  var datum = document.getElementById("datum"), balken = document.getElementById("tagbalken");
  var pause = document.getElementById("pause"), tempo = document.getElementById("tempo"), leiste = document.getElementById("zeit");
  var geld = document.getElementById("geld"), konto = document.getElementById("konto"), betrag = null;
  var euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  var gezeigt = "";

  function starten(z) {
    pause.addEventListener("click", function () { z.pause = !z.pause; zeigen(z); });
    tempo.addEventListener("click", function () { z.schnell = !z.schnell; zeigen(z); });
    // Leertaste = Pause, außer man steht gerade auf einem Knopf.
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " || e.repeat || BI.meldung.offen() || BI.laden.offen() || BI.personal.offen() || BI.einstellungen.offen() || e.target.tagName === "BUTTON") return;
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
    konto.classList.remove("neu", "weg");
    if (betrag !== null) { void konto.offsetWidth; konto.classList.add(wert > betrag ? "neu" : "weg"); }   // kurz aufblinken
    betrag = wert;
    geld.textContent = euro.format(wert);
  }

  // Rechts daneben: der nächste Zahltag, oder rot, was noch offen ist.
  var lohn = document.getElementById("zahltag"), summe = document.getElementById("lohnsumme"), tage = document.getElementById("lohntage"), lohnStand = "";
  var ziel = document.getElementById("ziel");
  function lohnZeigen(kasse, wert, t) {
    var stand = [kasse.offen, wert, t, kasse.zielErreicht].join();
    if (stand === lohnStand) return;
    lohnStand = stand;
    ziel.textContent = kasse.zielErreicht ? "Ziel geschafft!" : "Ziel: " + euro.format(BI.config.geld.ziel);
    lohn.classList.toggle("offen", !!kasse.offen);
    summe.textContent = kasse.offen ? euro.format(kasse.offen) : "−" + euro.format(wert);
    tage.textContent = kasse.offen ? (t === 1 ? "Letzter Tag!" : "Offen! " + t + " Tage") : t === 1 ? "Lohn heute Abend" : "Lohn in " + t + " Tagen";
  }

  BI.leiste = { lohnZeigen: lohnZeigen, euro: euro, starten: starten, zeigen: zeigen, geldZeigen: geldZeigen };
})();
