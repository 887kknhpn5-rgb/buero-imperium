// Die Übersicht "Dein Weg": alle Gebäude an einer Straße. Das Auto zeigt, wie viel vom nächsten schon gespart ist.
// Am PC läuft die Straße von links nach rechts, am Handy hochkant von oben nach unten.
(function () {
  var M = BI.malen, fenster = document.getElementById("weg"), karte = document.getElementById("wegkarte");
  var bild = document.getElementById("wegbild"), stationen = document.getElementById("stationen"), neu = BI.werkzeug.neu;
  var schmal = window.matchMedia("(max-width: 859px)"), ruhig = window.matchMedia("(prefers-reduced-motion: reduce)");
  var holen = null, stand = null, lauf = 0;
  function teil(id) { return document.getElementById("weg-" + id); }

  // ---------- Gebäude, x/y = Mitte unten ----------
  function scheiben(g, x, y, b, h, spalten, zeilen, luft, farbe) {
    var fb = (b - luft * (spalten - 1)) / spalten, fh = (h - luft * (zeilen - 1)) / zeilen;
    for (var s = 0; s < spalten; s++) for (var z = 0; z < zeilen; z++) {
      M.kasten(g, x + s * (fb + luft), y + z * (fh + luft), fb, fh, 1.5, (s * 5 + z * 3) % 7 === 0 ? "#ffe9a3" : farbe);
    }
  }
  function baum(g, x, y, r) {
    M.schatten(g, x, y, r * 0.9);
    M.kasten(g, x - r * 0.14, y - r * 0.9, r * 0.28, r * 0.9, 1, "#8a5a36");
    M.oval(g, x, y - r * 1.5, r * 0.8, r * 0.95, "#4f9a52"); M.oval(g, x - r * 0.2, y - r * 1.75, r * 0.45, r * 0.5, "#6cb565");
  }

  var malen = {
    buero: function (g) {
      M.kasten(g, -40, -46, 80, 46, 3, "#f3e3c8"); M.kasten(g, 22, -46, 18, 46, 3, "#e2cda9");
      M.kasten(g, -45, -54, 90, 11, 3, "#c9573c"); M.kasten(g, -45, -46, 90, 3, 1, "#a5432d");
      scheiben(g, -33, -34, 40, 19, 3, 1, 4, "#9fd3e8");
      M.kasten(g, 15, -32, 16, 32, 2, "#2f5563"); M.oval(g, 27, -15, 1.6, 1.6, "#ffd75e");
      M.kasten(g, -36, -13, 46, 3, 1, "#d8c19a");
    },
    lagerhalle: function (g) {
      M.vieleck(g, [[-62, -52], [0, -80], [62, -52], [62, 0], [-62, 0]], "#b9c6cd");
      M.vieleck(g, [[0, -80], [62, -52], [62, 0], [38, 0], [38, -52]], "#a3b3bb");
      M.linie(g, [[-66, -51], [0, -81], [66, -51]], 6, "#4b6470");
      for (var x = -54; x < 60; x += 9) M.kasten(g, x, -47, 1.5, 47, 0, "rgba(50,75,88,.16)");
      scheiben(g, -46, -50, 92, 11, 6, 1, 5, "#9fd3e8");
      M.kasten(g, -50, -29, 32, 29, 2, "#e08a35");
      for (var y = -23; y < 0; y += 6) M.kasten(g, -48, y, 28, 1.6, 0, "#bd6c1f");
      M.kasten(g, -12, -29, 32, 29, 2, "#5d7682");
      for (y = -23; y < 0; y += 6) M.kasten(g, -10, y, 28, 1.6, 0, "#48606b");
      M.kasten(g, 30, -22, 13, 22, 2, "#2f5563");
      M.kasten(g, 48, -11, 12, 11, 1, "#c99556"); M.kasten(g, 50, -20, 9, 9, 1, "#dcaa6b");
    },
    stadtbuero: function (g) {
      M.kasten(g, -44, -118, 88, 118, 3, "#d9e2e6"); M.kasten(g, 26, -118, 18, 118, 3, "#becbd1");
      M.kasten(g, -48, -124, 96, 9, 2, "#506a76"); M.kasten(g, -30, -134, 22, 11, 2, "#8fa2ab"); M.kasten(g, 14, -131, 13, 8, 2, "#8fa2ab");
      for (var e = 0; e < 3; e++) {
        scheiben(g, -36, -109 + e * 32, 72, 21, 6, 1, 4, "#79bcd8");
        M.kasten(g, -44, -83 + e * 32, 88, 3, 0, "#a9b9c0");
      }
      M.kasten(g, -14, -17, 28, 17, 2, "#24424e"); M.kasten(g, -1, -17, 2, 17, 0, "#d9e2e6"); M.kasten(g, -19, -21, 38, 5, 2, "#e0a02a");
    },
    wolkenkratzer: function (g) {
      var oben = [26, 31, 37, 42, 46, 50];   // halbe Breite je Etage, von oben nach unten
      M.linie(g, [[0, -242], [0, -220]], 3, "#8fa2ab"); M.oval(g, 0, -243, 3, 3, "#f0634f");
      M.vieleck(g, [[-21, -214], [0, -228], [21, -214]], "#2b5468");
      oben.forEach(function (b, e) {
        var y = -215 + e * 34;
        M.kasten(g, -b, y, b * 2, 35, 2, "#2f6680"); M.kasten(g, b * 0.55, y, b * 0.45, 35, 2, "#255367");
        scheiben(g, -b + 5, y + 5, b * 2 - 10, 24, 4 + e, 3, 2.5, "#8fd0e8");
        M.kasten(g, -b - 2, y - 1, b * 2 + 4, 4, 1, "#e8c55a");
      });
      M.kasten(g, -54, -12, 108, 12, 2, "#173743"); M.kasten(g, -13, -16, 26, 16, 2, "#ffe9a3"); M.kasten(g, -1, -16, 2, 16, 0, "#173743");
    }
  };
  // Drei Häuser mit Brücke und Park: der Firmencampus.
  malen.campus = function (g) {
    [[-60, 42, 74, 3], [18, 42, 92, 4]].forEach(function (t) {
      M.kasten(g, t[0], -t[2], t[1], t[2], 3, "#f1ede3"); M.kasten(g, t[0] + t[1] - 9, -t[2], 9, t[2], 3, "#d8d0bf");
      M.kasten(g, t[0] - 3, -t[2] - 4, t[1] + 6, 7, 2, "#3f7f6b"); scheiben(g, t[0] + 5, -t[2] + 9, t[1] - 10, t[2] - 28, 3, t[3], 4, "#79bcd8");
    });
    M.kasten(g, -20, -62, 40, 13, 1, "#9fd3e8"); M.kasten(g, -20, -64, 40, 3, 1, "#3f7f6b"); M.kasten(g, -20, -50, 40, 3, 1, "#3f7f6b");   // Brücke
    M.kasten(g, -17, -36, 34, 36, 3, "#dff1f6"); M.vieleck(g, [[-22, -34], [0, -47], [22, -34]], "#3f7f6b"); M.kasten(g, -7, -19, 14, 19, 1, "#24424e"); M.kasten(g, -0.6, -19, 1.2, 19, 0, "#dff1f6");
    [-46, 38].forEach(function (x) { M.kasten(g, x - 5, -13, 10, 13, 1, "#24424e"); });
    baum(g, -62, 3, 9); baum(g, 62, 3, 10);
  };
  // Der Mega-Tower: goldene Kanten, zwei Seitentürme und oben der Hubschrauberlandeplatz.
  malen.megatower = function (g) {
    [[-60, 118], [34, 146]].forEach(function (t) { M.kasten(g, t[0], -t[1], 26, t[1], 2, "#24506a"); scheiben(g, t[0] + 4, -t[1] + 7, 18, t[1] - 22, 2, Math.round(t[1] / 13), 3, "#7cc3df"); M.kasten(g, t[0] - 2, -t[1] - 3, 30, 5, 1, "#e8c55a"); });
    M.vieleck(g, [[-40, 0], [-30, -262], [30, -262], [40, 0]], "#1c4358"); M.vieleck(g, [[14, -262], [30, -262], [40, 0], [20, 0]], "#163748");
    for (var e = 0; e < 10; e++) {
      var y = -256 + e * 24.4, b = 29 + e * 0.9;
      scheiben(g, -b + 4, y + 3, b * 2 - 8, 16, 6, 2, 2.2, "#8fd8f0"); M.kasten(g, -b - 1, y - 2, b * 2 + 2, 2.6, 0, "#e8c55a");
    }
    M.kasten(g, -46, -13, 92, 13, 2, "#12303d"); M.kasten(g, -15, -20, 30, 20, 2, "#ffe9a3"); M.kasten(g, -1, -20, 2, 20, 0, "#12303d");
    M.kasten(g, -20, -270, 40, 9, 1, "#3c5663"); M.oval(g, 0, -271, 40, 6.5, "#2b3a42"); M.oval(g, 0, -272.5, 40, 6.5, "#8fa2ab"); M.oval(g, 0, -272.5, 30, 4.6, "#ffd75e"); M.oval(g, 0, -272.5, 27, 3.9, "#8fa2ab");
    // Hubschrauber
    M.oval(g, 2, -285, 14, 7.5, "#d9583b"); M.oval(g, 9, -286, 6.5, 5, "#cdeaf5"); M.vieleck(g, [[-8, -288], [-32, -291], [-32, -288], [-8, -282]], "#d9583b"); M.kasten(g, -34, -297, 3, 10, 1, "#b8433a");
    M.linie(g, [[-6, -274], [12, -274]], 1.8, "#2b3a42"); M.linie(g, [[2, -293], [2, -297]], 2, "#2b3a42"); M.linie(g, [[-24, -297], [28, -297]], 2, "#2b3a42");
  };
  // Das Finale: ein riesiger Ring aus Glas mitten im Park, schräg von oben gesehen.
  malen.ring = function (g) {
    function band(y, aussen, innen, farbe) {
      g.beginPath(); g.ellipse(0, y, aussen, aussen * 0.44, 0, 0, Math.PI * 2); g.ellipse(0, y, innen, innen * 0.44, 0, 0, Math.PI * 2, true); g.fillStyle = farbe; g.fill();
    }
    M.oval(g, 0, -28, 70, 34, "#6fb56a"); M.oval(g, 0, -28, 64, 29, "#8bcf7d");
    for (var y = -28; y > -46; y--) band(y, 60, 37, (-y - 28) % 6 < 2 ? "#f3f7f6" : "#5fb0cf");   // drei Glasbänder übereinander
    band(-47, 62, 35, "#e8c55a"); band(-49, 61, 36, "#fbfdfc"); band(-49, 52, 45, "#c4d8dc");
    M.oval(g, 0, -41, 33, 11, "#8bcf7d"); M.oval(g, 6, -39, 13, 4.5, "#6cc0e0"); M.oval(g, 3, -40, 5, 1.2, "#d3f0fa");
    baum(g, -16, -38, 7); baum(g, -5, -45, 5); baum(g, 22, -43, 6);
    M.kasten(g, -11, -17, 22, 14, 2, "#ffe9a3"); M.kasten(g, -0.7, -17, 1.4, 14, 0, "#173743"); M.kasten(g, -14, -20, 28, 4, 1, "#e8c55a");
    baum(g, -58, 2, 9); baum(g, -40, 6, 7); baum(g, 41, 6, 8); baum(g, 60, 1, 9);
  };
  // Wie hoch die Bilder sind, damit am Handy genug Platz bleibt.
  var HOCH = { buero: 54, lagerhalle: 84, stadtbuero: 134, campus: 96, wolkenkratzer: 246, megatower: 300, ring: 84 };
  function hoehe(b) { return HOCH[b.id] || Math.min(190, 20 + b.etagen * 28); }

  // Für Gebäude, die später nur in config.js dazukommen: ein schlichtes Haus mit so vielen Reihen wie Etagen.
  function einfach(g, etagen) {
    var h = Math.min(190, 20 + etagen * 28);
    M.kasten(g, -42, -h, 84, h, 3, "#d9e2e6"); scheiben(g, -34, -h + 9, 68, h - 32, 5, etagen, 6, "#79bcd8"); M.kasten(g, -10, -17, 20, 17, 2, "#24424e");
  }
  function haus(g, b, x, y, m) {
    g.save(); g.translate(x, y); g.scale(m, m);
    M.oval(g, 4, 1, 62, 9, "rgba(38,24,12,.2)");
    (malen[b.id] || function (h) { einfach(h, b.etagen); })(g);
    g.restore();
  }

  function auto(g, x, y, m, links) {
    g.save(); g.translate(x, y); g.scale(links ? -m : m, m);
    M.oval(g, 0, 1, 19, 4, "rgba(0,0,0,.3)");
    M.vieleck(g, [[-10, -9], [-6, -17], [6, -17], [11, -9]], "#d9583b"); M.vieleck(g, [[-7, -9], [-4.5, -15], [5, -15], [8, -9]], "#cdeaf5");
    M.kasten(g, -0.5, -16, 1.6, 7, 0, "#d9583b"); M.kasten(g, -17, -10, 34, 9, 3.5, "#d9583b"); M.kasten(g, 13, -8, 4, 3, 1, "#ffe9a3");
    [-9, 9].forEach(function (r) { M.oval(g, r, -1, 4, 4, "#22313a"); M.oval(g, r, -1, 1.6, 1.6, "#c7d8de"); });
    g.restore();
  }

  // ---------- Straße ----------
  // Eine weiche Linie durch die Punkte. ab[i] sagt, wo auf der Linie Station i liegt.
  function strecke(stuetzen) {
    var p = [], ab = [];
    stuetzen.forEach(function (s, i) {
      if (s.station) ab.push(p.length);
      var a = stuetzen[Math.max(0, i - 1)], b = s, c = stuetzen[i + 1], d = stuetzen[Math.min(stuetzen.length - 1, i + 2)];
      if (!c) { p.push([b.x, b.y]); return; }
      for (var k = 0; k < 24; k++) {
        var t = k / 24, q = t * t, w = q * t;
        p.push(["x", "y"].map(function (n) {
          return 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * q + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * w);
        }));
      }
    });
    return { punkte: p, ab: ab };
  }
  // Der Teil der Straße zwischen zwei Stationen, bis zum Anteil 0 bis 1.
  function bis(s, i, anteil) {
    var teile = s.punkte.slice(s.ab[i], s.ab[i + 1] + 1), lang = 0, l = teile.map(function (p, k) { return k ? lang += Math.hypot(p[0] - teile[k - 1][0], p[1] - teile[k - 1][1]) : 0; });
    var soll = lang * anteil, aus = [teile[0]];
    for (var k = 1; k < teile.length; k++) {
      if (l[k] < soll) { aus.push(teile[k]); continue; }
      var r = (soll - l[k - 1]) / (l[k] - l[k - 1] || 1);
      aus.push([teile[k - 1][0] + (teile[k][0] - teile[k - 1][0]) * r, teile[k - 1][1] + (teile[k][1] - teile[k - 1][1]) * r]);
      break;
    }
    return aus;
  }
  function strasse(g, s, breite, anteil) {
    M.linie(g, s.punkte, breite + 5, "#e9dfc6"); M.linie(g, s.punkte, breite, "#566a74");
    g.save(); g.setLineDash([breite * 0.5, breite * 0.75]); M.linie(g, s.punkte, 2, "rgba(255,255,255,.75)"); g.restore();
    var stufe = BI.gebaeude.stufe(), fertig = s.punkte.slice(0, s.ab[stufe] + 1), hin = null;
    if (s.ab[stufe + 1]) { hin = bis(s, stufe, anteil); fertig = fertig.concat(hin); }
    if (fertig.length > 1) M.linie(g, fertig, breite * 0.55, "#ffd75e");
    s.ab.forEach(function (k, i) {
      var p = s.punkte[k];
      M.oval(g, p[0], p[1], breite * 0.62, breite * 0.62, "#fff"); M.oval(g, p[0], p[1], breite * 0.44, breite * 0.44, i <= stufe ? "#2f8f63" : i === stufe + 1 ? "#ffd75e" : "#8fa2ab");
    });
    var ort = hin ? hin[hin.length - 1] : s.punkte[s.ab[stufe]], vor = hin && hin.length > 1 ? hin[hin.length - 2] : null;
    auto(g, ort[0], ort[1] + 3, breite / 15, !!vor && ort[0] < vor[0] - 0.05);
  }

  // ---------- Die zwei Ansichten ----------
  function breitMalen(g, b, h, anteil) {
    var alle = BI.gebaeude.liste(), n = alle.length, sp = b / n, m = Math.min(h * 0.77 / Math.max.apply(null, alle.map(hoehe)), sp / 135), boden = h * 0.8;
    g.fillStyle = M.verlauf(g, 0, 0, 0, boden, "#7cc4e8", "#dff1f3"); g.fillRect(0, 0, b, h);
    M.oval(g, b * 0.1, h * 0.2, 20 * m, 20 * m, "#ffe08a");
    [[0.2, 0.17, 1], [0.44, 0.27, 0.8], [0.63, 0.13, 1.1]].forEach(function (w) {
      var x = b * w[0], y = h * w[1], r = 15 * w[2] * m;
      M.oval(g, x, y, r * 1.8, r * 0.6, "rgba(255,255,255,.85)"); M.oval(g, x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.7, "rgba(255,255,255,.85)"); M.oval(g, x + r * 0.5, y - r * 0.25, r * 0.6, r * 0.5, "rgba(255,255,255,.85)");
    });
    // Vom Land in die Stadt: links Hügel, nach rechts eine immer höhere Skyline.
    M.oval(g, b * 0.12, boden, b * 0.24, h * 0.2, "#a9d39a"); M.oval(g, b * 0.38, boden, b * 0.2, h * 0.13, "#98c98c");
    for (var i = 0; i < 17; i++) {
      var x = b * (0.4 + i * 0.037), hoch = h * (0.1 + i * 0.024 + ((i * 7) % 5) * 0.028);
      M.kasten(g, x, boden - hoch, b * 0.032, hoch, 2, i % 2 ? "#b5d3de" : "#a6c8d5");
    }
    g.fillStyle = M.verlauf(g, b * 0.35, 0, b, 0, "#8cc47c", "#b4bfae"); g.fillRect(0, boden - h * 0.05, b, h);
    var stuetzen = [], unten = h * 0.89;
    alle.forEach(function (a, k) {
      var mitte = sp * (k + 0.5);
      stuetzen.push({ x: mitte, y: unten, station: true });
      if (k < n - 1) stuetzen.push({ x: mitte + sp * 0.33, y: unten + h * 0.045 }, { x: mitte + sp * 0.67, y: unten - h * 0.045 });
    });
    alle.forEach(function (a, k) { haus(g, a, sp * (k + 0.5), boden, m); });
    [0.12, 0.94, 1.06, 1.94].forEach(function (x) { baum(g, sp * x, boden + 2, 15 * m); });
    strasse(g, strecke(stuetzen), 15 * m, anteil);
  }

  function hochMalen(g, b, h, anteil) {
    g.fillStyle = M.verlauf(g, 0, 0, 0, h, "#9fd08d", "#a9b8ac"); g.fillRect(0, 0, b, h);
    var alle = BI.gebaeude.liste(), r = karte.getBoundingClientRect(), x = b * 0.235, m = Math.min(0.95, b / 366 * 0.86), stuetzen = [];
    var fuss = [].map.call(stationen.children, function (li) { var k = li.getBoundingClientRect(); return k.bottom - r.top - 26; });
    fuss.forEach(function (y, i) {
      stuetzen.push({ x: x, y: y + 9, station: true });
      if (i === fuss.length - 1) return;
      var seite = i % 2 ? b * 0.035 : b * 0.425, weit = fuss[i + 1] - y;
      stuetzen.push({ x: seite, y: y + 9 + Math.min(34, weit * 0.24) }, { x: seite, y: y + 9 + weit * 0.72 });
    });
    baum(g, b * 0.05, fuss[0] - 8, 13);
    fuss.slice(1).forEach(function (y, i) { baum(g, b * (i % 2 ? 0.43 : 0.05), fuss[i] + (y - fuss[i]) * 0.42, 12); });   // immer da, wo die Straße nicht ist
    alle.forEach(function (a, i) { haus(g, a, x, fuss[i], m); });
    strasse(g, strecke(stuetzen), 13, anteil);
  }

  function zeichnen(anteil) {
    var b = karte.clientWidth, h = schmal.matches ? karte.clientHeight : Math.round(Math.max(150, Math.min(b * 0.34, window.innerHeight * 0.48)));
    if (!b || !h) return;
    var d = Math.min(3, window.devicePixelRatio || 1), g = bild.getContext("2d");
    if (bild.width !== Math.round(b * d) || bild.height !== Math.round(h * d)) { bild.width = Math.round(b * d); bild.height = Math.round(h * d); }
    bild.style.height = h + "px";
    g.setTransform(d, 0, 0, d, 0, 0);
    (schmal.matches ? hochMalen : breitMalen)(g, b, h, anteil);
  }

  // Beim Öffnen fährt das Auto kurz bis zu deinem Stand.
  function losfahren(ziel) {
    var start = 0, nr = ++lauf;
    if (ruhig.matches || ziel < 0.02) { zeichnen(ziel); return; }
    requestAnimationFrame(function schritt(t) {
      if (nr !== lauf || !fenster.open) return;
      if (!start) start = t;
      var a = Math.min(1, (t - start) / 900);
      zeichnen(ziel * (1 - Math.pow(1 - a, 3)));
      if (a < 1) requestAnimationFrame(schritt);
    });
  }

  // ---------- Karten ----------
  function fuellen(s, f) {
    var euro = BI.leiste.euro, hier = BI.gebaeude.stufe();
    teil("text").textContent = "Konto: " + euro.format(s.arbeit.geld) + (f ? ". Du sparst auf: " + f.gebaeude.name + "." : ". Du hast alle Gebäude!") +
      (BI.durchgang.nr() > 1 ? " Durchgang " + BI.durchgang.nr() + ", Boni: " + BI.durchgang.liste().map(function (b) { return b.jetzt; }).filter(Boolean).join(", ") + "." : "");
    stationen.textContent = "";
    BI.gebaeude.liste().forEach(function (b, i) {
      var li = neu("li", i === hier + 1 ? "ziel" : "", stationen), k = neu("div", "station", li);
      li.style.setProperty("--hoch", Math.max(142, Math.round(hoehe(b) * 0.95 + 36)) + "px");
      neu("h3", "", k, b.name);
      neu("p", "", k, b.etagen + (b.etagen === 1 ? "\u00a0Etage, " : "\u00a0Etagen, ") + BI.gebaeude.plaetze(b) + "\u00a0Plätze");
      if (b.auftrag) neu("p", "", k, "Pro Auftrag " + b.auftrag.von.toLocaleString("de-DE") + " bis " + euro.format(b.auftrag.bis).replace(/\s/g, "\u00a0"));
      if (i <= hier) {
        neu("p", "marke", k, i === hier ? "Du bist hier" : "Geschafft");
        if (f || i < hier) return;
        var nochmal = neu("button", "umziehen", k, "Feier und Statistik");   // im letzten Gebäude
        nochmal.type = "button"; nochmal.addEventListener("click", function () { fenster.close(); BI.feier.oeffnen(); });
        if (BI.durchgang.kann()) {
          var plus = neu("button", "umziehen", k, "New Game+");
          plus.type = "button"; plus.addEventListener("click", function () { fenster.close(); BI.durchgangfenster.oeffnen(); });
        }
        return;
      }
      neu("p", "preis", k, euro.format(b.preis));
      if (i > hier + 1) { neu("p", "leise", k, "Kommt nach: " + BI.gebaeude.liste()[i - 1].name); return; }
      neu("span", "", neu("div", "sparbalken", k)).style.transform = "scaleX(" + f.anteil.toFixed(3) + ")";
      neu("p", f.fehlt ? "" : "fertig", k, f.fehlt ? "Noch " + euro.format(f.fehlt) : "✓ Genug gespart");
      if (BI.config.umzugNurVoll) neu("p", f.voll ? "fertig" : "", k, (f.voll ? "✓ " : "") + f.besetzt + "/" + f.plaetze + " besetzt");
      if (b.mindestStufe) neu("p", f.ausgebaut >= f.plaetze ? "fertig" : "", k, (f.ausgebaut >= f.plaetze ? "✓ " : "") + f.ausgebaut + "/" + f.plaetze + " ab Stufe " + b.mindestStufe);
      if (f.pulte) neu("p", f.manager >= f.pulte ? "fertig" : "", k, (f.manager >= f.pulte ? "✓ " : "") + f.manager + "/" + f.pulte + " Manager");
      if (!f.bereit) return;
      if (b.kommtBald) { neu("p", "leise", k, "Umziehen kommt bald."); return; }
      if (s.kasse.offen) { neu("p", "leise", k, "Erst müssen die offenen Löhne bezahlt sein."); return; }
      var knopf = neu("button", "umziehen", k, "Umziehen");
      knopf.type = "button"; knopf.addEventListener("click", function () { fenster.close(); BI.umzug.oeffnen(); });
    });
  }

  function oeffnen() {
    if (fenster.open) return;
    var s = holen(), f = BI.gebaeude.fortschritt(s.arbeit, s.figuren);
    stand = f ? f.anteil : 0;
    fuellen(s, f);
    fenster.showModal();
    fenster.scrollTop = 0;
    losfahren(stand);
  }

  // holenNeu() gibt { figuren, arbeit, kasse } zurück.
  function starten(holenNeu) {
    holen = holenNeu;
    ["konto", "wegknopf"].forEach(function (id) { document.getElementById(id).addEventListener("click", oeffnen); });
    BI.werkzeug.schliessbar(fenster, teil("zu"));
    window.addEventListener("resize", function () { if (fenster.open) { lauf++; zeichnen(stand); } });
  }

  BI.weg = { haus: haus, hoehe: hoehe, starten: starten };
})();
