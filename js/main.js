// Start, Bildschirmgröße, Antippen und die Schleife, die alles am Laufen hält.
(function () {
  var leinwand = document.getElementById("buero");
  var ctx = leinwand.getContext("2d");
  var leiste = document.getElementById("team");
  var figuren = BI.figuren.erstellen();
  var raum, massstab = 1, randX = 0, randY = 0, dichte = 1;
  var gewaehlt = null, knoepfe = {}, tuerOffen = 0, takt = 0;
  var hinweis = document.getElementById("hinweis"), hinweisZeit = 0;

  function anpassen() {
    var b = leinwand.parentNode.clientWidth, h = leinwand.parentNode.clientHeight;
    if (!b || !h) return;
    dichte = Math.min(window.devicePixelRatio || 1, 3);
    leinwand.width = Math.round(b * dichte);
    leinwand.height = Math.round(h * dichte);
    // Die Anordnung nehmen, in der das Büro größer dargestellt wird.
    var quer = BI.raum.bauen(true), hoch = BI.raum.bauen(false);
    var mq = Math.min(b / quer.breite, h / quer.hoehe);
    var mh = Math.min(b / hoch.breite, h / hoch.hoehe);
    raum = mq >= mh ? quer : hoch;
    massstab = Math.max(mq, mh);
    randX = (b - raum.breite * massstab) / 2;
    randY = (h - raum.hoehe * massstab) / 2;
  }

  function waehlen(id) {
    gewaehlt = gewaehlt === id ? null : id;
    figuren.forEach(function (f) {
      knoepfe[f.daten.id].knopf.setAttribute("aria-pressed", String(f.daten.id === gewaehlt));
    });
  }

  function leisteBauen() {
    figuren.forEach(function (f) {
      var abt = BI.config.abteilungen.filter(function (a) { return a.id === f.daten.abteilung; })[0];
      var knopf = document.createElement("button");
      knopf.type = "button";
      knopf.className = "person";
      knopf.style.setProperty("--abteilung", abt.farbe);
      knopf.setAttribute("aria-pressed", "false");
      var foto = document.createElement("canvas");
      foto.width = foto.height = 168;
      foto.setAttribute("aria-hidden", "true");
      knopf.appendChild(foto);
      var texte = ["name", "abteilung", "status"].map(function (klasse) {
        var s = document.createElement("span");
        s.className = klasse;
        knopf.appendChild(s);
        return s;
      });
      texte[0].textContent = f.daten.name;
      texte[1].textContent = abt.name;
      knopf.addEventListener("click", function () { waehlen(f.daten.id); });
      leiste.appendChild(knopf);
      knoepfe[f.daten.id] = { knopf: knopf, status: texte[2], foto: foto, farbe: abt.farbe, stimmung: "" };
    });
  }

  leinwand.addEventListener("click", function (e) {
    var r = leinwand.getBoundingClientRect();
    var x = (e.clientX - r.left - randX) / massstab, y = (e.clientY - r.top - randY) / massstab;
    // Zuerst die Figur selbst, sonst die Abteilung, die angetippt wurde.
    var treffer = figuren.filter(function (f) {
      return f.zustand !== "draussen" && Math.abs(x - f.x) < 28 && y < f.y + 12 && y > f.y - 125;
    }).sort(function (a, b) { return b.y - a.y; })[0];
    if (!treffer && freierPlatz(x, y)) {
      melden("Hier ist Platz für neue Mitarbeiter. Einstellen kannst du sie in einer späteren Version.");
      return;
    }
    if (!treffer) treffer = figuren.filter(function (f) {
      var z = raum.zonen[f.daten.abteilung];
      return x > z.x && x < z.x + z.b && y > z.y && y < z.y + z.h;
    })[0];
    if (treffer) waehlen(treffer.daten.id);
  });

  function freierPlatz(x, y) {
    return Object.keys(raum.zonen).some(function (id) {
      return raum.zonen[id].plaetze.some(function (p, n) {
        var besetzt = figuren.some(function (f) { return f.daten.abteilung === id && f.daten.platz === n; });
        return !besetzt && Math.abs(x - p.tisch.x) < 60 && y > p.tisch.y - 66 && y < p.tisch.y + 8;
      });
    });
  }

  function melden(text) {
    hinweis.textContent = text;
    hinweis.classList.add("sichtbar");
    clearTimeout(hinweisZeit);
    hinweisZeit = setTimeout(function () { hinweis.classList.remove("sichtbar"); }, 3500);
  }

  var vorher = 0;
  function schleife(jetzt) {
    var dt = Math.min((jetzt - vorher) / 1000, 0.1);   // nach einem Tab-Wechsel nicht springen
    vorher = jetzt;
    if (raum) {
      takt += dt;
      BI.figuren.schritt(figuren, raum, dt);
      var ziel = BI.figuren.tuerSollOffen(figuren, raum) ? 1 : 0;
      tuerOffen += (ziel - tuerOffen) * Math.min(1, dt * 7);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, leinwand.width, leinwand.height);
      ctx.setTransform(massstab * dichte, 0, 0, massstab * dichte, randX * dichte, randY * dichte);
      BI.zeichnen(ctx, raum, massstab * dichte, { figuren: figuren, gewaehlt: gewaehlt, tuerOffen: tuerOffen, takt: takt });
      figuren.forEach(function (f) {
        var k = knoepfe[f.daten.id], t = BI.figuren.text(f), art = BI.figuren.stimmung(f);
        if (k.status.textContent !== t) k.status.textContent = t;
        if (k.stimmung !== art) { k.stimmung = art; BI.person.portraet(k.foto, f.daten, k.farbe, art); }
      });
    }
    requestAnimationFrame(schleife);
  }

  leisteBauen();
  anpassen();
  window.addEventListener("resize", anpassen);
  requestAnimationFrame(function (t) { vorher = t; schleife(t); });
})();
