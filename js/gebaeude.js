// Die Gebäude auf deinem Weg: wo du gerade bist, worauf du sparst und was dafür noch fehlt.
(function () {
  var stufe = 0;   // Platz in der Liste aus config.js, 0 = Büro. Ändert sich erst, wenn man umziehen kann.

  function liste() { return BI.config.gebaeude; }
  function plaetze(g) { return g.etagen * BI.config.abteilungen.length * BI.config.plaetzeProAbteilung; }
  function jetzt() { return liste()[stufe]; }
  function naechstes() { return liste()[stufe + 1] || null; }

  // Was ein Auftrag hier wert ist: { von, bis }. Fehlt die Angabe, gilt die vom Gebäude davor.
  function auftrag() { for (var i = stufe; i > 0; i--) if (liste()[i].auftrag) return liste()[i].auftrag; return liste()[0].auftrag; }

  // Wie weit ist es bis zum nächsten Gebäude? null = du bist schon im letzten.
  function fortschritt(arbeit, figuren) {
    var n = naechstes(), alle = plaetze(jetzt());
    if (!n) return null;
    var fehlt = Math.max(0, n.preis - arbeit.geld), voll = !BI.config.umzugNurVoll || figuren.length >= alle;
    return { gebaeude: n, fehlt: fehlt, anteil: Math.max(0, Math.min(1, arbeit.geld / n.preis)),
      besetzt: figuren.length, plaetze: alle, voll: voll, bereit: !fehlt && voll };
  }

  BI.gebaeude = { liste: liste, stufe: function () { return stufe; }, plaetze: plaetze, jetzt: jetzt, naechstes: naechstes, auftrag: auftrag, fortschritt: fortschritt };
})();
