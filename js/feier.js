// Die Abschlussfeier nach dem Einzug ins letzte Gebäude: Feuerwerk, dein Team und deine Statistik. Danach geht das Spiel weiter.
(function () {
  var M = BI.malen, W = BI.werkzeug, fenster = document.getElementById("feier"), bild = document.getElementById("feier-bild");
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");
  var holen = null, lauf = 0, gaeste = null, raketen = [], schnipsel = [];
  var FARBEN = ["#ffd75e", "#f0634f", "#7fe0a0", "#8fd0ec", "#ff9ecb"];
  function teil(id) { return document.getElementById("feier-" + id); }

  // ---------- Bild ----------
  function vorbereiten(figuren) {
    // Vorne die Leute vom ersten Tag, dahinter ein paar aus dem Team, aus jeder Abteilung gleich viele.
    var erste = figuren.filter(function (f) { return BI.config.mitarbeiter.indexOf(f.daten) >= 0; }), rest = figuren.filter(function (f) { return erste.indexOf(f) < 0; });
    gaeste = { vorn: erste, hinten: rest.slice(0, 12) };
    raketen = []; schnipsel = [];
    for (var i = 0; i < 7; i++) raketen.push({ x: 0.08 + ((i * 0.37) % 0.86), y: 0.1 + ((i * 0.23) % 0.3), start: i * 0.55, farbe: FARBEN[i % FARBEN.length] });
    for (i = 0; i < 70; i++) schnipsel.push({ x: Math.random(), y: Math.random(), tempo: 0.07 + Math.random() * 0.09, dreh: Math.random() * 6, farbe: FARBEN[i % FARBEN.length] });
  }

  function rakete(g, r, b, h, takt) {
    var t = (takt - r.start) % 3.85 / 1.6, x = r.x * b, y = r.y * h, weit = h * 0.24;
    if (takt < r.start || t > 1) return;
    if (t < 0.3) { var s = t / 0.3; M.linie(g, [[x, h * 0.7 + (y - h * 0.7) * s], [x, h * 0.7 + (y - h * 0.7) * s + 10]], 2, "#ffe9a3"); return; }
    var a = (t - 0.3) / 0.7, r2 = weit * (1 - Math.pow(1 - a, 3));
    g.globalAlpha = 1 - a * a;
    for (var i = 0; i < 16; i++) {
      var w = i * Math.PI / 8, l = r2 * (i % 2 ? 1 : 0.62), cx = x + Math.cos(w) * l, cy = y + Math.sin(w) * l + a * a * 14;
      M.linie(g, [[x + (cx - x) * 0.72, y + (cy - y) * 0.72], [cx, cy]], 2.2, r.farbe);   // Leuchtspur
      M.oval(g, cx, cy, 2.6, 2.6, i % 2 ? r.farbe : "#fff6dc");
    }
    g.globalAlpha = 1;
  }

  // Hände hoch. Bei 0.15 sind die Arme oben, ohne dass jemand gähnt.
  function jubel(g, f, x, y, m, takt, i) {
    var hupf = Math.abs(Math.sin(takt * 4 + i * 1.7)) * 5;
    g.save(); g.translate(x, y); g.scale(m, m);
    BI.person.malen(g, f.daten, 0, -hupf, { pose: "steht", ansicht: "vorn", takt: takt + i, stimmung: "gut", geste: "strecken", gesteAnteil: 0.15, spricht: i % 3 !== 1 });
    g.restore();
  }

  function malen(takt) {
    var b = bild.clientWidth, h = bild.clientHeight, d = Math.min(3, window.devicePixelRatio || 1), g = bild.getContext("2d"), i;
    if (!b || !h) return;
    if (bild.width !== Math.round(b * d) || bild.height !== Math.round(h * d)) { bild.width = Math.round(b * d); bild.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    var boden = h * 0.66, liste = BI.gebaeude.liste(), letztes = liste[liste.length - 1];
    g.fillStyle = M.verlauf(g, 0, 0, 0, boden, "#15304a", "#e79a6b"); g.fillRect(0, 0, b, h);
    for (i = 0; i < 26; i++) M.oval(g, (i * 0.618 % 1) * b, (i * 0.37 % 0.42) * h, 1, 1, "rgba(255,255,255,.7)");
    for (i = 0; i * 26 < b; i++) { var hoch = h * (0.1 + (i * 7 % 5) * 0.035); M.kasten(g, i * 26, boden - hoch, 23, hoch, 2, i % 2 ? "#3c5268" : "#465d72"); }
    raketen.forEach(function (r) { rakete(g, r, b, h, takt); });
    g.fillStyle = M.verlauf(g, 0, boden - 4, 0, h, "#5f9d62", "#3c7450"); g.fillRect(0, boden - 4, b, h);
    BI.weg.haus(g, letztes, b / 2, boden + h * 0.06, Math.min(b / 150, h * 0.5 / BI.weg.hoehe(letztes)));
    var m = h / 330, hinten = gaeste.hinten;
    var passt = Math.min(hinten.length, Math.max(4, Math.floor(b * 0.94 / (30 * m)))), platz = b * 0.94 / Math.max(1, passt);
    hinten.slice(0, passt).forEach(function (f, i) { jubel(g, f, b * 0.03 + platz * (i + 0.5), h * 0.86, m * 0.85, takt, i + 3); });
    gaeste.vorn.forEach(function (f, i) { jubel(g, f, b / 2 + (i - (gaeste.vorn.length - 1) / 2) * 50 * m, h * 0.98, m * 1.1, takt, i); });
    schnipsel.forEach(function (s) {
      var y = ((s.y + takt * s.tempo) % 1.05) * h, x = s.x * b + Math.sin(takt * 1.5 + s.dreh) * 9;
      g.save(); g.translate(x, y); g.rotate(s.dreh + takt * 2); g.fillStyle = s.farbe; g.fillRect(-3, -1.8, 6, 3.6 * Math.abs(Math.cos(takt * 3 + s.dreh)) + 0.6); g.restore();
    });
  }
  function abspielen() {
    var start = 0, nr = ++lauf;
    if (ruhig.matches) { malen(1.2); return; }   // ein stehendes Bild
    requestAnimationFrame(function schritt(t) {
      if (nr !== lauf || !fenster.open) return;
      if (!start) start = t;
      malen((t - start) / 1000);
      requestAnimationFrame(schritt);
    });
  }

  // ---------- Statistik ----------
  function n(zahl) { return Math.round(zahl).toLocaleString("de-DE"); }
  function dauer(s) { var m = Math.floor(s / 60), st = Math.floor(m / 60); return st ? n(st) + " Std. " + m % 60 + " Min." : m + " Min."; }
  function wann(tage) { var z = { tage: tage }; return "Woche " + BI.zeit.woche(z) + ", Tag " + BI.zeit.tag(z); }
  function kachel(eltern, wert, text) { var k = W.neu("div", "", eltern); W.neu("dt", "", k, text); W.neu("dd", "", k, wert); }
  function gruppe(titel) { if (titel) W.neu("h3", "ladenteil", teil("statistik"), titel); return W.neu("dl", "kacheln", teil("statistik")); }

  function fuellen(s) {
    var st = BI.statistik.stand(), euro = BI.leiste.euro, upgrades = 0, liste = BI.gebaeude.liste();
    BI.config.upgrades.forEach(function (u) { upgrades += BI.upgrades.stufe(u.id); });
    s.figuren.forEach(function (f) { upgrades += BI.platz.erreicht(f); });
    teil("titel").textContent = BI.durchgang.nr() > 1 ? "Dein Imperium steht, zum " + BI.durchgang.nr() + ". Mal!" : "Dein Imperium steht!";
    teil("text").textContent = "Angefangen hast du im " + liste[0].name + " mit " + BI.config.mitarbeiter.length + " Leuten. Jetzt gehört dir das größte Gebäude im Spiel: " + liste[liste.length - 1].name + ".";
    teil("statistik").textContent = "";
    var g = gruppe("");
    kachel(g, n(s.arbeit.erledigt), "Aufträge abgerechnet");
    kachel(g, n(s.figuren.length - BI.config.mitarbeiter.length), "Leute eingestellt");
    kachel(g, n(BI.manager.pulte().filter(function (p) { return BI.manager.von(p.abt.id, p.etage); }).length), "Manager im Team");
    kachel(g, n(upgrades), "Upgrades eingebaut");
    // Ältere Spielstände haben das erst später mitgezählt. Das steht dann dabei.
    if (st.ab !== null) g = gruppe("Mitgezählt seit " + wann(st.ab));
    kachel(g, dauer(st.sekunden), "Spielzeit");
    kachel(g, euro.format(st.verdient), "Verdient");
    kachel(g, euro.format(st.loehne), "Löhne bezahlt");
    kachel(g, euro.format(st.groesster), "Größter Auftrag");
    if (BI.durchgang.nr() > 1) {
      var alle = BI.durchgang.gesamt(s.arbeit.erledigt);
      g = gruppe("Alle " + BI.durchgang.nr() + " Durchgänge zusammen" + (alle.luecke ? " (nur, was mitgezählt wurde)" : ""));
      kachel(g, dauer(alle.sekunden), "Spielzeit");
      kachel(g, n(alle.auftraege), "Aufträge abgerechnet");
      kachel(g, euro.format(alle.verdient), "Verdient");
      kachel(g, euro.format(alle.groesster), "Größter Auftrag");
    }
    teil("plus").hidden = !BI.durchgang.kann();
    var wege = liste.filter(function (b) { return st.einzuege[b.id] !== undefined; });
    teil("weg").hidden = !wege.length;
    teil("weg").textContent = "";
    if (wege.length) W.neu("h3", "ladenteil", teil("weg"), "Deine Umzüge");
    var ol = wege.length && W.neu("ol", "", teil("weg"));
    wege.forEach(function (b) { var li = W.neu("li", "", ol); W.neu("span", "", li, b.name); W.neu("span", "", li, wann(st.einzuege[b.id])); });
    teil("dank").textContent = "Vom ersten Tag an dabei: " + BI.config.mitarbeiter.map(function (m) { return m.name; }).join(", ").replace(/, ([^,]*)$/, " und $1") + ".";
  }

  function oeffnen() {
    if (fenster.open) return;
    var s = holen();
    fuellen(s); vorbereiten(s.figuren);
    fenster.showModal(); fenster.scrollTop = 0;
    abspielen();
  }

  // holenNeu() gibt { figuren, arbeit } zurück.
  function starten(holenNeu) {
    holen = holenNeu;
    teil("weiter").addEventListener("click", function () { fenster.close(); });
    teil("plus").addEventListener("click", function () { fenster.close(); BI.durchgangfenster.oeffnen(); });
    fenster.addEventListener("close", function () { lauf++; });
    window.addEventListener("resize", function () { if (fenster.open && ruhig.matches) malen(1.2); });
  }

  BI.feier = { starten: starten, oeffnen: oeffnen };
})();
