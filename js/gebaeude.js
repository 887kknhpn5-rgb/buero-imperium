// Die Gebäude auf deinem Weg: wo du gerade bist, worauf du sparst, was dafür noch fehlt und was hier alles kostet.
(function () {
  var stufe = 0;   // Platz in der Liste aus config.js, 0 = Büro

  function liste() { return BI.config.gebaeude; }
  function plaetze(g) { return g.etagen * BI.config.abteilungen.length * BI.config.plaetzeProAbteilung; }
  function jetzt() { return liste()[stufe]; }
  function naechstes() { return liste()[stufe + 1] || null; }

  // Fehlt eine Angabe in config.js, gilt die vom Gebäude davor.
  function angabe(was) { for (var i = stufe; i > 0; i--) if (liste()[i][was]) return liste()[i][was]; return liste()[0][was]; }

  // Plätze werden über alle Etagen durchgezählt: 0 bis 3 = Etage 1, 4 bis 7 = Etage 2 und so weiter.
  function proAbteilung() { return jetzt().etagen * BI.config.plaetzeProAbteilung; }

  // Im größeren Gebäude ist alles teurer. Glatte Beträge, damit es gut lesbar bleibt.
  function preis(grund) { return glatt(grund, angabe("preisFaktor") * (1 - BI.durchgang.bonus("preis"))); }   // Laden und Ausstattung
  function platzpreis(grund, etage) {
    var e = jetzt().etagenPreis;
    if (e) return e.erste + e.mehr * etage;   // etage 0 = ganz unten
    return glatt(grund, jetzt().platzFaktor || angabe("preisFaktor"));
  }
  function glatt(grund, faktor) {
    var p = grund * faktor, schritt = p < 1000 ? 50 : p < 10000 ? 100 : 500;
    return p === grund ? grund : Math.round(p / schritt) * schritt;
  }

  // Im größeren Gebäude verlangen alle etwas mehr Lohn. Beim Umzug steigt er auch für das bisherige Team, Manager behalten ihren.
  function lohn(grund) { return Math.round(grund * angabe("lohnFaktor") / 10) * 10; }
  function lohnNachUmzug(f) { var n = naechstes(); return n && n.lohnFaktor ? Math.round(f.lohn * n.lohnFaktor / angabe("lohnFaktor") / 10) * 10 : f.lohn; }

  // Manager werden im selben Maß teurer, wie die Aufträge mehr bringen. So lohnen sie sich in jedem Gebäude gleich gut.
  function managerlohn(grund) {
    function mitte(a) { return a.von + (a.bis - a.von) / (BI.config.geld.kleineHaeufiger + 1); }
    return Math.round(grund * mitte(auftrag()) / mitte(liste()[0].auftrag) / 50) * 50;
  }

  // Was ein Auftrag hier wert ist: { von, bis }
  function auftrag() { return angabe("auftrag"); }

  // Wie weit ist es bis zum nächsten Gebäude? null = du bist schon im letzten.
  function fortschritt(arbeit, figuren) {
    var n = naechstes(), alle = plaetze(jetzt());
    if (!n) return null;
    var fehlt = Math.max(0, n.preis - arbeit.geld), voll = !BI.config.umzugNurVoll || figuren.length >= alle;
    var ausgebaut = n.mindestStufe ? figuren.filter(function (f) { return BI.platz.ueberall(f) >= n.mindestStufe; }).length : alle, manager = 0, pulte = 0;
    if (n.alleManager) for (var e = 0; e < jetzt().etagen; e++) BI.config.abteilungen.forEach(function (a) { pulte++; if (BI.manager.von(a.id, e)) manager++; });
    return { gebaeude: n, fehlt: fehlt, anteil: Math.max(0, Math.min(1, arbeit.geld / n.preis)),
      besetzt: figuren.length, plaetze: alle, voll: voll, ausgebaut: ausgebaut, manager: manager, pulte: pulte, bereit: !fehlt && voll && ausgebaut >= alle && manager >= pulte };
  }

  // Solange noch Löhne offen sind oder das Gebäude noch nicht gebaut ist ("kommtBald" in config.js), geht es nicht.
  function kannUmziehen(arbeit, figuren, lohnOffen) {
    var f = fortschritt(arbeit, figuren);
    return !!f && f.bereit && !lohnOffen && !f.gebaeude.kommtBald;
  }
  function umziehen(arbeit, figuren, lohnOffen) {
    if (!kannUmziehen(arbeit, figuren, lohnOffen)) return false;
    arbeit.geld -= naechstes().preis;
    figuren.forEach(function (f) { f.lohn = lohnNachUmzug(f); });
    stufe++;
    return true;
  }

  // Für den Spielstand. Alte Stände kennen noch kein Gebäude und bleiben im Büro.
  function setzen(id) {
    liste().forEach(function (g, i) { if (g.id === id) stufe = i; });
  }

  BI.gebaeude = { liste: liste, stufe: function () { return stufe; }, plaetze: plaetze, jetzt: jetzt, naechstes: naechstes, fortschritt: fortschritt,
    proAbteilung: proAbteilung, preis: preis, platzpreis: platzpreis, lohn: lohn, managerlohn: managerlohn, lohnNachUmzug: lohnNachUmzug, auftrag: auftrag, kannUmziehen: kannUmziehen, umziehen: umziehen, setzen: setzen };
})();
