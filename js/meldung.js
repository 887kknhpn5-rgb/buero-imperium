// Das große Fenster in der Mitte: pleite oder Ziel erreicht.
(function () {
  var fenster = document.getElementById("meldung"), weiter = document.getElementById("weiterspielen"), danach = null;

  function zeigen(o) {
    document.getElementById("meldung-titel").textContent = o.titel;
    document.getElementById("meldung-text").textContent = o.text;
    fenster.setAttribute("data-art", o.art);
    weiter.hidden = !o.weiter;
    danach = o.weiter;
    fenster.showModal();
  }

  weiter.addEventListener("click", function () { fenster.close(); danach(); });
  document.getElementById("neustart").addEventListener("click", function () { BI.speichern.neuesSpiel(); location.reload(); });
  fenster.addEventListener("cancel", function (e) { e.preventDefault(); if (danach) weiter.click(); });   // Esc

  BI.meldung = { zeigen: zeigen, offen: function () { return fenster.open; } };
})();
