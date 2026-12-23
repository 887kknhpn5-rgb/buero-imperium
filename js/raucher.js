// Der Raucherplatz: wer raucht, wo die Glaskabine steht und wie sie aussieht. Jede Etage hat einen, mit zwei Stehplätzen.
// Die Zahlen stehen in config.js unter "raucher", die Laune unter zufriedenheit.erholung.
(function () {
  var M = BI.malen, K = M.kasten, GLAS = "rgba(190,226,238,.3)", RAHMEN = "#33464f";

  // Wer raucht, ergibt sich aus Nummer und Name. Deshalb muss es nicht gespeichert werden und gilt auch für alte Spielstände.
  function raucht(d) {
    if (d.raucht !== undefined) return d.raucht === true;
    var saat = d.id * 7919;
    for (var i = 0; i < d.name.length; i++) saat = saat * 31 + d.name.charCodeAt(i) | 0;
    return BI.bewerber.wuerfel(saat)() < BI.config.raucher.anteil;
  }

  // x = Mitte, y = vorderer Rand. Quer steht die Kabine hinten in der Ecke der Halle, direkt am Chefbüro, hochkant unten am Ende vom Flur.
  function stelle(quer) { return quer ? { x: 1166, y: 270, b: 96 } : { x: 42, y: 1112, b: 80 }; }

  // Weg vom Flur zu Stehplatz n (0 oder 1), siehe raum.js
  function zugang(r, n) {
    var s = r.raucher, x = s.x + (n ? 1 : -1) * (r.quer ? 23 : 20), y = s.y - 16;
    if (r.quer) return [{ x: x, y: r.gangY }, { x: x, y: y }];
    return [{ x: r.flurX, y: y - 34 }, { x: x, y: y - 34 }, { x: x, y: y }];
  }

  // Freie Stehplätze als Ziele für die Pause, leer = raucht nicht oder alles besetzt
  function ziele(f, frei) {
    if (!raucht(f.daten)) return [];
    var ort = ["rauchen:0", "rauchen:1"].filter(frei)[0], liste = [];
    for (var i = 0; ort && i < BI.config.raucher.gewicht; i++) liste.push(ort);
    return liste;
  }

  // ---------- Malen ----------
  function zigarette(g, x, y, b) {   // Zeichen auf dem Schild
    K(g, x - b / 2, y, b, 4, 1, "#ffffff"); K(g, x - b / 2, y, b * 0.28, 4, 1, "#e0a05a"); K(g, x + b / 2 - 2.5, y, 2.5, 4, 1, "#f0634f");
    M.linie(g, [[x + b / 2 - 2, y - 2], [x + b / 2 - 4, y - 5], [x + b / 2 - 1, y - 8]], 1.4, "#ffffff");
  }

  function aschenbecher(g, x, y) {
    M.schatten(g, x, y, 9, 3);
    K(g, x - 5, y - 34, 10, 34, 2, M.verlauf(g, x - 5, 0, x + 5, 0, "#c3cdd0", "#7d8b91"));
    M.oval(g, x, y - 34, 8, 3, "#5d6b71"); M.oval(g, x, y - 34.5, 5.5, 1.8, "#d9d2c4");
  }

  // Rückwand, Dach mit Abzug und Schild. Nur quer, hochkant kommen alle von hinten herein.
  function hinten(g, s) {
    var l = s.x - s.b / 2, o = s.y - 178, u = s.y - 54;
    K(g, l, u, s.b, s.y - u, 3, "rgba(60,76,84,.28)");
    g.fillStyle = GLAS; g.fillRect(l, o, s.b, u - o);
    M.vieleck(g, [[l + 14, o], [l + 34, o], [l + 12, u], [l, u], [l, u - 24]], "rgba(255,255,255,.2)");
    [l, l + s.b - 4].forEach(function (x) { K(g, x, o, 4, u - o + 2, 1, RAHMEN); });
    g.fillStyle = RAHMEN; g.fillRect(l, u - 2, s.b, 4);
    K(g, s.x - 15, o - 17, 30, 10, 2, "#8d9aa0"); for (var i = 0; i < 4; i++) K(g, s.x - 11 + i * 6, o - 15, 3, 6, 1, "#5d6b71");
    K(g, l - 3, o - 8, s.b + 6, 23, 4, RAHMEN);
    zigarette(g, l + 14, o + 3, 16); M.schrift(g, "RAUCHER", s.x + 13, o + 4, 13, "#ffffff");
  }

  function boden(g, s) {
    var l = s.x - s.b / 2, h = 60;
    K(g, l, s.y - h, s.b, h, 4, "rgba(60,76,84,.28)");
    M.form(g, l + 1.5, s.y - h + 1.5, s.b - 3, h - 3, 3); g.lineWidth = 2.4; g.strokeStyle = "#ffd75e"; g.stroke();
  }

  // Niedrige Scheibe mit Schild, hochkant vor den Füßen
  function vorne(g, s) {
    var l = s.x - s.b / 2, o = s.y - 24;
    g.fillStyle = GLAS; g.fillRect(l, o, s.b, 28);
    K(g, l, o - 2, s.b, 4, 1, RAHMEN); K(g, l, o, 3, 30, 1, RAHMEN); K(g, l + s.b - 3, o, 3, 30, 1, RAHMEN);
    K(g, s.x - 34, o + 7, 68, 18, 3, RAHMEN); zigarette(g, s.x - 24, o + 16, 13); M.schrift(g, "RAUCHER", s.x + 9, o + 17, 10, "#ffffff");
  }

  // Meldet alles bei zeichnen.js an, jedes Teil als festes Zwischenbild.
  function dazu(r, fertig, FEST) {
    var s = r.raucher, h = s.b / 2 + 6;
    function teil(y, name, oben, malen) { fertig(y, "raucher-" + name, s.x, s.y, [-h, oben, h, 8], FEST, "", malen); }
    if (r.quer) teil(s.y - 54, "hinten", -200, function (g) { hinten(g, s); });
    else { teil(s.y - 62, "boden", -64, function (g) { boden(g, s); }); teil(s.y, "vorne", -30, function (g) { vorne(g, s); }); }
    teil(s.y - 30, "asche", -72, function (g) { aschenbecher(g, s.x, s.y - 30); });
  }

  BI.raucher = { raucht: raucht, stelle: stelle, zugang: zugang, ziele: ziele, dazu: dazu };
})();
