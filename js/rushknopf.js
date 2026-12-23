// Der Knopf für die Rush Hour unten links im Bild und die Meldungen dazu.
(function () {
  var knopf = document.getElementById("rush"), titel = document.getElementById("rush-titel"), info = document.getElementById("rush-info"), balken = document.getElementById("rush-balken");
  var buehne = knopf.parentNode, gezeigt = "";
  function c() { return BI.config.rushhour; }

  function melden(was) {
    var mehr = Math.round(c().mehrGeld * 100) + " % mehr Geld";
    if (was === "angesagt") BI.hinweis.zeigen("Morgen kommt die Rush Hour von allein. Oder du startest sie heute schon selbst.", 7000);
    if (was === "start") BI.hinweis.zeigen("Rush Hour! Viel mehr Kunden rufen an und jeder neue Auftrag bringt " + mehr + ". Dein Team gerät schneller in Stress.", 7000);
    if (was === "ende") { var n = BI.rushhour.stand().dazu; BI.hinweis.zeigen("Rush Hour geschafft! " + (n === 1 ? "1 zusätzlicher Auftrag" : n + " zusätzliche Aufträge") + ". Dein Team erholt sich jetzt ein paar Tage.", 6000); }
  }

  function zeigen(zeit) {
    var laeuft = BI.rushhour.laeuft(), kann = BI.rushhour.kann(zeit), tage = BI.rushhour.tageBis(zeit), art = laeuft ? "laeuft" : kann ? "bereit" : "vorbei";
    if (laeuft) balken.style.transform = "scaleX(" + BI.rushhour.anteil().toFixed(3) + ")";
    var stand = [art, zeit.tage].join();
    if (stand === gezeigt) return;
    gezeigt = stand;
    knopf.dataset.art = art;
    knopf.disabled = !kann;
    buehne.classList.toggle("rushhour", laeuft);
    titel.textContent = laeuft ? "Rush Hour läuft" : kann ? "Rush Hour starten" : "Rush Hour";
    info.textContent = laeuft ? "" : !kann ? "wieder ab Woche " + (BI.zeit.woche(zeit) + 1) : !c().vonAllein || tage < 1 ? "einmal pro Woche" : tage === 1 ? "kommt sonst morgen" : "kommt sonst in " + tage + " Tagen";
  }

  function starten(zeit, danach) {
    knopf.addEventListener("click", function () {
      if (!BI.rushhour.starten(zeit)) return;
      melden("start"); zeigen(zeit); danach();
    });
  }

  BI.rushknopf = { starten: starten, zeigen: zeigen, melden: melden };
})();
