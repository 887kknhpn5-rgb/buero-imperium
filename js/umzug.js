// Der Umzug ins nächste Gebäude: das Fenster mit allem, was sich ändert, und die Fahrt mit dem Möbelwagen.
// Alle Mitarbeiter und die ganze Ausstattung kommen mit.
(function () {
  var M = BI.malen, fenster = document.getElementById("umzug"), bild = document.getElementById("umzug-bild");
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");
  var aktion = null, alt = null, neues = null, fertig = false, lauf = 0, fahrt = 0;
  function teil(id) { return document.getElementById("umzug-" + id); }

  function moebelwagen(g, x, y, m, takt) {
    g.save(); g.translate(x, y + Math.sin(takt * 22) * 0.5 * m); g.scale(m, m);
    M.oval(g, 0, 1, 40, 5, "rgba(0,0,0,.28)");
    M.kasten(g, -38, -40, 52, 36, 3, "#ffd75e"); M.kasten(g, -38, -14, 52, 5, 0, "#e0a02a");
    M.kasten(g, -26, -34, 10, 14, 1, "#fff6dc"); M.kasten(g, -12, -30, 14, 10, 1, "#fff6dc"); M.kasten(g, -30, -20, 36, 2, 1, "#c98a2b");
    M.vieleck(g, [[15, -5], [15, -29], [27, -29], [36, -17], [36, -5]], "#d9583b"); M.vieleck(g, [[20, -17], [20, -26], [26, -26], [32, -17]], "#cdeaf5");
    M.kasten(g, 33, -12, 4, 4, 1, "#ffe9a3");
    [-26, 1, 26].forEach(function (r) {
      M.oval(g, r, -2, 6.5, 6.5, "#22313a"); M.oval(g, r, -2, 2.8, 2.8, "#c7d8de");
      M.linie(g, [[r, -2], [r + Math.cos(takt * 14) * 2.6, -2 + Math.sin(takt * 14) * 2.6]], 1.4, "#22313a");
    });
    g.restore();
  }

  // t: 0 = der Wagen steht vor dem alten Gebäude, 1 = vor dem neuen
  function malen(t, takt) {
    var b = bild.clientWidth, h = bild.clientHeight, d = Math.min(3, window.devicePixelRatio || 1), g = bild.getContext("2d");
    if (!b) return;
    if (bild.width !== Math.round(b * d)) { bild.width = Math.round(b * d); bild.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    var boden = h * 0.76, i;
    g.fillStyle = M.verlauf(g, 0, 0, 0, boden, "#7cc4e8", "#e6f4f4"); g.fillRect(0, 0, b, h);
    [[0.3, 0.2], [0.62, 0.13]].forEach(function (w) { var x = b * w[0] + takt * 3, y = h * w[1]; M.oval(g, x, y, 24, 8, "rgba(255,255,255,.85)"); M.oval(g, x + 7, y - 6, 12, 9, "rgba(255,255,255,.85)"); });
    M.oval(g, b * 0.2, boden, b * 0.34, h * 0.2, "#a9d39a"); M.oval(g, b * 0.78, boden, b * 0.36, h * 0.15, "#98c98c");
    g.fillStyle = "#8cc47c"; g.fillRect(0, boden - 6, b, h);
    g.fillStyle = "#566a74"; g.fillRect(0, boden + 8, b, h * 0.15);
    for (i = 0; i * 34 < b; i++) M.kasten(g, i * 34 + 6, boden + 7 + h * 0.075, 18, 2.4, 1, "rgba(255,255,255,.75)");
    var m = Math.min(1.15, b / 330);
    function gross(haus) { return Math.min(m * 1.2, (boden - 6) / BI.weg.hoehe(haus)); }   // so groß wie möglich, ohne oben anzustoßen
    BI.weg.haus(g, alt, b * 0.2, boden, gross(alt)); BI.weg.haus(g, neues, b * 0.76, boden, gross(neues));
    moebelwagen(g, b * (0.2 + 0.56 * t), boden + h * 0.12, m * 0.8, takt);
  }

  function fahren() {
    var start = 0, nr = ++lauf;
    requestAnimationFrame(function schritt(z) {
      if (nr !== lauf || !fenster.open) return;
      if (!start) start = z;
      var a = Math.min(1, (z - start) / 2600);
      fahrt = a * a * (3 - 2 * a);
      malen(fahrt, (z - start) / 1000 * (a < 1 ? 1 : 0));
      if (a < 1) requestAnimationFrame(schritt); else ankommen();
    });
  }
  function ankommen() {
    fahrt = 1; malen(1, 0);
    teil("titel").textContent = "Willkommen: " + neues.name + "!";
    teil("los").hidden = false; teil("los").textContent = "Loslegen"; teil("los").focus();
  }

  function punkt(text) { var li = document.createElement("li"); li.textContent = text; teil("liste").appendChild(li); }
  function geldspanne(g) { return g.auftrag.von.toLocaleString("de-DE") + " bis " + BI.leiste.euro.format(g.auftrag.bis); }

  // geschafft: true = gerade am Zahltag zum ersten Mal genug gespart
  function oeffnen(geschafft) {
    var s = aktion.holen(), f = BI.gebaeude.fortschritt(s.arbeit, s.figuren), euro = BI.leiste.euro;
    if (fenster.open || !f) return;
    alt = BI.gebaeude.jetzt(); neues = f.gebaeude; fertig = false; fahrt = 0;
    var teurer = (neues.preisFaktor || 1) / (alt.preisFaktor || 1), rest = s.arbeit.geld - neues.preis;
    var loehne = s.figuren.reduce(function (n, p) { return n + Math.round(BI.manager.teamlohn(p, BI.gebaeude.lohnNachUmzug(p)) * p.monatsAnteil) - Math.round(BI.manager.teamlohn(p) * p.monatsAnteil); }, s.loehne), fehlt = loehne - rest;
    teil("titel").textContent = geschafft ? "Geschafft: " + neues.name + "!" : "Umziehen: " + neues.name;
    teil("liste").textContent = "";
    punkt(neues.etagen + " Etagen mit " + BI.gebaeude.plaetze(neues) + " Plätzen statt " + BI.gebaeude.plaetze(alt) + ".");
    if (neues.auftrag && alt.auftrag) punkt("Ein Auftrag bringt " + geldspanne(neues) + " statt " + geldspanne(alt) + ".");
    var mehrLohn = Math.round(((neues.lohnFaktor || 1) / (alt.lohnFaktor || 1) - 1) * 100);
    if (teurer > 1) punkt("Upgrades kosten " + teurer.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + "-mal so viel" + (mehrLohn > 0 ? ", dein Team " + mehrLohn + " % mehr Lohn." : "."));
    punkt("Team, Manager und alles Gekaufte kommen mit.");
    teil("geld").textContent = "Danach bleiben " + euro.format(rest) + " auf dem Konto. Löhne in " + (s.tage === 1 ? "1 Tag: " : s.tage + " Tagen: ") + euro.format(loehne) +
      (fehlt > 0 ? ". Bis dahin musst du noch " + euro.format(fehlt) + " verdienen!" + (s.tage < 9 ? " Zieh lieber erst nach dem Zahltag um." : "") : ".");
    teil("geld").classList.toggle("rot", fehlt > 0);
    teil("angebot").hidden = false;
    teil("los").hidden = false; teil("los").textContent = "Umziehen für " + euro.format(neues.preis);
    teil("los").disabled = !BI.gebaeude.kannUmziehen(s.arbeit, s.figuren, s.kasse.offen);
    teil("spaeter").hidden = false;
    fenster.showModal(); fenster.scrollTop = 0;
    malen(0, 0);
  }

  function los() {
    if (fertig) { fenster.close(); return; }
    if (!aktion.umziehen()) return;   // ab hier ist alles gespeichert, die Fahrt ist nur fürs Auge
    fertig = true;
    teil("angebot").hidden = true; teil("spaeter").hidden = true; teil("los").hidden = true;
    teil("titel").textContent = "Alles einpacken ...";
    if (ruhig.matches) ankommen(); else fahren();
  }

  // holen() gibt { figuren, arbeit, kasse, loehne, tage } zurück, umziehen() erledigt es und gibt true zurück.
  function starten(a) {
    aktion = a;
    teil("los").addEventListener("click", los);
    teil("spaeter").addEventListener("click", function () { fenster.close(); });
    fenster.addEventListener("close", function () {
      lauf++;
      if (fertig && !BI.gebaeude.naechstes()) { fertig = false; BI.feier.oeffnen(); }   // ins letzte Gebäude eingezogen
    });
    window.addEventListener("resize", function () { if (fenster.open) { bild.width = 0; malen(fahrt, 0); } });
  }

  BI.umzug = { starten: starten, oeffnen: oeffnen };
})();
