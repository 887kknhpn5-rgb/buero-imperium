// Die Leiste oben: Geld, Woche und Tag, Pause und Tempo.
(function () {
  var datum = document.getElementById("datum"), balken = document.getElementById("tagbalken");
  var pause = document.getElementById("pause"), tempo = document.getElementById("tempo"), leiste = document.getElementById("zeit");
  var geld = document.getElementById("geld"), konto = document.getElementById("konto"), betrag = null;
  var genau = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  // Große Beträge kürzen, aber nur wenn sie sonst aus dem Kasten ragen: 123.456.789 € wird dann zu 123,46 Mio. €.
  var kurz = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 2 }), knapp = {};
  // euro.format() kürzt ab einer Milliarde, euro.kurz() für schmale Knöpfe schon ab einer Million.
  function abgekuerzt(ab) { return function (wert) { return (Math.abs(wert) >= ab ? kurz : genau).format(wert); }; }
  var euro = { format: abgekuerzt(1e9), kurz: abgekuerzt(1e6) };
  var gezeigt = "";

  function starten(z) {
    pause.addEventListener("click", function () { z.pause = !z.pause; zeigen(z); });
    tempo.addEventListener("click", function () { z.schnell = !z.schnell; zeigen(z); });
    // Leertaste = Pause, außer man steht gerade auf einem Knopf.
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " || e.repeat || BI.werkzeug.fensterOffen() || e.target.tagName === "BUTTON") return;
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

  function passend(feld, wert, vorne) {
    var text = vorne + euro.format(wert), fall = text.length + "/" + geld.textContent.length + "/" + summe.textContent.length;
    feld.textContent = text;
    fall += feld.id;
    if (!(fall in knapp)) knapp[fall] = feld.scrollWidth > feld.clientWidth;   // nur einmal messen, das kostet Zeit
    if (knapp[fall]) feld.textContent = vorne + kurz.format(wert);
  }
  window.addEventListener("resize", function () { knapp = {}; betrag = null; lohnStand = ""; });

  function geldZeigen(wert) {
    if (wert === betrag) return;
    konto.classList.remove("neu", "weg");
    if (betrag !== null) { void konto.offsetWidth; konto.classList.add(wert > betrag ? "neu" : "weg"); }   // kurz aufblinken
    betrag = wert;
    passend(geld, wert, "");
  }

  // Rechts daneben: der nächste Zahltag, oder rot, was noch offen ist.
  var lohn = document.getElementById("zahltag"), summe = document.getElementById("lohnsumme"), tage = document.getElementById("lohntage"), lohnStand = "";
  function lohnZeigen(kasse, wert, t) {
    var stand = [kasse.offen, wert, t].join();
    if (stand === lohnStand) return;
    lohnStand = stand;
    lohn.classList.toggle("offen", !!kasse.offen);
    passend(summe, kasse.offen || wert, kasse.offen ? "" : "−");
    tage.textContent = kasse.offen ? (t === 1 ? "Letzter Tag!" : "Offen! " + t + " Tage") : t === 1 ? "Lohn heute Abend" : "Lohn in " + t + " Tagen";
  }

  // Unter dem Geld: worauf du sparst und wie weit du bist.
  var ziel = document.getElementById("ziel"), sparen = document.getElementById("sparen"), zielStand = "";
  function zielZeigen(f) {
    var stand = f ? [f.gebaeude.id, f.anteil.toFixed(3), f.bereit].join() : "alles";
    if (stand === zielStand) return;
    zielStand = stand;
    ziel.textContent = !f ? "Dein Weg" : (f.bereit ? "✓ " : "") + (f.gebaeude.kurz || f.gebaeude.name);
    sparen.style.transform = "scaleX(" + (f ? f.anteil.toFixed(3) : 1) + ")";
  }

  BI.leiste = { zielZeigen: zielZeigen, lohnZeigen: lohnZeigen, euro: euro, starten: starten, zeigen: zeigen, geldZeigen: geldZeigen };
})();
