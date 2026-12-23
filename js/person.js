// Malt einen Menschen: von vorn, von hinten, von der Seite oder sitzend. Und die Smileys.
(function () {
  var M = BI.malen;

  // x, y = Füße. Größe etwa 95 Einheiten.
  function person(g, m, x, y, o) {
    if (o.pose !== "sitzt") M.schatten(g, x, y, 15, 5);
    var phase = o.takt * 9.5, s = o.pose === "laeuft" ? Math.sin(phase) : 0;
    var hub = o.pose === "laeuft" ? Math.abs(Math.cos(phase)) * 1.8 : Math.sin(o.takt * 1.8) * 0.4;
    g.save(); g.translate(x, y);
    if (o.ansicht === "seite" && o.pose !== "sitzt") {
      if (o.blick < 0) g.scale(-1, 1);
      seite(g, m, s, hub, o);
    } else gerade(g, m, s, hub, o);
    g.restore();
  }

  function bein(g, m, huefteX, fussX, heben) {
    M.linie(g, [[huefteX, -40], [(huefteX + fussX) / 2, -21 - heben * 0.4], [fussX, -5 - heben]], 8.5, m.hose);
    M.oval(g, fussX, -2.5 - heben, 5.4, 3.4, m.schuhe);
  }

  function gerade(g, m, s, hub, o) {
    var hinten = o.ansicht === "hinten", sitzt = o.pose === "sitzt";
    if (!sitzt || o.beine) {
      bein(g, m, -4.8, -5.2, Math.max(0, s) * 6);
      bein(g, m, 4.8, 5.2, Math.max(0, -s) * 6);
    }
    g.translate(0, -hub);
    if (!hinten) haareHinten(g, m);

    // Hals und Oberkörper
    M.kasten(g, -4, -76, 8, 13, 3, M.dunkler(m.haut, 0.14));
    g.beginPath();
    g.moveTo(-7, -69); g.quadraticCurveTo(-15, -68, -15.5, -60);
    g.lineTo(-11.5, -47); g.lineTo(-12, -35); g.quadraticCurveTo(0, -32, 12, -35);
    g.lineTo(11.5, -47); g.lineTo(15.5, -60); g.quadraticCurveTo(15, -68, 7, -69);
    g.closePath();
    g.fillStyle = M.verlauf(g, -15, 0, 15, 0, M.heller(m.oben, 0.1), M.dunkler(m.oben, 0.16)); g.fill();
    if (!hinten) {
      M.vieleck(g, [[-6, -70], [6, -70], [0, -50]], m.hemd);
      M.vieleck(g, [[-4, -72], [4, -72], [0, -66]], M.dunkler(m.haut, 0.08));
      if (m.krawatte) M.vieleck(g, [[-1.8, -66], [1.8, -66], [2.6, -54], [0, -50], [-2.6, -54]], m.krawatte);
      M.linie(g, [[-6.5, -69.5], [0, -50], [6.5, -69.5]], 1.4, M.dunkler(m.oben, 0.3));
      M.linie(g, [[0, -49], [0, -35]], 1.1, M.dunkler(m.oben, 0.3));
    }

    // Arme
    var aermel = M.dunkler(m.oben, 0.1);
    var geste = o.geste || "", t = o.gesteAnteil || 0, rein = Math.min(1, t * 6, (1 - t) * 6);   // weich hin und zurück
    var streckt = geste === "strecken", telefon = geste === "telefon", handy = geste === "handy", denkt = geste === "denken";
    var trinkt = geste === "trinken" || (o.pose === "sitzt" && o.traegt === "flasche" && !o.spricht && o.takt % 5 > 3);
    var mund = o.spricht || (telefon && Math.sin(o.takt * 0.9) > -0.3);
    var akte = geste === "akte";
    var raucht = o.traegt === "zigarette", zug = raucht ? Math.max(0, Math.min(1, Math.sin(o.takt * 1.5) * 3 - 1)) : 0;   // 1 = Zigarette am Mund
    var gesicht = {
      neigen: (sitzt && !geste ? Math.sin(o.takt * 0.7) * 1.2 : 0) + (geste === "klingeln" ? -2.4 : 0) + (akte ? Math.sin(o.takt * 1.6) * 1.4 : 0) + (o.schaut || 0) * 2.6,
      runter: handy || akte ? 1.4 * rein : 0,
      offen: mund && Math.sin(o.takt * 14) > 0,
      gaehnt: streckt && rein > 0.9,
      stimmung: o.stimmung
    };
    // Sonst liegt der Kopf vor den Armen. Geht eine Hand zum Gesicht, kommt der Kopf zuerst.
    var kopfZuerst = streckt || telefon || denkt || trinkt || zug > 0;
    if (kopfZuerst) kopf(g, m, o.takt, hinten, gesicht);
    [-1, 1].forEach(function (k) {
      var ell, hand, dinge = "";
      if (sitzt) {
        var tippt = o.beine || o.spricht || handy || akte ? 0 : Math.sin(o.takt * 15 + k * 1.4) * 1.2;
        ell = [k * 19, -47]; hand = [k * 9, -38 + tippt];
      } else if (o.pose === "steht" && hinten) {
        ell = [k * 18, -54]; hand = [k * 10, -58 + Math.sin(o.takt * 3 + k) * 1.5];
      } else {
        ell = [k * 17.5, -50 + s * k * 1.5]; hand = [k * 16, -37 + s * k * 4];
      }
      function zu(e, h) {
        ell = [ell[0] + (e[0] - ell[0]) * rein, ell[1] + (e[1] - ell[1]) * rein];
        hand = [hand[0] + (h[0] - hand[0]) * rein, hand[1] + (h[1] - hand[1]) * rein];
      }
      if (streckt) zu([k * 21, -78], [k * 13, -107]);
      else if (telefon && k < 0) { zu([-20, -55], [-11, -80]); dinge = "hoerer"; }
      else if (handy) { zu([k * 18, -50], [k * 3 - 1, -52]); if (k > 0) dinge = "handy"; }
      else if (akte) zu([k * 19, -50], [k * 13, -50]);
      else if (denkt && k > 0) zu([18, -53], [5, -73]);
      else if (geste === "trinken" && k < 0) { zu([-20, -52], [-5, -61]); dinge = o.trinkt || "flasche"; }
      else if (raucht && k < 0) {
        ell = [-20, -51]; hand = [-17 + zug * 9, -57 - zug * 18]; dinge = "zigarette";
      } else if (o.traegt && k < 0 && !hinten) {
        ell = [-19, -51]; hand = trinkt ? [-5, -61] : [-9, -51]; dinge = o.traegt;
      } else if (o.spricht && k > 0) { ell = [20, -52]; hand = [17, -58 + Math.sin(o.takt * 6) * 3]; }
      var vorn = dinge === "handy";
      if (dinge && !vorn) ding(g, dinge, hand[0] - (telefon ? 1 : 0), hand[1] - 2);
      M.linie(g, [[k * 13, -63.5], ell, hand], 6.6, aermel);
      M.oval(g, hand[0], hand[1] + (streckt ? 2 - 5 * rein : 2), 3.2, 3.4, m.haut);
      if (vorn) ding(g, dinge, hand[0] - 2, hand[1] - 1);
    });
    if (!kopfZuerst) kopf(g, m, o.takt, hinten, gesicht);
    if (akte && rein > 0.5) offenerOrdner(g, o.takt);
    if (raucht) rauch(g, o.takt, zug);
  }

  // Kleine Wolken steigen von der Zigarette auf und lösen sich auf.
  function rauch(g, takt, zug) {
    for (var i = 0; i < 4; i++) {
      var t = (takt * 0.45 + i / 4) % 1, r = 1.6 + t * 4.4;
      M.oval(g, -23 + zug * 8 + Math.sin(takt * 1.3 + i * 2 + t * 4) * 3, -64 - zug * 16 - t * 34, r, r * 0.85, "rgba(225,232,235," + (0.75 * (1 - t)).toFixed(2) + ")");
    }
  }

  // Aufgeschlagener Ordner, von hinten gesehen. Ab und zu wird umgeblättert.
  function offenerOrdner(g, takt) {
    var um = Math.max(0, Math.sin(takt * 2.4));
    M.vieleck(g, [[-13, -63], [0, -60], [13, -63], [13, -46], [0, -43], [-13, -46]], "#ffffff");
    if (um > 0) M.vieleck(g, [[0, -61], [11 - um * 20, -66 - um * 2], [11 - um * 20, -52], [0, -45]], "#e8eded");
    M.vieleck(g, [[-14, -60], [0, -57], [0, -41], [-14, -44]], "#3f7fa6"); M.vieleck(g, [[14, -60], [0, -57], [0, -41], [14, -44]], "#356c8e");
  }

  // Was man in der Hand hält oder auf dem Tisch abstellt. x, y ist die Stelle, an der man es greift.
  function ding(g, art, x, y) {
    var i;
    if (art === "handy") M.kasten(g, x - 3.5, y - 7, 7, 12, 1.5, "#20282d");
    else if (art === "zigarette") {
      M.linie(g, [[x + 3, y], [x - 5, y - 2]], 2.4, "#ffffff"); M.linie(g, [[x + 3, y], [x + 1.5, y - 0.4]], 2.4, "#e0a05a"); M.oval(g, x - 6, y - 2.2, 1.6, 1.6, "#f0634f");
    } else if (art === "hoerer") {
      M.linie(g, [[x, y - 8], [x - 2.5, y], [x, y + 8]], 4, "#27333a"); M.oval(g, x + 1, y - 8, 3.4, 3, "#27333a"); M.oval(g, x + 1, y + 8, 3.4, 3, "#27333a");
    } else if (art === "ordner") {
      M.kasten(g, x - 6, y - 14, 17, 22, 1.5, "#1f6a48"); M.kasten(g, x - 7, y - 14, 5, 22, 1, "#2f8f63"); M.kasten(g, x - 6, y - 10, 3, 8, 0.5, "#ffffff");
    } else if (art === "flasche") {
      M.kasten(g, x - 2, y - 15, 4, 4, 1, "#2f7fc0"); M.kasten(g, x - 4, y - 11.5, 8, 18, 3, "#8fd0ec");
      g.fillStyle = "#ffffff"; g.fillRect(x - 4, y - 4, 8, 5); g.fillStyle = "#2f7fc0"; g.fillRect(x - 4, y - 2.4, 8, 1.8);
    } else if (art === "tasse") {
      g.beginPath(); g.arc(x + 5, y - 1, 3, 0, Math.PI * 2); g.lineWidth = 1.8; g.strokeStyle = "#ffffff"; g.stroke();
      M.kasten(g, x - 5, y - 6, 10, 11, 2.5, "#ffffff"); M.kasten(g, x - 5, y - 1, 10, 3, 0, "#d9583b"); M.oval(g, x, y - 5.5, 4.2, 1.5, "#5a3520");
    } else if (art === "snack") {
      M.vieleck(g, [[x - 5, y - 9], [x + 5, y - 9], [x + 6, y + 6], [x - 6, y + 6]], "#eeb032"); M.kasten(g, x - 5.5, y - 10, 11, 2.5, 0.5, "#c98a1e"); M.oval(g, x, y - 1, 3.6, 3.6, "#d9583b");
    } else if (art === "hefter") {
      M.kasten(g, x - 6, y - 12, 16, 20, 1.5, "#b3402f"); M.kasten(g, x - 4, y - 13, 15, 19, 1, "#ffffff"); M.kasten(g, x - 7, y - 11, 16, 20, 1.5, "#d9583b");
      M.kasten(g, x - 3, y - 7, 9, 5, 0.5, "#fff3e6");
    } else {
      if (art === "stapel") for (i = 4; i > 0; i--) M.kasten(g, x - 5 + i * 0.9, y - 11 + i * 0.9, 14, 18, 1, i % 2 ? "#bcc5c8" : "#eef1f1");
      M.kasten(g, x - 5, y - 11, 14, 18, 1, "#ffffff");
      g.fillStyle = "#9aa9ad"; for (i = 0; i < 4; i++) g.fillRect(x - 2.5, y - 8 + i * 3.4, 9, 1);
    }
  }

  function haareHinten(g, m) {
    if (m.frisur === "lang") M.kasten(g, -12.5, -95, 25, 37, 11, M.dunkler(m.haare, 0.22));
    if (m.frisur === "dutt") M.oval(g, 0, -99, 6, 5.5, m.haare);
  }

  function kopf(g, m, takt, hinten, gesicht) {
    var y = -84, haut = m.haut;
    if (!hinten) {
      M.oval(g, -9.6, y + 1, 2, 3, M.dunkler(haut, 0.1));
      M.oval(g, 9.6, y + 1, 2, 3, M.dunkler(haut, 0.1));
      // Gesicht mit schmalerem Kinn
      g.beginPath();
      g.moveTo(-9.6, y - 3); g.bezierCurveTo(-10, y + 7, -5, y + 11.5, 0, y + 11.5);
      g.bezierCurveTo(5, y + 11.5, 10, y + 7, 9.6, y - 3); g.bezierCurveTo(9, y - 14, -9, y - 14, -9.6, y - 3);
      g.fillStyle = M.verlauf(g, -9, 0, 10, 0, M.heller(haut, 0.12), M.dunkler(haut, 0.06)); g.fill();
      if (m.bart) {
        g.beginPath(); g.moveTo(-9.3, y + 1); g.bezierCurveTo(-9, y + 9, -5, y + 12, 0, y + 12);
        g.bezierCurveTo(5, y + 12, 9, y + 9, 9.3, y + 1);
        g.bezierCurveTo(7, y + 6, 4, y + 4, 0, y + 4); g.bezierCurveTo(-4, y + 4, -7, y + 6, -9.3, y + 1);
        g.fillStyle = M.mix(m.haare, haut, 0.4); g.fill();
      }
      var n = gesicht.neigen, zu = gesicht.gaehnt || takt % 4.3 < 0.13;
      var boese = gesicht.stimmung === "schlecht" ? 1.5 : 0;   // Brauen innen nach unten
      var braue = takt % 9 > 7.8 ? 1.2 : 0, ab = gesicht.runter;
      [-3.8, 3.8].forEach(function (k) {
        M.linie(g, [[k - 1.8 + n, y - 4 - braue + (k > 0 ? boese : 0)], [k + 1.8 + n, y - 4.3 - braue + (k < 0 ? boese : 0)]], 1.1, M.dunkler(m.haare, 0.1));
        if (zu) M.linie(g, [[k - 1.6 + n, y], [k + 1.6 + n, y]], 1, "#2a2020");
        else { M.oval(g, k + n, y, 2.1, 1.8, "#ffffff"); M.oval(g, k + n * 1.25, y + 0.1 + ab * 0.6, 1.2, 1.5, "#2a2020"); }
      });
      M.linie(g, [[n + 0.4, y + 1.5], [n + 1.3, y + 4]], 0.9, M.dunkler(haut, 0.25));
      if (gesicht.offen || gesicht.gaehnt) M.oval(g, n, y + 6.8, 2.3, gesicht.gaehnt ? 2.7 : 1.7, "#7a2f2c");
      else {
        g.beginPath();
        if (gesicht.stimmung === "schlecht") g.arc(n, y + 9, 2.8, Math.PI + 0.4, -0.4);
        else if (gesicht.stimmung === "mittel") { g.moveTo(n - 2.4, y + 7); g.lineTo(n + 2.4, y + 7); }
        else g.arc(n, y + 5.2, 2.8, 0.25, Math.PI - 0.25);
        g.lineWidth = 1.2; g.strokeStyle = m.bart ? "#7a3f36" : "#a4483f"; g.stroke();
      }
      if (m.brille) {
        g.lineWidth = 0.9; g.strokeStyle = "#1c1c22";
        [-4, 4].forEach(function (k) { M.form(g, k - 3.1 + n, y - 2.4, 6.2, 5, 2); g.stroke(); });
        M.linie(g, [[-0.9 + n, y - 0.6], [0.9 + n, y - 0.6]], 0.9, "#1c1c22");
      }
      // Haare vorn
      g.beginPath();
      if (m.frisur === "kurz") {
        g.moveTo(-10.2, y - 1); g.bezierCurveTo(-12, y - 15, -3, y - 16.5, 2, y - 15.5);
        g.bezierCurveTo(9, y - 15.5, 11.5, y - 9, 10.2, y - 1);
        g.bezierCurveTo(9, y - 6, 7, y - 8, 3, y - 7.5); g.bezierCurveTo(-2, y - 6.5, -6, y - 8, -8, y - 6);
        g.closePath();
      } else if (m.frisur === "lang") {
        g.moveTo(-10, y + 15); g.bezierCurveTo(-13.5, y + 2, -14, y - 15.5, 0, y - 15.5);
        g.bezierCurveTo(14, y - 15.5, 13.5, y + 2, 10.5, y + 15);
        g.bezierCurveTo(8, y + 6, 11, y - 2, 6, y - 7.5); g.bezierCurveTo(1, y - 6, -5, y - 5, -8, y - 1.5);
        g.bezierCurveTo(-9.5, y + 5, -7.5, y + 9, -10, y + 15);
      } else {
        g.moveTo(-10, y); g.bezierCurveTo(-12, y - 15.5, 12, y - 15.5, 10, y);
        g.bezierCurveTo(8.5, y - 7, 4, y - 9, 0, y - 8.8); g.bezierCurveTo(-4, y - 9, -8.5, y - 7, -10, y);
      }
      g.fillStyle = M.verlauf(g, -8, y - 14, 8, y, M.heller(m.haare, 0.16), m.haare); g.fill();
    } else {
      if (m.frisur === "lang") M.kasten(g, -12, y - 14, 24, 33, 11, m.haare);
      else {
        M.oval(g, 0, y - 1, 10, 12, m.haut);
        M.kasten(g, -10.5, y - 14.5, 21, 22, 10, m.haare);
        if (m.frisur === "dutt") M.oval(g, 0, y - 13, 6, 5.5, M.heller(m.haare, 0.1));
      }
    }
  }

  function seite(g, m, s, hub, o) {
    function schreiten(k, farbe) {   // ein Bein, k = Schwung von -1 bis 1
      var fx = k * 13, heben = Math.max(0, -k) * 3;
      M.linie(g, [[0, -40], [k * 6 + 2, -22], [fx, -5 - heben]], 8.5, farbe);
      M.oval(g, fx + 2.5, -2.8 - heben, 6.4, 3.3, m.schuhe);
    }
    function arm(k, farbe) {
      var hand = [k * 11 + 2, -40 + Math.abs(k) * 2];
      M.linie(g, [[0, -63], [k * 5 - 1, -51], hand], 6.4, farbe);
      M.oval(g, hand[0], hand[1] + 1.5, 3.1, 3.3, m.haut);
    }
    arm(s, M.dunkler(m.oben, 0.3));
    schreiten(-s, M.dunkler(m.hose, 0.25));
    schreiten(s, m.hose);
    g.translate(0, -hub);
    if (m.frisur === "lang") M.kasten(g, -13, -95, 15, 36, 7, M.dunkler(m.haare, 0.15));
    M.kasten(g, -4, -76, 7.5, 13, 3, M.dunkler(m.haut, 0.14));
    g.beginPath();
    g.moveTo(-6, -69); g.quadraticCurveTo(-10, -60, -8, -48); g.lineTo(-8.5, -35);
    g.quadraticCurveTo(0, -32.5, 8, -35); g.lineTo(8, -50); g.quadraticCurveTo(9.5, -63, 4, -69); g.closePath();
    g.fillStyle = M.verlauf(g, -9, 0, 9, 0, M.dunkler(m.oben, 0.14), M.heller(m.oben, 0.08)); g.fill();
    M.vieleck(g, [[2, -70], [5.5, -68], [7.5, -57]], m.hemd);
    var dunkel = M.dunkler(m.oben, 0.08);
    if (o.traegt) {   // Unterarm nach vorn, in der Hand Flasche oder Papier
      ding(g, o.traegt, 15, -53);
      M.linie(g, [[0, -63], [1, -50], [12, -51]], 6.4, dunkel); M.oval(g, 13.5, -51, 3.1, 3.3, m.haut);
    } else if (o.spricht) {   // beim Reden die Hand bewegen
      var w = Math.sin(o.takt * 6) * 3;
      M.linie(g, [[0, -63], [2, -50], [13, -54 + w]], 6.4, dunkel); M.oval(g, 14.5, -55 + w, 3.1, 3.3, m.haut);
    } else arm(-s, dunkel);
    // Kopf im Profil
    var y = -84;
    g.beginPath();
    g.moveTo(-8, y - 4); g.bezierCurveTo(-8, y - 14, 9, y - 14, 9, y - 3);
    g.lineTo(11.4, y + 2); g.lineTo(9, y + 3.2); g.bezierCurveTo(9.5, y + 9, 5, y + 12, 1, y + 11);
    g.bezierCurveTo(-5, y + 9, -8, y + 5, -8, y - 4);
    g.fillStyle = m.haut; g.fill();
    if (m.bart) {
      g.beginPath(); g.moveTo(-1, y + 2); g.lineTo(4, y + 5); g.lineTo(8.8, y + 4.4);
      g.bezierCurveTo(9.4, y + 10, 5, y + 12.4, 1, y + 11.4); g.closePath();
      g.fillStyle = M.mix(m.haare, m.haut, 0.4); g.fill();
    }
    M.oval(g, 5.6, y, 1.1, 1.6, "#2a2020");
    M.linie(g, [[4, y - 4], [7.4, y - 4]], 1.1, m.haare);
    if (o.spricht && Math.sin(o.takt * 14) > 0) M.oval(g, 7, y + 6.4, 1.8, 1.9, "#7a2f2c");
    else M.linie(g, [[4.8, y + 5.2], [6.3, y + 6.9], [8.4, y + 6.3]], 1.1, "#a4483f");
    if (m.brille) { g.lineWidth = 0.9; g.strokeStyle = "#1c1c22"; M.form(g, 3, y - 2.6, 5.4, 5, 2); g.stroke(); M.linie(g, [[3, y - 0.6], [-3, y - 0.8]], 0.9, "#1c1c22"); }
    g.beginPath();
    g.moveTo(8.6, y - 6); g.bezierCurveTo(9, y - 16, -10, y - 17, -10.5, y - 4);
    g.bezierCurveTo(-10.5, y + 3, -8, y + (m.frisur === "lang" ? 12 : 7), -5, y + (m.frisur === "lang" ? 13 : 6));
    g.bezierCurveTo(-3, y + 1, -1, y - 5, 8.6, y - 6);
    g.fillStyle = M.verlauf(g, -8, y - 14, 6, y, M.heller(m.haare, 0.14), m.haare); g.fill();
    if (m.frisur === "dutt") M.oval(g, -9, y - 11, 6, 5.5, m.haare);
    M.oval(g, -1.5, y + 1, 1.9, 2.8, M.dunkler(m.haut, 0.12));
  }

  var STIMMUNG = { gut: "#5fcf6b", mittel: "#ffcf3f", schlecht: "#f0634f" };
  function smiley(g, x, y, r, art) {
    M.oval(g, x, y + r * 0.12, r * 1.22, r * 1.22, "rgba(20,30,40,.25)");
    M.oval(g, x, y, r * 1.18, r * 1.18, "#ffffff");
    M.oval(g, x, y, r, r, STIMMUNG[art]);
    M.oval(g, x - r * 0.34, y - r * 0.2, r * 0.13, r * 0.19, "#26333a");
    M.oval(g, x + r * 0.34, y - r * 0.2, r * 0.13, r * 0.19, "#26333a");
    g.beginPath();
    if (art === "gut") g.arc(x, y + r * 0.08, r * 0.48, 0.3, Math.PI - 0.3);
    else if (art === "schlecht") g.arc(x, y + r * 0.72, r * 0.42, Math.PI + 0.4, -0.4);
    else { g.moveTo(x - r * 0.35, y + r * 0.36); g.lineTo(x + r * 0.35, y + r * 0.36); }
    g.lineWidth = r * 0.16; g.lineCap = "round"; g.strokeStyle = "#26333a"; g.stroke();
  }

  // Passfoto für das Minimenü.
  function portraet(leinwand, m, farbe, art) {
    var g = leinwand.getContext("2d"), n = leinwand.width;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n);
    g.scale(n / 100, n / 100);
    g.save();
    g.beginPath(); g.arc(48, 50, 46, 0, 7); g.clip();
    g.fillStyle = M.verlauf(g, 0, 0, 0, 100, M.heller(farbe, 0.55), farbe); g.fillRect(0, 0, 100, 100);
    g.translate(48, 249); g.scale(2.45, 2.45);
    gerade(g, m, 0, 0, { ansicht: "vorn", pose: "steht", takt: 1, stimmung: art });
    g.restore();
    smiley(g, 81, 80, 15, art);
  }

  BI.person = { malen: person, ding: ding, smiley: smiley, portraet: portraet };
})();
