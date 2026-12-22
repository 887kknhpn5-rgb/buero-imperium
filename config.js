// Hier stehen alle Zahlen und Namen des Spiels.
// Zum Ausprobieren: Wert ändern, speichern, Seite im Browser neu laden.
var BI = window.BI || {};

BI.config = {
  abteilungen: [
    { id: "marketing", name: "Marketing", farbe: "#d9583b" },
    { id: "sales",     name: "Sales",     farbe: "#d9951a" },
    { id: "finance",   name: "Finance",   farbe: "#2f8f63" }
  ],

  // Plätze pro Abteilung. Besetzt ist, wer unten einen "platz" hat (0 = erster Tisch).
  plaetzeProAbteilung: 4,

  mitarbeiter: [
    { id: 1, name: "Mia",  abteilung: "marketing", platz: 0, haut: "#f1c7a5", haare: "#7b3f22", frisur: "lang",
      oben: "#cf5a40", hemd: "#fff6ee", hose: "#2f3b4c", schuhe: "#6b3326" },
    { id: 2, name: "Tom",  abteilung: "sales",     platz: 0, haut: "#dba57c", haare: "#2d2522", frisur: "kurz", bart: true,
      oben: "#33475f", hemd: "#f3f6fa", krawatte: "#e0a02a", hose: "#3a3f49", schuhe: "#3b2a22" },
    { id: 3, name: "Lena", abteilung: "finance",   platz: 0, haut: "#93603f", haare: "#1d181a", frisur: "dutt", brille: true,
      oben: "#3c9a70", hemd: "#f7f3e6", hose: "#54483f", schuhe: "#2b2523" }
  ],

  zufriedenheit: {
    start: 75,        // 0 bis 100
    gutAb: 65,        // ab hier grüner Smiley
    mittelAb: 35      // ab hier gelber Smiley, darunter rot
  },

  figuren: {
    tempo: 105,                 // Laufgeschwindigkeit (höher = schneller)
    abstandBeimReinkommen: 1.8, // Sekunden zwischen zwei Figuren an der Tür
    arbeitszeitMin: 9,          // so lange bleiben sie mindestens am Platz (Sekunden)
    arbeitszeitMax: 22,         // ... und höchstens, dann gehen sie kurz weg
    pauseMin: 2.5,              // Sekunden in der Küche oder am Drucker
    pauseMax: 4.5
  }
};
