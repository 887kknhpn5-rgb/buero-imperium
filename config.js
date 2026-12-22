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
    { id: 1, name: "Mia",  abteilung: "marketing", platz: 0, lohn: 2200, haut: "#f1c7a5", haare: "#7b3f22", frisur: "lang",
      oben: "#cf5a40", hemd: "#fff6ee", hose: "#2f3b4c", schuhe: "#6b3326" },
    { id: 2, name: "Tom",  abteilung: "sales",     platz: 0, lohn: 2600, haut: "#dba57c", haare: "#2d2522", frisur: "kurz", bart: true,
      oben: "#33475f", hemd: "#f3f6fa", krawatte: "#e0a02a", hose: "#3a3f49", schuhe: "#3b2a22" },
    { id: 3, name: "Lena", abteilung: "finance",   platz: 0, lohn: 2400, haut: "#93603f", haare: "#1d181a", frisur: "dutt", brille: true,
      oben: "#3c9a70", hemd: "#f7f3e6", hose: "#54483f", schuhe: "#2b2523" }
  ],

  zeit: {
    sekundenProTag: 20,   // so lange dauert ein Tag im Spiel
    tageProWoche: 5,
    schnellFaktor: 2      // Tempo, wenn der 2x-Knopf an ist
  },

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
    pauseMin: 2.5,              // Sekunden in der Küche, am Drucker oder am Pausentisch
    pauseMax: 4.5,
    gesteAbstandMin: 2,         // Sekunden zwischen zwei Gesten am Tisch
    gesteAbstandMax: 5,
    gespraechChance: 0.6,      // wie oft jemand statt einer Pause Kollegen besucht (0 bis 1)
    schluckeProFlasche: 3,      // danach ist die Flasche leer
    satzDauer: 2.8              // Sekunden pro Satz in einer Sprechblase
  },

  // Was die Mitarbeiter am Tisch zwischendurch tun, mit Dauer in Sekunden.
  gesten: { strecken: 2, telefon: 5.5, handy: 5, trinken: 2.8, denken: 2.6 },

  // Kleine Gespräche. Der erste Satz kommt vom Besuch, dann geht es abwechselnd weiter.
  gespraeche: [
    ["Hast du kurz Zeit?", "Klar, was gibt's?", "Nichts. Ich wollte nur mal weg vom Bildschirm."],
    ["Kommst du mit zum Mittag?", "Gib mir fünf Minuten."],
    ["Der Drucker spinnt wieder.", "Hast du ihn schon angeschrien?", "Zweimal."],
    ["Wie war dein Wochenende?", "Viel zu kurz."],
    ["Wer hat meinen Joghurt gegessen?", "Ich nicht. Ehrlich.", "Du hast da was am Kinn."],
    ["Der Kunde von gestern war echt nett.", "Kommt vor. Selten, aber kommt vor."],
    ["Haben wir eigentlich eine Kaffeemaschine?", "Noch nicht. Frag mal den Chef."],
    ["Meeting um drei?", "Hätte das keine Mail sein können?"],
    ["Schöne neue Pflanze.", "Die ist aus Plastik.", "Und ich gieße sie seit Wochen!"]
  ],

  ansicht: {
    startZoom: 1,          // 1 = das Büro füllt genau den Bildschirm
    startZoomHandy: 1.2,   // am Handy hochkant etwas näher dran
    maxZoom: 3,
    mausSchwenk: 18        // wie weit das Bild der Maus folgt (0 = aus)
  }
};
