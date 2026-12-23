// Was du als Chef tun kannst: reden (gratis, wirkt nur kurz), zurück an die Arbeit schicken und den Lohn erhöhen (wirkt stark, kostet dauerhaft).
(function () {
  function c() { return BI.config.chef; }

  // ---------- Gespräch: höchstens einmal pro Person und Woche ----------
  function kannReden(f, zeit) { return f.zustand !== "draussen" && f.gespraechWoche !== BI.zeit.woche(zeit); }

  function reden(f, zeit) {
    if (!kannReden(f, zeit)) return false;
    var saetze = c().antworten[f.gestresst ? "stress" : BI.figuren.stimmung(f)];
    var vorher = f.zufriedenheit;
    f.gespraechWoche = BI.zeit.woche(zeit);
    BI.stimmung.aendern(f, c().gespraech.laune);
    // Ein Teil davon verfliegt in den nächsten Tagen wieder (siehe schritt).
    f.verfliegt += (f.zufriedenheit - vorher) * c().gespraech.verfliegt;
    sagen(f, saetze);
    return true;
  }

  // ---------- Lohnerhöhung ----------
  function voll(f) { return f.erhoehungen >= c().erhoehung.hoechstens; }
  function neuerLohn(f) { return Math.round(f.lohn * (1 + c().erhoehung.lohn)); }
  // Solange noch Löhne offen sind, gibt es keine Erhöhung.
  function kannErhoehen(f, lohnOffen) { return f.zustand !== "draussen" && !lohnOffen && !voll(f); }

  function erhoehen(f, lohnOffen) {
    if (!kannErhoehen(f, lohnOffen)) return false;
    f.lohn = neuerLohn(f);
    f.erhoehungen++;
    BI.stimmung.aendern(f, c().erhoehung.laune);
    sagen(f, c().antworten.erhoehung);
    return true;
  }

  // ---------- Zurück an die Arbeit: hilft gegen Stau, kostet etwas Laune ----------
  function zurueck(f, figuren) {
    if (!BI.figuren.zurueck(f, figuren)) return false;
    BI.stimmung.aendern(f, -c().zurueck);
    sagen(f, c().antworten.zurueck);
    f.erholtZeit = 9;   // kein grünes Plus
    return true;
  }

  // ---------- Zum Rauchen schicken: nur Raucher, höchstens einmal pro Person und Woche. Die Arbeit bleibt so lange liegen. ----------
  function darfRauchen(f, zeit) { return f.raucherWoche !== BI.zeit.woche(zeit); }
  // figuren = die Leute auf derselben Etage, denn jede hat ihre eigene Kabine
  function rauchen(f, figuren, zeit) {
    if (!darfRauchen(f, zeit) || !BI.figuren.rauchenGehen(f, figuren)) return false;
    f.raucherWoche = BI.zeit.woche(zeit);
    sagen(f, c().antworten.rauchen);
    f.erholtZeit = 9;   // das grüne Plus kommt erst nach der Zigarette
    return true;
  }
  // Fertig geraucht: der Extra-Schub. Er verfliegt wieder, wie beim Gespräch.
  function geraucht(f) {
    var vorher = f.zufriedenheit;
    BI.stimmung.aendern(f, BI.config.raucher.schicken.laune);
    f.verfliegt += f.zufriedenheit - vorher;
    f.erholtZeit = 0; f.plusGross = true;
  }

  // ---------- Reaktion ----------
  function sagen(f, saetze) {
    f.spruch = { text: saetze[Math.floor(Math.random() * saetze.length)], zeit: 0 };
    f.erholtZeit = 0; f.plusGross = true;   // großes grünes Plus
  }

  function schritt(figuren, dt) {
    var tage = dt / BI.config.zeit.sekundenProTag;
    figuren.forEach(function (f) {
      var weg = f.verfliegt * (1 - Math.exp(-tage * 3 / c().gespraech.tage));
      f.verfliegt -= weg;
      BI.stimmung.aendern(f, -weg);
      if (!f.spruch || f.gespraech) return;   // redet gerade mit Kollegen, antwortet danach
      f.spruch.zeit += dt;
      if (f.spruch.zeit > c().spruchDauer) f.spruch = null;
    });
  }

  BI.chef = { kannReden: kannReden, reden: reden, voll: voll, neuerLohn: neuerLohn, kannErhoehen: kannErhoehen, erhoehen: erhoehen, zurueck: zurueck, darfRauchen: darfRauchen, rauchen: rauchen, geraucht: geraucht, schritt: schritt };
})();
