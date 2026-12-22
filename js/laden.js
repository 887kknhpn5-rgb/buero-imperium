// Das Fenster vom Laden. Solange es offen ist, steht das Büro still.
(function () {
  var fenster = document.getElementById("laden"), liste = document.getElementById("angebote");
  var zeilen = {}, aktion = null, stand = null;
  function prozent(w) { return Math.round(w * 100) + "\u00a0%"; }
  function wirkung(u, wert) { return u.wirkung === "tempo" ? "Alle " + prozent(wert) + " schneller" : "Laune sinkt " + prozent(wert) + " langsamer"; }

  function neu(typ, klasse, eltern) { var e = document.createElement(typ); if (klasse) e.className = klasse; eltern.appendChild(e); return e; }

  // holen() gibt { arbeit, kasse, loehne, tage } zurück, kaufen(id) erledigt den Kauf.
  function starten(holen, kaufen) {
    aktion = { holen: holen, kaufen: kaufen };
    BI.config.upgrades.forEach(function (u) {
      var z = neu("li", "angebot", liste), t;
      z.bild = neu("canvas", "", z); z.bild.width = z.bild.height = 168; z.bild.setAttribute("aria-hidden", "true");
      t = neu("div", "", z);
      neu("h3", "", t).textContent = u.name;
      z.stufe = neu("p", "stufe", t);
      t = neu("p", "", t); z.wirkung = neu("span", "", t); z.jetzt = neu("span", "jetzt", t);
      z.knopf = neu("button", "", z); z.knopf.type = "button";
      z.knopf.addEventListener("click", function () { aktion.kaufen(u.id); zeigen(u.id); });
      zeilen[u.id] = z;
    });
    document.getElementById("shop").addEventListener("click", function () { oeffnen(); });
    document.getElementById("laden-zu").addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("click", function (e) { if (e.target === fenster) fenster.close(); });   // daneben geklickt
  }

  function oeffnen(id) {
    if (fenster.open) return;
    zeigen();
    fenster.showModal();
    if (id) { zeilen[id].scrollIntoView({ block: "center" }); (zeilen[id].knopf.disabled ? document.getElementById("laden-zu") : zeilen[id].knopf).focus(); }
  }

  function zeigen(gekauft) {
    stand = aktion.holen();
    var euro = BI.leiste.euro, offen = stand.kasse.offen;
    document.getElementById("laden-geld").textContent = euro.format(stand.arbeit.geld);
    var warnung = document.getElementById("laden-lohn");
    warnung.textContent = offen ? "Erst müssen die offenen Löhne bezahlt sein." : "Löhne in " + (stand.tage === 1 ? "1 Tag: " : stand.tage + " Tagen: ") + euro.format(stand.loehne);
    warnung.classList.toggle("rot", !!offen);
    BI.config.upgrades.forEach(function (u) {
      var z = zeilen[u.id], s = BI.upgrades.stufe(u.id), n = BI.upgrades.naechste(u.id);
      BI.ausstattung.bild(z.bild, u.id, Math.min(s + 1, u.stufen.length));
      z.stufe.textContent = n ? "Stufe " + (s + 1) + "/" + u.stufen.length + ": " + n.name : "Voll ausgebaut: " + u.stufen[s - 1].name;
      z.wirkung.textContent = wirkung(u, n ? n.wert : u.stufen[s - 1].wert);
      z.jetzt.textContent = s && n ? " (jetzt " + prozent(u.stufen[s - 1].wert) + ")" : "";
      z.knopf.disabled = !BI.upgrades.kannKaufen(u.id, stand.arbeit, offen);
      z.knopf.textContent = n ? euro.format(n.preis) : "Fertig";
      z.knopf.setAttribute("aria-label", n ? u.name + ", " + n.name + " kaufen für " + euro.format(n.preis) : u.name + " ist voll ausgebaut");
      z.classList.remove("neu");
      if (gekauft === u.id) { void z.offsetWidth; z.classList.add("neu"); }
    });
  }

  BI.laden = { starten: starten, oeffnen: oeffnen, offen: function () { return fenster.open; } };
})();
