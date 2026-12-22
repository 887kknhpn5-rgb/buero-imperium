// Die Etagen: welche man gerade sieht, wer dort arbeitet und die Aufzug-Knöpfe rechts im Bild.
// Auf allen Etagen wird immer gearbeitet, auch wenn man gerade woanders hinschaut.
(function () {
  var leiste = document.getElementById("etagen"), sicht = 0, knoepfe = [], gewechselt = null;

  function anzahl() { return BI.gebaeude.jetzt().etagen; }
  function von(f) { return Math.floor(f.daten.platz / BI.config.plaetzeProAbteilung); }
  function auf(figuren, e) { return figuren.filter(function (f) { return von(f) === e; }); }
  function name(e) { return "Etage " + (e + 1); }
  function zusatz(f) { return anzahl() > 1 ? ", " + name(von(f)) : ""; }   // im Büro mit nur einer Etage steht nichts dabei

  function setzen(e) {
    e = Math.max(0, Math.min(anzahl() - 1, e));
    if (e === sicht) return;
    sicht = e;
    gewechselt();
  }

  // Nach dem Laden und nach jedem Umzug: ein Knopf pro Etage, die oberste oben wie im Aufzug.
  function aufbauen() {
    leiste.textContent = ""; knoepfe = []; sicht = 0;
    leiste.hidden = anzahl() < 2;
    for (var e = anzahl() - 1; e >= 0; e--) knoepfe[e] = knopf(e);
  }
  function knopf(e) {
    var k = document.createElement("button"), zahl = document.createElement("b"), leute = document.createElement("small");
    k.type = "button"; zahl.textContent = e + 1;
    k.appendChild(zahl); k.appendChild(leute); leiste.appendChild(k);
    k.addEventListener("click", function () { setzen(e); });
    return { knopf: k, leute: leute, stand: "" };
  }

  function zeigen(figuren) {
    if (anzahl() < 2) return;
    var alle = BI.config.abteilungen.length * BI.config.plaetzeProAbteilung, frei = BI.manager.unbesetzt(figuren);
    knoepfe.forEach(function (k, e) {
      var hier = auf(figuren, e), stress = hier.some(function (f) { return f.gestresst; }), ohne = frei.filter(function (p) { return p.etage === e; }).length, stand = [hier.length, stress, ohne, e === sicht].join();
      if (k.stand === stand) return;
      k.stand = stand;
      k.leute.textContent = hier.length + "/" + alle;
      k.knopf.classList.toggle("stress", stress);
      if (ohne) k.knopf.dataset.manager = "M"; else delete k.knopf.dataset.manager;   // hier könnte noch ein Manager stehen
      k.knopf.title = ohne ? (ohne === 1 ? "Hier fehlt 1 Manager" : "Hier fehlen " + ohne + " Manager") : "";
      k.knopf.setAttribute("aria-pressed", e === sicht);
      k.knopf.setAttribute("aria-label", name(e) + ", " + hier.length + " von " + alle + " Plätzen besetzt" + (stress ? ", hier ist jemand gestresst" : "") + (ohne ? ", " + k.knopf.title : ""));
    });
  }

  // wechsel() wird gerufen, sobald eine andere Etage zu sehen sein soll.
  function starten(wechsel) {
    gewechselt = wechsel;
    aufbauen();
    document.addEventListener("keydown", function (e) {
      if (BI.werkzeug.fensterOffen() || (e.key !== "PageUp" && e.key !== "PageDown")) return;
      e.preventDefault(); setzen(sicht + (e.key === "PageUp" ? 1 : -1));
    });
  }

  BI.etagen = { jetzt: function () { return sicht; }, anzahl: anzahl, von: von, auf: auf, name: name, zusatz: zusatz, setzen: setzen, aufbauen: aufbauen, zeigen: zeigen, starten: starten };
})();
