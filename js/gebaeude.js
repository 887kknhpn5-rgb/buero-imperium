// Die Gebäude auf deinem Weg: wo du gerade bist, worauf du sparst, was dafür noch fehlt und was hier alles kostet.
(function () {
  var stufe = 0;   // Platz in der Liste aus config.js, 0 = Büro

  function liste() { return BI.config.gebaeude; }
  function plaetze(g) { return g.etagen * BI.config.abteilungen.length * BI.config.plaetzeProAbteilung; }
  function jetzt() { return liste()[stufe]; }
  function naechstes() { return liste()[stufe + 1] || null; }

  // Plätze werden über alle Etagen durchgezählt: 0 bis 3 = Etage 1, 4 bis 7 = Etage 2 und so weiter.
  function proAbteilung() { return jetzt().etagen * BI.config.plaetzeProAbteilung; }

  // Im größeren Gebäude ist alles teurer. Glatte Beträge, damit es gut lesbar bleibt.
  function preis(grund) {
    var p = grund * (jetzt().preisFaktor || 1), schritt = p < 1000 ? 50 : p < 10000 ? 100 : 500;
    return p === grund ? grund : Math.round(p / schritt) * schritt;
  }

  // Was ein Vertrag bringt: fester Betrag oder eine Spanne, je nach Gebäude.
  function spanne() { var a = jetzt().auftrag, fest = BI.config.geld.proVertrag; return a || { min: fest, max: fest }; }
  function auftrag() { var s = spanne(); return s.min === s.max ? s.min : Math.round((s.min + Math.random() * (s.max - s.min)) / 50) * 50; }

  // Wie weit ist es bis zum nächsten Gebäude? null = du bist schon im letzten.
  function fortschritt(arbeit, figuren) {
    var n = naechstes(), alle = plaetze(jetzt());
    if (!n) return null;
    var fehlt = Math.max(0, n.preis - arbeit.geld), voll = !BI.config.umzugNurVoll || figuren.length >= alle;
    return { gebaeude: n, fehlt: fehlt, anteil: Math.max(0, Math.min(1, arbeit.geld / n.preis)),
      besetzt: figuren.length, plaetze: alle, voll: voll, bereit: !fehlt && voll };
  }

  // Solange noch Löhne offen sind oder das Gebäude noch nicht gebaut ist ("kommtBald" in config.js), geht es nicht.
  function kannUmziehen(arbeit, figuren, lohnOffen) {
    var f = fortschritt(arbeit, figuren);
    return !!f && f.bereit && !lohnOffen && !f.gebaeude.kommtBald;
  }
  function umziehen(arbeit, figuren, lohnOffen) {
    if (!kannUmziehen(arbeit, figuren, lohnOffen)) return false;
    arbeit.geld -= naechstes().preis;
    stufe++;
    return true;
  }

  // Für den Spielstand. Alte Stände kennen noch kein Gebäude und bleiben im Büro.
  function setzen(id) {
    liste().forEach(function (g, i) { if (g.id === id) stufe = i; });
  }

  BI.gebaeude = { liste: liste, stufe: function () { return stufe; }, plaetze: plaetze, jetzt: jetzt, naechstes: naechstes, fortschritt: fortschritt,
    proAbteilung: proAbteilung, preis: preis, spanne: spanne, auftrag: auftrag, kannUmziehen: kannUmziehen, umziehen: umziehen, setzen: setzen };
})();
