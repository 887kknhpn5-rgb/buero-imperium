// Alles, was man vom Paket sieht: das Paket selbst, der Knopf oben links, das Glücksrad und die laufenden Boni.
(function () {
  var M = BI.malen, W = BI.werkzeug, fenster = document.getElementById("paket"), bild = document.getElementById("paket-bild");
  var knopf = document.getElementById("paketknopf"), anzeige = document.getElementById("boni"), ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");
  var holen = null, danach = null, lauf = 0, phase = "zu", winkel = 0, treffer = null;   // phase: zu | auspacken | bereit | dreht | fertig
  var AUSPACKEN = 1.1, DREHEN = 4.6, KONFETTI = 2.2, konfetti = null, DUNKEL = "#1d3a45", VOLL = Math.PI * 2;
  function teil(id) { return document.getElementById("paket-" + id); }

  // ---------- Das Paket. x = Mitte, y = Boden, auf: 0 = zu, 1 = Deckel ganz weg ----------
  function karton(g, x, y, m, auf, hoch) {   // hoch = wie weit es gerade in der Luft ist
    g.save(); g.translate(x, y); g.scale(m, m);
    M.schatten(g, 0, 0, 25, 6); g.translate(0, -(hoch || 0) / m);
    M.kasten(g, -20, -28, 40, 28, 2, "#d9483b"); M.kasten(g, -20, -5, 40, 5, 2, "#b0352b");
    M.kasten(g, -4, -28, 8, 28, 0, "#ffd75e");
    if (auf < 1) {
      g.save(); g.globalAlpha = 1 - auf; g.translate(auf * 22, -auf * 34); g.rotate(auf * 0.9);
      M.kasten(g, -23, -36, 46, 10, 2, "#ee6553"); M.kasten(g, -4, -36, 8, 10, 0, "#ffe694");
      M.oval(g, -7, -39, 7, 4, "#ffd75e"); M.oval(g, 7, -39, 7, 4, "#ffd75e"); M.oval(g, 0, -38, 3, 3, "#fff3c4");
      g.restore();
    }
    g.restore();
  }

  // ---------- Das Paket im Büro: fliegt zur Tür herein, landet daneben, leuchtet und hüpft, bis man es öffnet ----------
  var GROSS = 1.7, FLUG = 1.3, ankunft = null;   // FLUG = Spielsekunden

  // p = Platz neben der Tür, zeigen(name, y, rand, abstand, malen) malt mit x, y des Pakets als Bezug (siehe zeichnen.js)
  function imRaum(p, tuer, t, an, sichtbar, zeigen) {
    if (!BI.paket.da()) { ankunft = null; return; }
    if (ankunft === null && !sichtbar([p.x - 40, p.y - 70, p.x + 40, p.y])) return;   // die Ankunft wartet, bis man hinschaut
    if (ankunft === null || t < ankunft) ankunft = ruhig.matches ? t - 99 : t;
    var s = (t - ankunft) / FLUG, m = an ? GROSS * 1.08 : GROSS;
    if (s < 1) {
      var w = 1 - (1 - s) * (1 - s), hoch = s < 0.6 ? 70 * Math.sin(s / 0.6 * Math.PI) : 22 * Math.sin((s - 0.6) / 0.4 * Math.PI);
      zeigen("paket", p.y, [-120, -190, 120, 14], 0, function (g) {
        karton(g, tuer.x + (p.x - tuer.x) * w, tuer.y + 8 + (p.y - tuer.y - 8) * w, m * (0.45 + 0.55 * w), 0, hoch);
      });
      return;
    }
    zeigen("paket-licht", tuer.y + 1, [-94, -128, 94, 60], BI.zwischenbild.LANGSAM, function (g) { licht(g, p.x, p.y - 34, ruhig.matches ? 0 : t); });
    var h = ruhig.matches ? 0 : (t - ankunft - FLUG) % 1.7, hopp = h < 0.45 ? 20 * Math.sin(h / 0.45 * Math.PI) : h < 0.7 ? 7 * Math.sin((h - 0.45) / 0.25 * Math.PI) : 0;
    zeigen("paket", p.y, [-50, -140, 50, 14], 0, function (g) {
      karton(g, p.x, p.y, m, 0, hopp);
      var o = p.y - 104 - (ruhig.matches ? 0 : Math.sin(t * 4) * 5);   // Pfeil darüber
      M.vieleck(g, [[p.x - 17, o - 14], [p.x + 17, o - 14], [p.x, o + 9]], "#12262e"); M.vieleck(g, [[p.x - 11, o - 11], [p.x + 11, o - 11], [p.x, o + 4]], "#ffd75e");
    });
  }

  function licht(g, x, y, t) {
    var r = 92, v = g.createRadialGradient(x, y, 10, x, y, r);
    v.addColorStop(0, "rgba(255,226,120,.95)"); v.addColorStop(0.5, "rgba(255,215,94,.45)"); v.addColorStop(1, "rgba(255,215,94,0)");
    g.save(); g.globalAlpha = 0.85 + 0.15 * Math.sin(t * 3); g.fillStyle = v;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.beginPath();
    for (var i = 0; i < 10; i++) { var a = t * 0.35 + i * VOLL / 10; g.moveTo(x, y); g.arc(x, y, r, a, a + VOLL / 26); g.closePath(); }
    g.fill(); g.restore();
  }

  // ---------- Glücksrad: Jedes Feld ist genau so groß wie seine Chance ----------
  function felder() {
    var von = 0, alle = BI.paket.gesamt();
    return BI.config.paket.gewinne.map(function (e) { var f = { gewinn: e, von: von, bis: von + e.chance / alle * VOLL }; von = f.bis; return f; });
  }
  function rad(g, x, y, r) {
    M.oval(g, x, y + 5, r + 9, r + 9, "rgba(0,0,0,.25)"); M.oval(g, x, y, r + 8, r + 8, "#12262e"); M.oval(g, x, y, r + 4, r + 4, "#ffd75e");
    felder().forEach(function (f) {
      var e = f.gewinn, a = f.von + winkel - Math.PI / 2, b = f.bis + winkel - Math.PI / 2, schmal = f.bis - f.von < 0.35;
      g.globalAlpha = 1;
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, b); g.closePath();
      g.fillStyle = treffer && treffer !== e ? M.mix(e.farbe, "#12262e", 0.65) : e.farbe; g.fill();
      g.lineWidth = 1.5; g.strokeStyle = "#12262e"; g.stroke();
      if (treffer && treffer !== e) g.globalAlpha = 0.45;
      g.save(); g.translate(x, y); g.rotate((a + b) / 2);
      M.schrift(g, e.kurz, r - 9, 0, schmal ? r * 0.085 : r * 0.115, e.dunkel ? DUNKEL : "#ffffff", "right");
      g.restore();
    });
    g.globalAlpha = 1;
    M.oval(g, x, y, r * 0.17, r * 0.17, "#12262e"); M.oval(g, x, y, r * 0.13, r * 0.13, "#ffd75e"); M.stern(g, x, y, r * 0.09, DUNKEL);
    M.vieleck(g, [[x - 13, y - r - 14], [x + 13, y - r - 14], [x, y - r + 13]], "#12262e"); M.vieleck(g, [[x - 9, y - r - 11], [x + 9, y - r - 11], [x, y - r + 7]], "#ffffff");
  }

  function malen(t) {   // t = Sekunden seit Beginn der Phase
    var b = bild.clientWidth, h = bild.clientHeight, d = Math.min(3, window.devicePixelRatio || 1), g = bild.getContext("2d");
    if (!b || !h) return;
    if (bild.width !== Math.round(b * d) || bild.height !== Math.round(h * d)) { bild.width = Math.round(b * d); bild.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, b, h);
    var r = Math.min(b / 2, h / 2) - 18, x = b / 2, y = h / 2 + 3, gross = 1;
    if (phase === "auspacken") {   // erst wackeln, dann springt der Deckel auf und das Rad wächst heraus
      var s = Math.min(1, t / AUSPACKEN), auf = Math.max(0, (s - 0.4) / 0.6), wackeln = s < 0.4 ? Math.sin(t * 38) * 4 : 0;
      gross = auf * auf * (3 - 2 * auf);
      g.globalAlpha = 1 - gross; karton(g, x + wackeln, h * 0.72, h / 95, auf); g.globalAlpha = 1;
      if (gross < 0.05) return;
    }
    g.save(); g.translate(x, y); g.scale(gross, gross); rad(g, 0, 0, r); g.restore();
    if (konfetti) konfetti.forEach(function (k) {   // springt am Zeiger auf und rieselt über das Rad
      var weg = (1 - Math.exp(-2.2 * t)) / 2.2;
      g.save(); g.globalAlpha = Math.min(1, (KONFETTI - t) / 0.6);
      g.translate(x + k.vx * r * weg, y - r + (k.vy * weg + 0.55 * t * t) * r); g.rotate(k.dreh * t + k.dreh); g.scale(1, Math.cos(k.dreh * 1.4 * t));
      g.fillStyle = k.farbe; g.fillRect(-k.gr, -k.gr * 0.6, k.gr * 2, k.gr * 1.2); g.restore();
    });
  }

  function konfettiNeu() {
    var farben = ["#ffd75e", "#ee6553", "#35a874", "#5bb8d9", "#ffffff"], stuecke = [];
    for (var i = 0; i < 32; i++) stuecke.push({ vx: (Math.random() - 0.5) * 5, vy: -0.2 - Math.random() * 0.9, dreh: (Math.random() - 0.5) * 12, gr: 3.5 + Math.random() * 2.5, farbe: farben[i % farben.length] });
    return stuecke;
  }

  function abspielen(dauer, bei, ende) {
    var start = 0, nr = ++lauf;
    if (ruhig.matches) { bei(1); ende(); return; }
    requestAnimationFrame(function schritt(z) {
      if (nr !== lauf || !fenster.open) return;
      if (!start) start = z;
      var t = (z - start) / 1000;
      if (t >= dauer) { bei(1); ende(); return; }
      bei(t / dauer); malen(t);
      requestAnimationFrame(schritt);
    });
  }

  // ---------- Texte ----------
  function dauer(s) {
    var w = s / (BI.config.zeit.sekundenProTag * BI.config.zeit.tageProWoche);
    return s >= 300 ? Math.round(s / 60) + " Minuten" : w === 1 ? "1 Woche" : w.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " Wochen";
  }
  function titel(e) { return e.name + (e.sekunden ? ", " + dauer(e.sekunden) : ""); }
  function uhrzeit(s) { s = Math.ceil(s); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function meldung(r) { return "Aus dem Paket: " + titel(r.gewinn) + (r.betrag ? ", " + BI.leiste.euro.format(r.betrag) : "") + "."; }

  // ---------- Fenster ----------
  function liste() {
    var ul = teil("liste"), alle = BI.paket.gesamt();
    ul.textContent = "";
    BI.config.paket.gewinne.forEach(function (e) {
      var li = W.neu("li", "", ul), punkt = W.neu("i", "", li);
      punkt.style.background = e.farbe;
      W.neu("span", "", li, titel(e)); W.neu("b", "", li, (e.chance / alle * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + "\u00a0%");
    });
  }

  function oeffnen() {
    if (fenster.open || !BI.paket.da()) return;
    treffer = konfetti = null; winkel = 0; phase = "auspacken";
    teil("titel").textContent = "Ein Paket für dich!";
    teil("text").textContent = "Dreh am Rad! Große Felder kommen öfter.";
    teil("los").textContent = "Drehen"; teil("los").disabled = true;
    teil("liste").hidden = false; liste();
    fenster.showModal(); fenster.scrollTop = 0;
    abspielen(AUSPACKEN, function () {}, function () { phase = "bereit"; malen(0); teil("los").disabled = false; teil("los").focus(); });
  }

  function los() {
    if (phase === "fertig") { fenster.close(); return; }
    if (phase !== "bereit") return;
    var e = BI.paket.drehen(), f = e && felder().filter(function (k) { return k.gewinn === e; })[0];
    if (!e) { fenster.close(); return; }
    danach(null);   // gleich speichern: Das Ergebnis steht fest
    phase = "dreht"; teil("los").disabled = true;
    var ziel = 6 * VOLL - (f.von + (f.bis - f.von) * (0.15 + Math.random() * 0.7));
    abspielen(DREHEN, function (s) { winkel = ziel * (1 - Math.pow(1 - s, 3.4)); }, function () { zeigen(gutschreiben()); });
  }

  function gutschreiben() {
    var s = holen(), r = BI.paket.einloesen(s.arbeit, s.figuren);
    if (r) danach(r);
    return r;
  }

  function zeigen(r) {
    phase = "fertig"; treffer = r.gewinn; malen(0);
    teil("titel").textContent = titel(r.gewinn) + "!";
    teil("text").textContent = r.gewinn.text.replace("#", BI.leiste.euro.format(r.betrag)) + (r.gewinn.bonus ? " Die Zeit läuft nur, wenn das Spiel läuft." : "");
    teil("liste").hidden = true;
    teil("los").textContent = "Weiter"; teil("los").disabled = false; teil("los").focus();
    if (ruhig.matches) return;
    konfetti = konfettiNeu();
    abspielen(KONFETTI, function () {}, function () { konfetti = null; malen(0); });
  }

  // ---------- Unten rechts: wartendes Paket und laufende Boni ----------
  var chips = {};
  function anzeigen() {
    var da = BI.paket.da();
    if (knopf.hidden === da) knopf.hidden = !da;
    Object.keys(chips).forEach(function (id) {
      var k = chips[id], t = BI.paket.laeuft(id) ? uhrzeit(BI.paket.rest(id)) : "";
      if (k.stand === t) return;
      k.stand = t; k.chip.hidden = !t; k.zeit.textContent = t;
    });
  }

  // holenNeu() gibt { figuren, arbeit } zurück. danachNeu(ergebnis) speichert, ergebnis ist null direkt nach dem Drehen.
  function starten(holenNeu, danachNeu) {
    holen = holenNeu; danach = danachNeu;
    Object.keys(BI.config.paket.boni).forEach(function (id) {
      var b = BI.config.paket.boni[id], chip = W.neu("li", "", anzeige);
      chip.hidden = true; chip.style.setProperty("--bonus", b.farbe);
      W.neu("span", "", chip, b.name);
      chips[id] = { chip: chip, zeit: W.neu("b", "", chip), stand: "" };
    });
    var klein = knopf.querySelector("canvas"), g = klein.getContext("2d");
    karton(g, klein.width / 2, klein.height - 14, klein.width / 60, 0);
    knopf.addEventListener("click", oeffnen);
    teil("los").addEventListener("click", los);
    W.schliessbar(fenster, teil("zu"));
    fenster.addEventListener("close", function () {
      lauf++;
      if (phase === "dreht") { var r = gutschreiben(); if (r) BI.hinweis.zeigen(meldung(r)); }   // mitten im Drehen geschlossen: Der Gewinn zählt trotzdem
      phase = "zu";
    });
    window.addEventListener("resize", function () { if (fenster.open && (phase === "bereit" || phase === "fertig")) malen(0); });
  }

  // Wurde die Seite mitten im Drehen geschlossen, gibt es den Gewinn beim nächsten Start. Gibt den Text dazu zurück.
  function nachholen() { var r = BI.paket.offen() && gutschreiben(); return r ? meldung(r) : ""; }

  BI.paketfenster = { starten: starten, oeffnen: oeffnen, anzeigen: anzeigen, nachholen: nachholen, karton: karton, imRaum: imRaum };
})();
