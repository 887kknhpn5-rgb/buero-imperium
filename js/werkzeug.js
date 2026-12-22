// Kleine Helfer, die mehrere Dateien brauchen. Fürs Malen gibt es malen.js.
(function () {
  function abteilung(id) { return BI.config.abteilungen.filter(function (a) { return a.id === id; })[0]; }

  // Neues Element auf der Seite, hängt gleich an eltern. klasse und text dürfen fehlen.
  function neu(typ, klasse, eltern, text) {
    var e = document.createElement(typ);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    eltern.appendChild(e);
    return e;
  }

  // Ist gerade irgendein Fenster offen? Gilt automatisch auch für neue Fenster.
  function fensterOffen() { return !!document.querySelector("dialog[open]"); }
  // Schließt mit dem x-Knopf oder mit einem Klick daneben.
  function schliessbar(fenster, knopf) {
    knopf.addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("click", function (e) { if (e.target === fenster) fenster.close(); });
  }

  // Knöpfe, die erst nach "Sicher?" etwas tun. Es fragt immer nur einer, nach 5 Sekunden ist die Frage vorbei.
  function nachfrage() {
    var gefragt = null, text = "", ende = 0;
    function fragen(knopf) {
      clearTimeout(ende);
      if (gefragt) { gefragt.textContent = text; gefragt.classList.remove("frage"); }
      gefragt = knopf;
      if (!knopf) return;
      text = knopf.textContent;
      knopf.textContent = "Sicher?"; knopf.classList.add("frage");
      ende = setTimeout(zurueck, 5000);
    }
    function zurueck() { fragen(null); }
    function knopf(k, tun) {
      k.addEventListener("click", function () { if (gefragt !== k) { fragen(k); return; } zurueck(); tun(); });
    }
    return { knopf: knopf, zurueck: zurueck };
  }

  BI.werkzeug = { abteilung: abteilung, neu: neu, fensterOffen: fensterOffen, schliessbar: schliessbar, nachfrage: nachfrage };
})();
