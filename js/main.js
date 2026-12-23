// Start, Bildschirmgröße, Maus und Finger und die Schleife, die alles am Laufen hält.
(function () {
  var leinwand = document.getElementById("buero"), ctx = leinwand.getContext("2d");
  var schild = document.getElementById("schild");
  var figuren = BI.figuren.erstellen(), kamera = BI.kamera.erstellen();
  var zeit = BI.zeit.erstellen(), arbeit = BI.arbeit.erstellen(figuren), kasse = BI.kasse.erstellen();
  var raeume = [], raum, dichte = 1, bildMass = 0, bildAlt = 0;
  var gewaehlt = null, unterMaus = null, tuerOffen = 0, takt = 0, melden = BI.hinweis.zeigen;

  // ---------- Bildschirm ----------
  function anpassen() {
    var b = leinwand.parentNode.clientWidth, h = leinwand.parentNode.clientHeight;
    if (!b || !h) return;
    dichte = BI.einstellungen.dichte(b, h);
    leinwand.width = Math.round(b * dichte);
    leinwand.height = Math.round(h * dichte);
    var quer = b > h * 1.05;
    if (!raeume.length || raum.quer !== quer) {   // ein Raum pro Etage
      raeume = [];
      for (var e = 0; e < BI.etagen.anzahl(); e++) raeume.push(BI.raum.bauen(quer, e));
    }
    raum = raeume[BI.etagen.jetzt()];
    BI.kamera.anpassen(kamera, raum, b, h);
    bildMass = 0;
  }

  // ---------- Etagen und Umzug ----------
  function hier() { return BI.etagen.auf(figuren, BI.etagen.jetzt()); }   // wer gerade zu sehen ist
  function etageWechseln() { waehlen(null); tuerOffen = 0; anpassen(); }
  function einziehen() {
    waehlen(null);
    BI.etagen.aufbauen();
    BI.statistik.einzug(BI.gebaeude.jetzt().id, zeit.tage);
    raeume = []; kamera.raum = null; tuerOffen = 0;
    kasse.zielErreicht = false;   // ab jetzt wird auf das nächste Gebäude gespart
    figuren.forEach(BI.figuren.einziehen);
    anpassen(); tasten();
  }

  // Der Hintergrund wird erst neu gemalt, wenn das Zoomen kurz zur Ruhe kommt.
  function hintergrundMass(jetzt) {
    var ziel = Math.min(BI.kamera.mass(kamera) * dichte, Math.sqrt(BI.einstellungen.hintergrund() / (raum.breite * raum.hoehe)));
    if (!bildMass) { bildMass = ziel; bildAlt = jetzt; }
    if (Math.abs(ziel - bildMass) < 0.001) bildAlt = jetzt;
    else if (jetzt - bildAlt > 250) { bildMass = ziel; bildAlt = jetzt; }
    return bildMass;
  }

  // ---------- Was liegt unter dem Zeiger? ----------
  function treffer(px, py) {
    var e = BI.kamera.ecke(kamera), m = BI.kamera.mass(kamera), x = e.x + px / m, y = e.y + py / m;
    var luft = Math.max(0, 22 / m - 24);   // am Handy etwas großzügiger
    var figur = hier().filter(function (f) {
      var unten = f.y + (BI.figuren.sitzt(f) ? 30 : 0);
      return f.zustand !== "draussen" && Math.abs(x - f.x) < 24 + luft && y < unten + 8 && y > unten - 138;
    }).sort(function (a, b) { return b.y - a.y; })[0];
    if (figur) return { art: "figur", figur: figur };
    var fund = null;
    [["kaffee", 24, 48], ["snack", 30, 104]].forEach(function (k) {
      var p = raum[k[0]];
      if (Math.abs(x - p.x) < k[1] + luft && y < p.y + 6 && y > p.y - k[2]) fund = { art: "kauf", kauf: k[0] };
    });
    if (BI.paket.da() && !raum.etage && Math.abs(x - raum.paket.x) < 40 + luft && y < raum.paket.y + 10 && y > raum.paket.y - 115) fund = { art: "paket" };
    BI.config.abteilungen.forEach(function (a) {
      raum.zonen[a.id].plaetze.forEach(function (p, n) {
        if (Math.abs(x - p.tisch.x) > 60 || y < p.tisch.y - 66 || y > p.tisch.y + 8) return;
        var f = figuren.filter(function (k) { return k.daten.abteilung === a.id && k.daten.platz === n; })[0];
        if (!f) fund = { art: "frei", platz: p, nummer: n, abt: a };
        else fund = f.zustand === "arbeitet" ? { art: "figur", figur: f } : { art: "platz", besitzer: f };   // Tisch von jemandem, der gerade weg ist
      });
    });
    return fund || BI.managerbild.treffer(raum, x, y, luft);
  }

  function beschriftung(t) {
    if (t.art === "kauf") return BI.upgrades.finden(t.kauf).name + (!BI.upgrades.stufe(t.kauf) ? " kaufen" : BI.upgrades.naechste(t.kauf) ? " ausbauen" : "");
    if (t.art === "paket") return "Paket öffnen";
    if (t.art === "manager") return BI.managerfenster.beschriftung(t.abt, BI.etagen.jetzt(), figuren);
    if (t.art === "platz") return "Platz von " + t.besitzer.daten.name + " ansehen";
    return t.art === "figur" ? t.figur.daten.name + ": " + BI.figuren.text(t.figur) : "Einstellen in " + t.abt.name + ", ab " + BI.leiste.euro.format(BI.bewerber.preis(figuren));
  }

  function antippen(px, py) {
    var t = treffer(px, py);
    if (t && t.art === "figur" && t.figur !== gewaehlt) waehlen(t.figur);
    else waehlen(null);
    if (t && t.art === "kauf") BI.laden.oeffnen(t.kauf);
    if (t && t.art === "paket") BI.paketfenster.oeffnen();
    if (t && t.art === "manager") BI.managerfenster.oeffnen(t.abt, BI.etagen.jetzt());
    if (t && t.art === "platz") BI.platzfenster.oeffnen(t.besitzer);
    if (t && t.art === "frei") BI.personal.oeffnen(t.abt, t.nummer);
  }

  function waehlen(f) {
    if (f) BI.etagen.setzen(BI.etagen.von(f));   // sie sitzt vielleicht auf einer anderen Etage
    gewaehlt = f;
    // Am Handy begleitet die Ansicht die Person, damit das Minimenü sie nicht verdeckt.
    kamera.folgt = f && kamera.b < 560 ? f : null;
    if (f) { BI.hinweis.schliessen(); BI.minimenue.oeffnen(f); BI.minimenue.zeigen(figuren, kasse.offen, zeit); } else BI.minimenue.schliessen();
  }

  // ---------- Speichern ----------
  var spiel = { zeit: zeit, arbeit: arbeit, kasse: kasse, figuren: figuren, saat: Math.floor(Math.random() * 1e9) };   // saat bestimmt, wer sich bewirbt
  function speichern() { BI.speichern.speichern(spiel); }

  // ---------- Zahltag ----------
  function tagVorbei() {
    var was = BI.kasse.tagVorbei(kasse, arbeit, figuren, zeit), m = kasse.letzterMonat, euro = BI.leiste.euro;
    var stars = (BI.zeit.tag(zeit) === 1 ? BI.manager.stars(spiel.saat, BI.zeit.woche(zeit), figuren) : []).join(" und ");
    if (stars) stars = "Bei " + stars + " bewirbt sich ein Star-Manager, nur diese Woche!";
    if (!was) { if (stars) melden(stars); return; }
    if (was === "bezahlt") melden("Zahltag! Monat " + m.nummer + ": " + euro.format(m.einnahmen) + " eingenommen, " + euro.format(m.loehne) + " Löhne bezahlt." + (stars ? " " + stars : ""));
    if (was === "offen") figuren.forEach(function (f) { BI.stimmung.aendern(f, -BI.config.zufriedenheit.lohnZuSpaet); });
    if (was === "offen") melden("Zahltag, aber das Geld reicht nicht! Verdiene bis zum nächsten Zahltag genug, sonst bist du pleite.", 9000);
    if (was === "ziel" && !BI.gebaeude.naechstes().kommtBald) BI.umzug.oeffnen(true);
    else if (was === "ziel") {
      zeit.pause = true;
      BI.meldung.zeigen({ art: "ziel", titel: "Geschafft: " + BI.gebaeude.naechstes().name + "!", text: "Nach " + m.nummer + (m.nummer === 1 ? " Monat" : " Monaten") + " kannst du dir das nächste Gebäude leisten. Auf dem Konto sind " + euro.format(arbeit.geld) + ", alle Löhne sind bezahlt. Umziehen kommt bald, dein Geld bleibt dir bis dahin.",
        weiter: function () { zeit.pause = false; } });
    }
    if (was === "pleite") {
      BI.speichern.nochmal();   // auch wer jetzt die Seite schließt, fängt neu an
      waehlen(null);
      BI.meldung.zeigen({ art: "pleite", titel: "Pleite", text: "Du konntest die Löhne von " + euro.format(kasse.offen) + " einen ganzen Monat lang nicht bezahlen. Auf dem Konto waren nur noch " + euro.format(arbeit.geld) + "." });
    }
  }

  // ---------- Maus und Finger ----------
  var finger = {}, gezogen = false, start = null;
  function punkt(e) { var r = leinwand.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function liste() { return Object.keys(finger).map(function (k) { return finger[k]; }); }

  leinwand.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    finger[e.pointerId] = punkt(e);
    if (liste().length === 1) { gezogen = false; start = punkt(e); } else gezogen = true;
    leinwand.setPointerCapture(e.pointerId);
  });

  leinwand.addEventListener("pointermove", function (e) {
    var p = punkt(e), alt = finger[e.pointerId];
    if (e.pointerType === "mouse") {
      kamera.mausX = p.x / kamera.b * 2 - 1; kamera.mausY = p.y / kamera.h * 2 - 1;
      zeiger = p;
    }
    if (!alt) return;
    var alle = liste();
    if (alle.length === 1) {
      if (!gezogen && Math.hypot(p.x - start.x, p.y - start.y) < 7) return;
      if (!gezogen) { gezogen = true; alt = start; }
      BI.kamera.schieben(kamera, p.x - alt.x, p.y - alt.y);
    } else if (alle.length === 2) {
      var q = alle[0] === alt ? alle[1] : alle[0];
      var vorher = Math.hypot(alt.x - q.x, alt.y - q.y), nachher = Math.hypot(p.x - q.x, p.y - q.y);
      BI.kamera.schieben(kamera, (p.x - alt.x) / 2, (p.y - alt.y) / 2);
      if (vorher > 10) BI.kamera.zoomen(kamera, nachher / vorher, (p.x + q.x) / 2, (p.y + q.y) / 2);
    }
    finger[e.pointerId] = p;
  });

  leinwand.addEventListener("pointerup", function (e) {
    var war = finger[e.pointerId];
    delete finger[e.pointerId];
    if (war && !gezogen) { var p = punkt(e); antippen(p.x, p.y); }
  });
  leinwand.addEventListener("pointercancel", function (e) { delete finger[e.pointerId]; });

  var zeiger = null;
  leinwand.addEventListener("pointerleave", function () { zeiger = null; kamera.mausX = kamera.mausY = 0; });
  leinwand.addEventListener("wheel", function (e) {
    e.preventDefault();
    var p = punkt(e);
    BI.kamera.zoomen(kamera, Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0016), p.x, p.y);
  }, { passive: false });
  leinwand.addEventListener("keydown", function (e) {
    var w = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key];
    if (w) { BI.kamera.schieben(kamera, w[0], w[1]); e.preventDefault(); }
    if (e.key === "+" || e.key === "-") zoomKnopf(e.key === "+" ? 1.25 : 0.8);
  });
  function zoomKnopf(f) { BI.kamera.zoomen(kamera, f, kamera.b / 2, kamera.h / 2); }
  document.getElementById("naeher").addEventListener("click", function () { zoomKnopf(1.25); });
  document.getElementById("weiter").addEventListener("click", function () { zoomKnopf(0.8); });

  function mausZeigen() {
    var ziehtGerade = liste().length > 0 && gezogen;
    unterMaus = zeiger && !ziehtGerade ? treffer(zeiger.x, zeiger.y) : null;
    if (unterMaus && unterMaus.figur && unterMaus.figur === gewaehlt) { leinwand.style.cursor = "pointer"; schild.classList.remove("sichtbar"); return; }
    leinwand.style.cursor = ziehtGerade ? "grabbing" : unterMaus ? "pointer" : "grab";
    schild.classList.toggle("sichtbar", !!unterMaus);
    if (!unterMaus) return;
    var t = beschriftung(unterMaus);
    if (schild.textContent !== t) schild.textContent = t;
    var x = Math.min(zeiger.x + 16, kamera.b - schild.offsetWidth - 8), y = Math.min(zeiger.y + 20, kamera.h - 40);
    schild.style.transform = "translate(" + x + "px," + y + "px)";
  }

  // ---------- Tastatur und Vorlesehilfe ----------
  // Unsichtbare Knöpfe, damit man die Mitarbeiter auch mit der Tab-Taste erreicht.
  function taste(text, tun) {
    var knopf = document.createElement("button");
    knopf.type = "button"; knopf.textContent = text;
    knopf.addEventListener("click", tun);
    document.getElementById("team").appendChild(knopf);
  }
  function tasten() {
    document.getElementById("team").textContent = "";
    figuren.forEach(function (f) { taste(f.daten.name + " anzeigen", function () { waehlen(f); kamera.folgt = f; }); });
    BI.config.abteilungen.forEach(function (a) {
      var n = BI.bewerber.freierPlatz(figuren, a.id);
      if (n !== null) taste("In " + a.name + " einstellen", function () { waehlen(null); BI.personal.oeffnen(a, n); });
      taste("Manager in " + a.name, function () { waehlen(null); BI.managerfenster.oeffnen(a, BI.etagen.jetzt()); });
    });
  }
  document.getElementById("zu").addEventListener("click", function () { waehlen(null); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") waehlen(null); });

  // ---------- Schleife ----------
  var vorher = 0;
  function schleife(jetzt) {
    requestAnimationFrame(schleife);
    if (!BI.einstellungen.dran(jetzt)) return;
    var dt = Math.min((jetzt - vorher) / 1000, 0.1);   // nach einem Tab-Wechsel nicht springen
    vorher = jetzt;
    if (raum) {
      // Am Handy verdecken unten das Minimenü oder die Knöpfe (68 = Höhe mit Abstand) einen Teil. So weit lässt sich die Ansicht weiterschieben.
      kamera.verdecktZiel = kamera.b >= 560 ? 0 : gewaehlt ? document.getElementById("minimenue").offsetHeight + 10 : 68;
      BI.offline.schritt(holen());
      var spiel = kasse.ende || BI.werkzeug.fensterOffen() ? 0 : BI.zeit.spielzeit(zeit, dt);   // in der Pause 0, dann steht das ganze Büro still
      takt += spiel;
      if (!zeit.pause && !kasse.ende) BI.statistik.spielzeit(dt);
      if (spiel) {
        var vorhin = arbeit.geld;
        BI.arbeit.schritt(arbeit, figuren, spiel);
        kasse.einnahmen += arbeit.geld - vorhin;
        BI.statistik.verdient(arbeit.geld - vorhin);
        BI.offline.zaehlen(arbeit.geld - vorhin, spiel);
        raeume.forEach(function (r, e) { BI.figuren.schritt(BI.etagen.auf(figuren, e), r, spiel); });
        BI.chef.schritt(figuren, spiel);
        BI.manager.schritt(spiel);
        BI.paket.schritt(spiel);
        var gestresst = BI.stimmung.schritt(figuren, spiel);
        if (gestresst) melden(gestresst.daten.name + BI.etagen.zusatz(gestresst) + (BI.etagen.anzahl() > 1 ? "," : "") + " ist gestresst: " + BI.arbeit.aufTisch(gestresst).length + " Fälle liegen auf dem Tisch.");
        if (BI.kasse.nachzahlen(kasse, arbeit, figuren)) melden("Geschafft! Die offenen Löhne sind bezahlt.");
        var rush = BI.rushhour.schritt(holen(), spiel);
        if (rush) BI.rushknopf.melden(rush);
        if (BI.zeit.schritt(zeit, spiel)) {
          tagVorbei();
          if (!kasse.ende && BI.paket.tag(zeit)) melden("Ein Paket ist angekommen! Öffne es und dreh am Glücksrad.");
        }
      }
      BI.leiste.zeigen(zeit);
      BI.etagen.zeigen(figuren);
      BI.paketfenster.anzeigen();
      BI.rushknopf.zeigen(zeit);
      BI.leiste.geldZeigen(arbeit.geld);
      BI.leiste.zielZeigen(BI.gebaeude.fortschritt(arbeit, figuren));
      BI.leiste.lohnZeigen(kasse, BI.kasse.lohnsumme(figuren), BI.kasse.tageBisZahltag(zeit));
      var ziel = BI.figuren.tuerSollOffen(hier(), raum) ? 1 : 0;
      tuerOffen += (ziel - tuerOffen) * Math.min(1, spiel * 7);
      BI.kamera.schritt(kamera, dt);
      mausZeigen();
      var e = BI.kamera.ecke(kamera), m = BI.kamera.mass(kamera) * dichte;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, leinwand.width, leinwand.height);
      ctx.setTransform(m, 0, 0, m, -Math.round(e.x * m), -Math.round(e.y * m));   // ganze Bildpunkte, sonst wird es unscharf
      BI.zeichnen(ctx, raum, hintergrundMass(jetzt), {
        figuren: hier(), arbeit: arbeit, gewaehlt: gewaehlt && gewaehlt.daten.id, unterMaus: unterMaus, tuerOffen: tuerOffen, takt: takt,
        lupe: Math.max(1, 0.93 / BI.kamera.mass(kamera))
      });
      if (gewaehlt) {
        var mm = BI.kamera.mass(kamera), mitte = gewaehlt.y - (BI.figuren.sitzt(gewaehlt) ? 25 : 55);
        // Steht Besuch daneben, rückt das Fenster weiter weg.
        var luft = gewaehlt.gespraech || gewaehlt.spruch ? 112 : gewaehlt.zustand === "arbeitet" ? 66 : 34;
        BI.minimenue.zeigen(figuren, kasse.offen, zeit);
        BI.minimenue.platzieren((gewaehlt.x - e.x) * mm, (mitte - e.y) * mm, luft * mm, kamera.b, kamera.h);
      }
    }
  }

  // Nur für Testadressen: gleich im richtigen Gebäude und mit mehr Leuten anfangen.
  function testAufbau(t) {
    if (t.statistik) { zeit.tage = t.tage; arbeit.erledigt = t.erledigt; BI.statistik.setzen(t.statistik, 0); }
    if (t.gebaeude) BI.gebaeude.setzen(t.gebaeude);
    if (t.offline) BI.offline.setzen({ zuletzt: Date.now() - t.offline.weg * 1000, geld: t.offline.proSekunde * 100, sekunden: 100 });
    for (var i = figuren.length; i < (t.leute || 0); i++) {
      var a = BI.config.abteilungen[i % 3].id, b = BI.bewerber.liste(spiel.saat, figuren, a)[0];
      b.platz = BI.bewerber.freierPlatz(figuren, a);
      BI.figuren.dazu(figuren, b).warten = 1 + i * 0.7;
    }
    if (t.stufe) testAusbau(t.stufe);
    if (t.paketTage) BI.paket.bringen();
    if (t.voll) testVoll(t.voll === true ? 99 : t.voll);
  }
  function testAusbau(stufe) {
    var plaetze = {}, laden = {};
    BI.config.upgrades.forEach(function (u) { laden[u.id] = Math.min(stufe, u.stufen.length); });
    BI.upgrades.setzen(laden);
    figuren.forEach(function (f) {
      var p = plaetze[f.daten.abteilung + "-" + f.daten.platz] = {};
      BI.config.ausstattung.forEach(function (t) { p[t.id] = Math.min(stufe, t.stufen.length); });
    });
    BI.platz.setzen(plaetze);
  }
  // Leistungstest: jeder Platz, der Laden und jeder Mitarbeiter auf der höchsten Stufe, dazu alle Manager.
  function testVoll(hoechstens) {
    testAusbau(hoechstens);
    figuren.forEach(function (f) {
      BI.figuren.hinsetzen(f);
      while (BI.chef.erhoehen(f, 0)) { /* bis zum Maximum */ }
      f.spruch = null;
      if (f.daten.abteilung !== BI.config.abteilungen[0].id) f.stapel = BI.arbeit.neueFaelle(3);
    });
    for (var e = 0; e < BI.etagen.anzahl(); e++) BI.config.abteilungen.forEach(function (a) {
      for (var woche = 1; !BI.manager.von(a.id, e) && woche < 9; woche++) {   // manche Woche bewirbt sich niemand
        var m = BI.manager.bewerber(spiel.saat, woche, figuren, a.id, e)[0];
        if (m) BI.manager.einstellen(m, figuren, arbeit, kasse, zeit);
      }
    });
    kasse.zielErreicht = true;   // sonst hält am ersten Zahltag das Fenster zum nächsten Gebäude alles an
  }

  function holen() { return spiel; }
  function mitLohn() { return { figuren: figuren, arbeit: arbeit, kasse: kasse, loehne: BI.kasse.lohnsumme(figuren), tage: BI.kasse.tageBisZahltag(zeit) }; }
  BI.laden.starten(mitLohn, function (id) {
    if (BI.upgrades.kaufen(id, arbeit, kasse.offen)) melden("Neu im Büro: " + BI.upgrades.finden(id).name + ".");
    speichern();
  }, function (leute) { if (BI.platz.etagenPaketKaufen(leute, arbeit, kasse.offen)) speichern(); });
  BI.personal.starten(holen, function (b, platz) {
    var f = BI.bewerber.einstellen(figuren, arbeit, kasse, zeit, b, platz);
    if (!f) return;
    tasten(); speichern();
    melden(b.name + " fängt heute an. Der erste Lohn gilt nur für die Tage bis zum Zahltag.");
  }, function (etagen) {
    var neue = BI.bewerber.annehmen(spiel, etagen);
    if (!neue) return;
    tasten(); speichern();
    melden((neue === 1 ? "1 neue Person fängt" : neue + " Neue fangen") + " heute " + (etagen.length === 1 ? "auf " + BI.etagen.name(etagen[0]) : "im Gebäude") + " an.");
  });
  BI.managerfenster.starten(holen, function (text) { speichern(); melden(text); });
  BI.offline.starten({ speichern: speichern, melden: melden });
  BI.platzfenster.starten(holen, speichern);
  BI.weg.starten(holen);
  BI.feier.starten(holen);
  BI.durchgangfenster.starten(holen);
  BI.paketfenster.starten(holen, function (r) {
    if (r && r.betrag) { kasse.einnahmen += r.betrag; BI.statistik.verdient(r.betrag); }
    speichern();
  });
  BI.umzug.starten({
    holen: mitLohn,
    umziehen: function () {
      if (!BI.gebaeude.umziehen(arbeit, figuren, kasse.offen)) return false;
      einziehen(); speichern();
      return true;
    }
  });
  BI.minimenue.starten({
    reden: function (f) { BI.chef.reden(f, zeit); speichern(); },
    platz: function (f) { waehlen(null); BI.platzfenster.oeffnen(f); },
    zurueck: function (f) { BI.chef.zurueck(f, figuren); speichern(); },
    rauchen: function (f) { BI.chef.rauchen(f, BI.etagen.auf(figuren, BI.etagen.von(f)), zeit); speichern(); },
    erhoehen: function (f) { BI.chef.erhoehen(f, kasse.offen); speichern(); }
  });
  BI.rushknopf.starten(holen, speichern);
  BI.einstellungen.starten(speichern, anpassen);
  if (BI.config.testStart) testAufbau(BI.config.testStart);
  if (BI.speichern.laden(spiel)) melden("Willkommen zurück! Weiter geht's in Woche " + BI.zeit.woche(zeit) + ", Tag " + BI.zeit.tag(zeit) + "." +
    (spiel.umgezogen ? " Stühle, Tische und Lampen gehören jetzt zu den einzelnen Plätzen, deine sind schon verteilt." : ""), spiel.umgezogen ? 10000 : 5000);
  else if (BI.durchgang.nr() > 1) melden("Durchgang " + BI.durchgang.nr() + " beginnt! Alle Beträge sind " + BI.durchgang.faktor() + "-mal so hoch wie am Anfang.", 8000);
  var gewonnen = BI.paketfenster.nachholen();
  if (gewonnen) melden(gewonnen);
  BI.etagen.starten(etageWechseln);
  tasten();
  setInterval(speichern, BI.config.einstellungen.speichernAlle * 1000);
  // Handys schließen Seiten oft ohne Vorwarnung, deshalb auch beim Wegwischen speichern.
  document.addEventListener("visibilitychange", function () { if (document.hidden) speichern(); });
  window.addEventListener("pagehide", speichern);
  BI.leiste.starten(zeit);
  anpassen();
  window.addEventListener("resize", anpassen);
  if (BI.config.testStart && BI.config.testStart.statistik) BI.feier.oeffnen();
  requestAnimationFrame(function (t) { vorher = t; schleife(t); });
})();
