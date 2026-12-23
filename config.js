// Hier stehen alle Zahlen und Namen des Spiels.
// Zum Ausprobieren: Wert ändern, speichern, Seite im Browser neu laden.
var BI = window.BI || {};

BI.config = {
  abteilungen: [
    // Die Arbeit wandert von oben nach unten. sekundenProFall = reine Arbeitszeit am Tisch, Pausen kommen dazu.
    // Marketing braucht am längsten, sonst staut es sich dahinter von allein.
    { id: "marketing", name: "Marketing", farbe: "#d9583b", sekundenProFall: 15, aufgabe: "Kunden gewinnen",
      ergebnis: "kunde", arbeitsGeste: "telefon", moebel: "pinnwand" },
    { id: "sales",     name: "Sales",     farbe: "#d9951a", sekundenProFall: 11, aufgabe: "Vertrag abschließen",
      ergebnis: "vertrag", arbeitsGeste: "telefon", moebel: "whiteboard" },
    { id: "finance",   name: "Finance",   farbe: "#2f8f63", sekundenProFall: 12, aufgabe: "Vertrag abrechnen",
      ergebnis: "geld", arbeitsGeste: "akte", moebel: "ordner" }
  ],

  // New Game+: Nach dem Finale fängt man wieder im Büro an, mit allen Beträgen mal so viel und einem Bonus nach Wahl.
  // erster = was der Bonus beim ersten Mal bringt. Jede weitere gleiche Wahl bringt weniger, zusammen nie mehr als grenze.
  durchgang: {
    mal: 2,
    hoechstens: 20,
    boni: [
      { id: "tempo", name: "Eingespieltes Team", text: "Alle arbeiten # schneller", erster: 0.1, grenze: 0.3 },
      { id: "preis", name: "Mengenrabatt", text: "Upgrades # günstiger", erster: 0.15, grenze: 0.4 },
      { id: "laune", name: "Gutes Klima", text: "Laune sinkt # langsamer", erster: 0.2, grenze: 0.5 }
    ]
  },

  geld: {
    start: 5000,
    // Was ein Auftrag wert ist, steht unten bei den Gebäuden. Das Geld kommt, sobald Finance ihn abgerechnet hat.
    kleineHaeufiger: 2.5, // 1 = jeder Wert gleich oft, höher = kleine Aufträge häufiger, große seltener
    runden: 50,           // auf so viele Euro gerundet
    grossAb: 0.6          // ab hier in der Spanne (0 bis 1) ist ein Auftrag dick und hat eine goldene Mappe
  },

  // Dein Weg vom Büro zum Imperium, in dieser Reihenfolge. Plätze = Etagen x 3 Abteilungen x plaetzeProAbteilung.
  // auftrag = so viel Euro bringt ein Auftrag dort (ohne Angabe wie im Gebäude davor). preisFaktor = so viel teurer sind Laden und Ausstattung als im Büro. Der Lohn der Manager richtet sich nach dem Auftragswert. platzFaktor = dasselbe für neue Arbeitsplätze (ohne Angabe gilt preisFaktor). lohnFaktor = so viel mehr Lohn verlangen die Leute dort.
  // look = wie es innen aussieht (siehe js/lagerhalle.js, js/stadtbuero.js und js/campus.js, ohne Angabe wie das Büro). kommtBald = man kann noch nicht einziehen.
  gebaeude: [
    { id: "buero",         name: "Büro",                    etagen: 1, preis: 0,       auftrag: { von: 700, bis: 1500 },  preisFaktor: 1, lohnFaktor: 1 },
    { id: "lagerhalle",    name: "Lagerhalle",              etagen: 2, preis: 100000,  auftrag: { von: 1500, bis: 3500 }, preisFaktor: 3.6, lohnFaktor: 1.2, look: "lagerhalle" },
    { id: "stadtbuero",    name: "Bürogebäude in der Stadt", kurz: "Bürogebäude", etagen: 3, preis: 300000,  auftrag: { von: 6000, bis: 9000 }, preisFaktor: 14, platzFaktor: 5, lohnFaktor: 3, look: "stadtbuero" },
    { id: "campus",        name: "Firmencampus",            etagen: 4, preis: 1000000, auftrag: { von: 10000, bis: 16000 }, preisFaktor: 28, platzFaktor: 6.25, lohnFaktor: 5, look: "campus" },
    { id: "wolkenkratzer", name: "Wolkenkratzer",           etagen: 6, preis: 3000000, auftrag: { von: 14000, bis: 22000 }, preisFaktor: 40, platzFaktor: 6, lohnFaktor: 9, look: "wolkenkratzer" },
    { id: "megatower",     name: "Mega-Tower",              etagen: 10, preis: 10000000, auftrag: { von: 25000, bis: 40000 }, preisFaktor: 58, platzFaktor: 6, lohnFaktor: 16, look: "megatower" },
    // etagenPreis = ein neuer Platz kostet auf Etage 1 so viel (erste) und auf jeder Etage darüber mehr. Gilt statt platzFaktor, egal in welcher Reihenfolge man einstellt.
    // Das Finale. mindestStufe: So weit muss vorher jeder Arbeitsplatz ausgebaut sein. alleManager: Auf jeder Etage müssen alle Manager da sein.
    { id: "ring",          name: "Imperium-Ring",           etagen: 20, preis: 50000000, mindestStufe: 4, alleManager: true, auftrag: { von: 60000, bis: 90000 }, preisFaktor: 110, etagenPreis: { erste: 1000000, mehr: 300000 }, lohnFaktor: 36, look: "ring" }
  ],
  umzugNurVoll: true,     // true = das nächste Gebäude gibt es erst, wenn alle Plätze besetzt sind

  arbeit: {
    wartetAmAnfang: 1,    // so viele Fälle liegen zu Beginn schon bei Sales und Finance
    stauAb: 5,            // ab so vielen Fällen auf einem Tisch wird die Anzeige rot, und die Person hat Stress
    ausgleichAlle: 0.4,   // Sekunden, bis der nächste Fall von einem vollen Tisch zu einem leereren wandert
    flugDauer: 1.2,       // Sekunden, bis ein Fall beim nächsten Tisch ankommt
    // Rohrpost: bringt Fälle auf eine andere Etage. Zuerst wird aber immer auf der eigenen Etage verteilt.
    rohrpost: {
      weg: 0.9,           // Sekunden vom Tisch zum Rohr und vom Rohr zum Tisch
      start: 1.1,         // Sekunden im Rohr, dazu kommt für jede Etage:
      proEtage: 0.7,
      lohntAb: 1          // ab so vielen Fällen Unterschied lohnt sich das Rohr. Höher = mehr bleibt auf der eigenen Etage
    },
    geldDauer: 2          // Sekunden, das "+850 €" zu sehen ist
  },

  // Rush Hour: einmal pro Woche, per Knopf unten links.
  rushhour: {
    vonAllein: true,      // true = wer nicht drückt, bekommt sie am letzten Tag der Woche von allein
    tage: 1,              // so lange dauert sie
    tempo: { marketing: 2, sales: 2, finance: 2 },   // so viel mal schneller arbeitet jede Abteilung. Finance braucht genug, sonst bleibt danach ein Berg liegen
    pausen: 0.15,         // so oft macht noch jemand Pause, wenn eine dran wäre (0 = nie, 1 = wie immer)
    wert: 0.7,            // Eile kostet Qualität: so viel ist ein Auftrag aus der Rush Hour wert (0.7 = 30 % weniger). Sonst kommt zu viel Geld rein
    laune: 10,            // so viel Laune kostet sie. Wer schon angeschlagen ist, verliert weniger, ab "nieUnter" gar nichts mehr
    nieUnter: 45,         // tiefer drückt sie niemanden, rot wird also keiner nur durch die Rush Hour
    // Wer darüber liegt, sinkt zusätzlich schnell auf etwa diesen Wert, sonst merkt ein voll ausgebautes Gebäude nichts davon (gelb ist unter 65, rot unter 35).
    sinktAuf: 62,
    streuung: 6,          // bei manchen so viel höher oder tiefer, damit nicht alle im selben Moment gelb werden
    sinktTempo: 5,        // wie schnell es dorthin geht (höher = früher gelb)
    erholtProTag: 16,     // so viel davon kommt danach pro Tag zurück (niedriger = das Team bleibt länger angeschlagen)
    erholtMehr: 1.1,      // es kommt etwas mehr zurück, als sie gekostet hat. Das gleicht die ausgefallenen Pausen aus, sonst sinkt die Laune von Woche zu Woche
    abstand: 2            // so viele Tage Ruhe liegen mindestens zwischen zwei Rush Hours
  },

  // Plätze pro Abteilung auf jeder Etage. Besetzt ist, wer unten einen "platz" hat (0 = erster Tisch).
  plaetzeProAbteilung: 4,

  mitarbeiter: [
    { id: 1, name: "Mia",  abteilung: "marketing", platz: 0, lohn: 2200, haut: "#f1c7a5", haare: "#7b3f22", frisur: "lang",
      oben: "#cf5a40", hemd: "#fff6ee", hose: "#2f3b4c", schuhe: "#6b3326" },
    { id: 2, name: "Tom",  abteilung: "sales",     platz: 0, lohn: 2600, raucht: true, haut: "#dba57c", haare: "#2d2522", frisur: "kurz", bart: true,
      oben: "#33475f", hemd: "#f3f6fa", krawatte: "#e0a02a", hose: "#3a3f49", schuhe: "#3b2a22" },
    { id: 3, name: "Lena", abteilung: "finance",   platz: 0, lohn: 2400, haut: "#93603f", haare: "#1d181a", frisur: "dutt", brille: true,
      oben: "#3c9a70", hemd: "#f7f3e6", hose: "#54483f", schuhe: "#2b2523" }
  ],

  // Neue Leute. Der erste zusätzliche Schreibtisch kostet tischPreis, jeder weitere tischMehr mehr.
  einstellen: {
    tischPreis: 1500,
    tischMehr: 1000,
    // Wie viele sich an einem Tag in einer Abteilung auf einer Etage bewerben: 20 % niemand, 30 % einer, 30 % zwei, 20 % drei. Höchstens so viele, wie es Stärken gibt.
    // Zwei Tage hintereinander niemand kommt nicht vor.
    bewerber: [0.2, 0.3, 0.3, 0.2],
    ersteTage: 5,         // so viele Tage bewirbt sich am Anfang immer mindestens einer
    // lohn, tempo ...: 1 = normal, 1.15 = 15 % mehr. sinken = wie schnell die Laune sinkt, erholung = wie viel Pausen und Kollegen bringen,
    // sitzen = wie lange jemand am Stück am Platz bleibt. Eine Stärke soll immer schwächer sein als der passende Manager (unten).
    staerken: [
      { id: "schnell",  name: "schnell",   text: "Arbeitet 15 % schneller, kostet aber mehr.", lohn: 1.15, tempo: 1.15 },
      { id: "sparsam",  name: "günstig",   text: "Braucht wenig Lohn, arbeitet 8 % langsamer.", lohn: 0.82, tempo: 0.92 },
      { id: "gelassen", name: "gelassen",  text: "Die Laune sinkt 30 % langsamer.", lohn: 1.04, sinken: 0.7 },
      { id: "fleissig", name: "fleißig",   text: "Bleibt 15 % länger am Platz und macht weniger Pausen.", lohn: 1.02, sitzen: 1.15 },
      { id: "gesellig", name: "gesellig",  text: "Pausen und Gespräche heben die Laune 50 % mehr.", lohn: 1.02, erholung: 1.5 }
    ],
    // Name und passende Frisuren
    namen: [["Emma", ["lang", "dutt"]], ["Sofia", ["lang", "dutt"]], ["Aylin", ["lang", "dutt"]], ["Hanna", ["lang", "dutt"]], ["Clara", ["lang", "dutt"]],
      ["Nora", ["lang", "dutt", "kurz"]], ["Jana", ["lang", "dutt"]], ["Mira", ["lang", "dutt"]], ["Ida", ["lang", "dutt"]], ["Leyla", ["lang", "dutt"]],
      ["Ben", ["kurz"]], ["Emre", ["kurz"]], ["Felix", ["kurz"]], ["Jonas", ["kurz"]], ["Malik", ["kurz"]],
      ["Oskar", ["kurz"]], ["Paul", ["kurz"]], ["Samir", ["kurz"]], ["Theo", ["kurz"]], ["Luca", ["kurz"]],
      ["Lea", ["lang", "dutt"]], ["Marie", ["lang", "dutt"]], ["Zeynep", ["lang", "dutt"]], ["Greta", ["lang", "dutt"]], ["Alina", ["lang", "dutt"]], ["Frieda", ["lang", "dutt"]],
      ["Yara", ["lang", "dutt"]], ["Paula", ["lang", "dutt", "kurz"]], ["Elif", ["lang", "dutt"]], ["Romy", ["lang", "dutt", "kurz"]], ["Anna", ["lang", "dutt"]], ["Lotte", ["lang", "dutt"]],
      ["Selin", ["lang", "dutt"]], ["Vera", ["lang", "dutt", "kurz"]], ["Amina", ["lang", "dutt"]], ["Helena", ["lang", "dutt"]], ["Kim", ["lang", "dutt", "kurz"]], ["Nele", ["lang", "dutt"]],
      ["Ella", ["lang", "dutt"]], ["Thea", ["lang", "dutt"]], ["Rosa", ["lang", "dutt"]], ["Pia", ["lang", "dutt", "kurz"]],
      ["Finn", ["kurz"]], ["Noah", ["kurz"]], ["Can", ["kurz"]], ["Leon", ["kurz"]], ["Anton", ["kurz"]], ["Moritz", ["kurz"]], ["David", ["kurz"]], ["Yusuf", ["kurz"]],
      ["Erik", ["kurz"]], ["Karl", ["kurz"]], ["Matteo", ["kurz"]], ["Hamza", ["kurz"]], ["Simon", ["kurz"]], ["Nils", ["kurz"]], ["Aaron", ["kurz"]], ["Kofi", ["kurz"]],
      ["Jakob", ["kurz"]], ["Milan", ["kurz"]], ["Rafael", ["kurz"]], ["Tim", ["kurz"]], ["Viktor", ["kurz"]], ["Arda", ["kurz"]]],
    aussehen: {
      haut: ["#f1c7a5", "#e7b48e", "#dba57c", "#b97f57", "#93603f", "#6f4630"],
      haare: ["#7b3f22", "#2d2522", "#1d181a", "#c99a4e", "#a8552b", "#55555c"],
      oben: ["#cf5a40", "#33475f", "#3c9a70", "#7a5ea8", "#c98a2b", "#3f7f9c", "#a34a6b", "#5b6b4a"],
      hemd: ["#fff6ee", "#f3f6fa", "#f7f3e6", "#dfeaf3"],
      hose: ["#2f3b4c", "#3a3f49", "#54483f", "#26303a"],
      schuhe: ["#6b3326", "#3b2a22", "#2b2523"],
      krawatte: ["#e0a02a", "#b8433a", "#3a6ea5"]
    }
  },

  zeit: {
    sekundenProTag: 20,   // so lange dauert ein Tag im Spiel
    tageProWoche: 5,
    wochenProMonat: 4,    // danach ist Zahltag
    schnellFaktor: 2      // Tempo, wenn der 2x-Knopf an ist
  },

  zufriedenheit: {
    start: 75,        // 0 bis 100
    gutAb: 65,        // ab hier grüner Smiley
    mittelAb: 35,     // ab hier gelber Smiley, darunter rot
    grundwert: 40,    // dahin sinkt sie von allein
    wandelProTag: 0.04,   // wie schnell sie sinkt (höher = schneller)
    erholung: { pausentisch: 4, kueche: 2, kaffee: 3, snack: 3, gespraech: 2, rauchen: 3 },   // so viel Laune bringt eine Pause, Wasser, Kaffee, ein Snack, eine Zigarette oder Reden mit Kollegen
    stressTempo: 2,       // bei Stress sinkt sie so viel schneller ...
    stressErholung: 0.5,  // ... und Pausen helfen nur halb so viel
    stressAbzug: 15,      // so viel tiefer sinkt sie bei Stau (Stau ab "stauAb" oben bei arbeit)
    stressEndeBei: 2,     // erst bei so wenigen wartenden Fällen ist der Stress wieder vorbei
    lohnZuSpaet: 25,      // so viel verlieren alle sofort, wenn am Zahltag das Geld fehlt
    tempo: { gut: 1, mittel: 0.8, schlecht: 0.6 }   // Arbeitstempo je Smiley, langsamer wird niemand
  },

  // Was du als Chef tun kannst (Knöpfe im Fenster der Mitarbeiter).
  chef: {
    gespraech: {
      laune: 12,          // so viel Laune bringt es sofort (Reden mit Kollegen bringt nur 2)
      verfliegt: 0.75,    // dieser Teil davon ist nach ein paar Tagen wieder weg
      tage: 5             // ... und zwar nach so vielen Tagen
    },
    erhoehung: {
      lohn: 0.08,         // 8 % mehr Lohn, für immer
      leistung: 0.06,     // 6 % schneller, für immer
      laune: 20,          // so viel Laune bringt sie sofort
      grundwert: 8,       // und so viel höher bleibt die Laune auf Dauer
      hoechstens: 5       // so oft pro Person
    },
    zurueck: 5,           // so viel Laune kostet es, jemanden zurück an die Arbeit zu schicken
    spruchDauer: 3.5,     // Sekunden, die eine Antwort zu lesen ist
    antworten: {
      gut: ["Danke, läuft bei mir!", "Schön, dass du fragst.", "Alles bestens, Chef!"],
      mittel: ["Danke, das tut gut.", "Gut, dass wir reden.", "Okay, weiter geht's."],
      schlecht: ["Endlich hört mal jemand zu.", "Das war nötig. Danke."],
      stress: ["Puh, es ist echt viel.", "Danke, ich schaff das."],
      rauchen: ["Danke, bin gleich wieder da!", "Du kennst mich, Chef.", "Genau das brauch ich jetzt."],
      zurueck: ["Bin ja schon unterwegs.", "Schon gut, ich geh ja.", "Nicht mal fünf Minuten?"],
      erhoehung: ["Mehr Geld? Danke, Chef!", "Wow, das hat sich gelohnt!", "Jetzt geb ich richtig Gas!"]
    }
  },

  // Der Laden, für das ganze Team. wirkung "tempo" = alle arbeiten so viel schneller,
  // "laune" = bei allen sinkt die Motivation so viel langsamer. 0.06 = 6 %.
  // Eine höhere Stufe ersetzt die vorige, verschiedene Upgrades zählen zusammen.
  upgrades: [
    { id: "kaffee", name: "Kaffeemaschine", wirkung: "tempo", stufen: [
      { name: "Filterkaffee", preis: 1400, wert: 0.06 },
      { name: "Vollautomat", preis: 4500, wert: 0.11 },
      { name: "Barista-Maschine", preis: 13500, wert: 0.16 },
      { name: "Mit Mahlwerk", preis: 36000, wert: 0.2 },
      { name: "Goldene Espressobar", preis: 85000, wert: 0.24 },
      { name: "Roboter-Barista", preis: 180000, wert: 0.28 }] },
    { id: "snack", name: "Snackautomat", wirkung: "laune", stufen: [
      { name: "Kleiner Automat", preis: 2100, wert: 0.04 },
      { name: "Mit Getränken", preis: 6000, wert: 0.08 },
      { name: "Snack-Paradies", preis: 15500, wert: 0.12 },
      { name: "Mit Eistruhe", preis: 36000, wert: 0.16 },
      { name: "Donut-Automat", preis: 75000, wert: 0.2 },
      { name: "Goldener Automat", preis: 150000, wert: 0.24 }] }
  ],

  // Ausstattung für jeden Arbeitsplatz einzeln. Wirkt nur auf die Person, die dort sitzt.
  ausstattung: [
    // Am Anfang steht überall ein Büro-Laptop.
    { id: "pc", name: "PC", wirkung: "tempo", stufen: [
      { name: "Office-PC", preis: 1400, wert: 0.15 },
      { name: "Breitbild-PC", preis: 3600, wert: 0.28 },
      { name: "Workstation", preis: 9400, wert: 0.4 },
      { name: "Profi-Workstation", preis: 20000, wert: 0.52 },
      { name: "High-End-PC", preis: 40000, wert: 0.66 },
      { name: "KI-Supercomputer", preis: 75000, wert: 0.8 }] },
    { id: "lampe", name: "Lampe", wirkung: "tempo", stufen: [
      { name: "Warmes Licht", preis: 400, wert: 0.06 },
      { name: "Tageslicht", preis: 1050, wert: 0.11 },
      { name: "Designerlampe", preis: 2600, wert: 0.16 },
      { name: "Lavalampe", preis: 5400, wert: 0.21 },
      { name: "RGB-Lichtstab", preis: 10500, wert: 0.25 },
      { name: "Kristallkugel", preis: 20000, wert: 0.3 }] },
    { id: "stuhl", name: "Stuhl", wirkung: "laune", stufen: [
      { name: "Gepolstert", preis: 550, wert: 0.05 },
      { name: "Ergonomisch", preis: 1350, wert: 0.1 },
      { name: "Gaming-Stuhl", preis: 3200, wert: 0.15 },
      { name: "Chefsessel", preis: 6800, wert: 0.2 },
      { name: "Massagesessel", preis: 13500, wert: 0.25 },
      { name: "Goldener Thron", preis: 25000, wert: 0.3 }] },
    { id: "tisch", name: "Tisch", wirkung: "laune", stufen: [
      { name: "Eiche", preis: 700, wert: 0.06 },
      { name: "Modern weiß", preis: 1650, wert: 0.12 },
      { name: "Mit LED-Streifen", preis: 3900, wert: 0.18 },
      { name: "Glastisch", preis: 8300, wert: 0.24 },
      { name: "Marmor mit Gold", preis: 16000, wert: 0.3 },
      { name: "Kommandozentrale", preis: 30000, wert: 0.36 }] }
  ],

  // Bonus von voll ausgebauten Plätzen, für jeden erledigten Fall. Bei Marketing und Sales wird der Auftrag wertvoller, das Geld kommt erst bei Finance.
  // chance: 1 = immer, 0.2 = bei 20 %. mehr: Anteil vom Wert des Auftrags.
  platzBonus: {
    marketing: { chance: 1,   mehr: 0.1 },
    sales:     { chance: 1,   mehr: 0.1 },
    finance:   { chance: 0.2, mehr: 0.5 }
  },

  // Alle paar Tage kommt ein Paket mit einem Glücksrad. Es wartet, bis du es öffnest, mehr als eins liegt nie da.
  // chance = Größe des Feldes auf dem Rad. sekunden = Spielzeit, 100 = eine Woche. Läuft ein Bonus schon, wird er länger.
  paket: {
    alleTage: 20,         // so viele Tage nach dem Öffnen kommt frühestens das nächste, 20 = ein Spielmonat. Läuft dann noch ein Bonus, kommt es erst danach.
    ersterTag: 5,         // das erste kommt nach so vielen Tagen
    hoechstens: 1800,     // länger als so viele Sekunden läuft kein Bonus, auch nicht zusammengezählt
    boni: {
      geld:  { name: "2x Geld", mal: 2, farbe: "#ffb930" },         // jeder abgerechnete Auftrag und jeder Platzbonus
      laune: { name: "Gute Laune", mal: 1, farbe: "#35a874" },      // solange sinkt bei niemandem die Laune
      tempo: { name: "Turbo", mal: 1.3, farbe: "#d9583b" }          // alle arbeiten 30 % schneller
    },
    gewinne: [
      { id: "geld", kurz: "2x Geld", name: "Doppeltes Geld", chance: 18, bonus: "geld", sekunden: 100, farbe: "#ffb930", dunkel: true, text: "Jeder Auftrag bringt doppelt so viel." },
      { id: "laune", kurz: "Gute Laune", name: "Gute Laune", chance: 22, bonus: "laune", sekunden: 200, farbe: "#23794f", text: "Solange wird niemand unzufriedener, nicht einmal bei Stress." },
      { id: "geldlang", kurz: "★ 10 Min.", name: "★ Doppeltes Geld", chance: 2, bonus: "geld", sekunden: 600, farbe: "#fff0a8", dunkel: true, text: "Hauptgewinn! Jeder Auftrag bringt doppelt so viel, und das richtig lange!" },
      { id: "tempo", kurz: "Turbo", name: "Turbo", chance: 20, bonus: "tempo", sekunden: 100, farbe: "#b9432a", text: "Alle arbeiten 30 % schneller." },
      { id: "pizza", kurz: "Pizza", name: "Pizza für alle", chance: 20, laune: 15, farbe: "#7a5ea8", text: "Das ganze Team hat sofort bessere Laune." },
      { id: "launelang", kurz: "★ 10 Min.", name: "★ Gute Laune", chance: 2, bonus: "laune", sekunden: 600, farbe: "#fff0a8", dunkel: true, text: "Hauptgewinn! Solange wird niemand unzufriedener, nicht einmal bei Stress." },
      { id: "koffer", kurz: "Geldkoffer", name: "Geldkoffer", chance: 16, auftraegeProKopf: 0.5, farbe: "#2f6f8f", text: "# landen sofort auf deinem Konto." }
    ]
  },

  // Manager: auf jeder Etage höchstens einer pro Abteilung, mit eigenem Platz. Wirkt auf seine Abteilung auf dieser Etage, 1 = keine Wirkung.
  // tempo 1.25 = 25 % schneller, sinken = wie schnell die Laune sinkt, pause = wie lange Pausen dauern, ausstattung = Preis für PC, Lampe, Stuhl und Tisch,
  // auftrag = was ein Auftrag wert ist, der hier bearbeitet wird, sitzen und erholung wie bei den Stärken oben, leistung = was eine Gehaltserhöhung an Tempo bringt, teamlohn = Lohn der Leute.
  // Im Text vom Vorteil steht # für die Prozente, je nachdem, wie gut jemand ist.
  // lohn = Vielfaches vom Lohn der ersten Person in der Abteilung, in größeren Gebäuden so viel mehr, wie dort die Aufträge mehr bringen.
  manager: {
    abLeuten: 3,          // so viele Leute braucht die Abteilung auf der Etage, vorher bewirbt sich niemand
    // Wie viele sich in einer Woche an einem Pult bewerben: 15 % niemand, 45 % einer, 30 % zwei, 10 % drei. Zwei Wochen hintereinander niemand kommt nicht vor.
    bewerber: [0.15, 0.45, 0.3, 0.1],
    // Wie gut jemand ist. chance = wie oft, vorteil = Vielfaches vom Vorteil unten, der Nachteil bleibt gleich. lohn = Vielfaches vom Lohn unten.
    // Auch bei "schwach" muss der Vorteil stärker bleiben als die gleiche Stärke bei Mitarbeitern. Wer keine Angabe hat (alte Spielstände), ist normal.
    guete: [
      { id: "schwach", name: "schwach", chance: 0.3,  vorteil: 0.7, lohn: 0.75 },
      { id: "normal",  name: "normal",  chance: 0.45, vorteil: 1,   lohn: 1 },
      { id: "gut",     name: "gut",     chance: 0.25, vorteil: 1.2, lohn: 1.3 }
    ],
    starChance: 0.017,    // wie oft ein Bewerber ein Star ist: zwei Vorteile, kein Nachteil. Wird durch die Zahl der Etagen geteilt.
    starLohn: 2.4,
    typen: [
      { id: "antreiber", name: "Antreiber", lohn: 1.2,
        vorteil: { art: "tempo", wert: 1.25, text: "Alle arbeiten # schneller" },
        nachteil: { art: "sinken", wert: 1.25, text: "Laune sinkt 25 % schneller" },
        sprueche: ["Zack, zack, der Kunde wartet!", "Das geht noch schneller!", "Wer ist heute Nummer eins?"] },
      { id: "kumpel", name: "Kumpeltyp", lohn: 1,
        vorteil: { art: "sinken", wert: 0.3, text: "Laune sinkt # langsamer" },
        nachteil: { art: "pause", wert: 1.4, text: "Pausen dauern 40 % länger" },
        sprueche: ["Alles gut bei euch?", "Macht ruhig mal Pause.", "Wer hat Lust auf Pizza?"] },
      { id: "sparfuchs", name: "Sparfuchs", lohn: 0.9,
        vorteil: { art: "ausstattung", wert: 0.8, text: "Ausstattung hier # billiger" },
        nachteil: { art: "tempo", wert: 0.92, text: "Alle arbeiten 8 % langsamer" },
        sprueche: ["Da geht noch Rabatt!", "Licht aus, wenn ihr geht!", "Brauchen wir das wirklich?"] },
      { id: "verhandler", name: "Verhandler", lohn: 1.1,
        vorteil: { art: "auftrag", wert: 1.08, text: "Aufträge bringen # mehr Geld" },
        nachteil: { art: "tempo", wert: 0.9, text: "Alle arbeiten 10 % langsamer" },
        sprueche: ["Da ist noch mehr drin.", "Das ist mein letztes Angebot!", "Qualität hat ihren Preis."] },
      { id: "organisator", name: "Organisator", lohn: 0.8,
        vorteil: { art: "sitzen", wert: 1.4, text: "Alle bleiben # länger am Platz", dazu: { art: "erholung", wert: 1.2, text: "Pausen heben die Laune # mehr" } },   // dazu gleicht aus, dass seltenere Pausen die Laune drücken
        nachteil: { art: "pause", wert: 1.3, text: "Pausen dauern 30 % länger" },
        sprueche: ["Alles nach Plan.", "Eins nach dem anderen.", "Wer hat meine Liste gesehen?"] },
      { id: "foerderer", name: "Talentförderer", lohn: 0.9,
        vorteil: { art: "leistung", wert: 2, text: "Gehaltserhöhungen bringen # mehr Tempo" },
        nachteil: { art: "teamlohn", wert: 1.06, text: "Das Team verlangt 6 % mehr Lohn" },
        sprueche: ["Du kannst mehr, als du denkst!", "Heute lernen wir was Neues.", "Ich glaub an euch!"] }
    ],
    starSprueche: ["Wir schreiben hier Geschichte.", "So macht man das!", "Ihr seid spitze, Leute!"],
    spruchAlle: [14, 30],   // Sekunden zwischen zwei Sprüchen, von bis
    // Jeder Name kommt als Frau und als Herr vor.
    nachnamen: ["Berger", "Yılmaz", "Sommer", "Novak", "Okafor", "Lindner", "Vogt", "Demir", "Krause", "Rossi", "Mensah", "Falk", "Brandt", "Kaya", "Winter", "Petrov", "Diallo", "Keller", "Ahrens", "Öztürk", "Seidel", "Horvat", "Osei", "Lorenz", "Haas", "Aydın", "Roth", "Moreau", "Tanaka", "Engel", "Busch", "Şahin", "Frank", "Silva", "Nguyen", "Marten", "Kuhn", "Arslan", "Stein", "Costa", "Adeyemi", "Pohl", "Reuter", "Popescu", "Wolff",
      "Albrecht", "Baumann", "Çelik", "Dietrich", "Ferrari", "Günther", "Hansen", "Ivanov", "Jansen", "Kowalski", "Lang", "Mbeki", "Nowak", "Otto", "Peters"]
  },

  figuren: {
    tempo: 105,                 // Laufgeschwindigkeit (höher = schneller)
    abstandBeimReinkommen: 1.8, // Sekunden zwischen zwei Figuren an der Tür
    arbeitszeitMin: 25,         // so lange bleiben sie mindestens am Platz (Sekunden)
    arbeitszeitMax: 50,         // ... und höchstens, dann gehen sie kurz weg
    pauseMin: 2.5,              // Sekunden in der Küche, am Drucker oder am Pausentisch
    pauseMax: 4.5,
    gesteAbstandMin: 1.5,       // Sekunden zwischen zwei Gesten am Tisch
    gesteAbstandMax: 3.5,
    arbeitsGesteChance: 0.7,    // wie oft das die typische Arbeit ist (Telefon, Ordner) und nicht Strecken oder Trinken
    gespraechChance: 0.45,     // wie oft jemand statt einer Pause Kollegen besucht (0 bis 1)
    schluckeProFlasche: 3,      // danach ist die Flasche oder Tasse leer
    satzDauer: 2.8              // Sekunden pro Satz in einer Sprechblase
  },

  // Manche rauchen und gehen in einigen ihrer Pausen zum Raucherplatz. Das hebt die Laune so wie ein Kaffee, dauert aber länger. Dafür haben Raucher seltener Pausen, die nichts bringen.
  raucher: {
    anteil: 0.3,    // so viele der Eingestellten rauchen (0.3 = 30 %)
    gewicht: 4,     // wie oft es zum Rauchen geht: 1 = so oft wie zur Kaffeemaschine, 4 = viermal so oft
    dauer: 2,       // so viel länger als eine kurze Pause (pauseMin bis pauseMax)
    // Du schickst jemanden selbst zum Rauchen, höchstens einmal pro Person und Woche. Der Lohn dafür kommt nach der Zigarette, zusätzlich zur normalen Pause.
    schicken: { laune: 5 }   // so viel Laune extra, verfliegt danach ganz (in den Tagen vom Gespräch unten bei chef)
  },

  // Was die Mitarbeiter am Tisch zwischendurch tun, mit Dauer in Sekunden.
  gesten: { telefon: 6.5, akte: 5, klingeln: 1.8, strecken: 2, handy: 4, trinken: 2.8, denken: 2.6 },

  // Kleine Gespräche. Der erste Satz kommt vom Besuch, dann geht es abwechselnd weiter.
  gespraeche: [
    ["Hast du kurz Zeit?", "Klar, was gibt's?", "Nichts. Ich wollte nur mal weg vom Bildschirm."],
    ["Kommst du mit zum Mittag?", "Gib mir fünf Minuten."],
    ["Der Drucker spinnt wieder.", "Hast du ihn schon angeschrien?", "Zweimal."],
    ["Wie war dein Wochenende?", "Viel zu kurz."],
    ["Wer hat meinen Joghurt gegessen?", "Ich nicht. Ehrlich.", "Du hast da was am Kinn."],
    ["Der Kunde von gestern war echt nett.", "Kommt vor. Selten, aber kommt vor."],
    ["Meeting um drei?", "Hätte das keine Mail sein können?"],
    ["Schöne neue Pflanze.", "Die ist aus Plastik.", "Und ich gieße sie seit Wochen!"]
  ],

  // Themen zum Laden: "ohne" nur, solange es das Gerät nicht gibt, "mit" erst danach.
  gespraecheUpgrades: {
    kaffee: {
      ohne: [["Haben wir eigentlich eine Kaffeemaschine?", "Noch nicht. Frag mal den Chef."]],
      mit: [["Auch einen Kaffee?", "Immer.", "Das ist dein vierter heute."], ["Die Kaffeemaschine ist das Beste hier.", "Und ich?", "Platz zwei."]]
    },
    snack: {
      ohne: [["Ich hab so Hunger.", "In der Küche gibt es Wasser.", "Super."]],
      mit: [["Der Automat hat meinen Euro geschluckt.", "Hast du ihn geschüttelt?", "Er hat zurückgeschüttelt."]]
    },
    stuhl: { ohne: [["Mein Stuhl quietscht.", "Das bist du."]], mit: [["Der neue Stuhl ist ein Traum.", "Schlaf mir ja nicht ein."]] }
  },

  // Worüber geredet wird, wenn einer von beiden nicht zufrieden ist.
  gespraecheUnzufrieden: [
    ["Hast du auch so viel auf dem Tisch?", "Frag nicht."],
    ["Wann gab es eigentlich die letzte Lohnerhöhung?", "Lohn-was?"],
    ["Ich brauche Urlaub.", "Du warst doch erst am Wochenende weg.", "Eben. Viel zu kurz."],
    ["Alles gut bei dir?", "Frag mich nach Feierabend nochmal."],
    ["Der Chef könnte ruhig mal Danke sagen.", "Oder wenigstens Hallo."]
  ],

  ansicht: {
    startZoom: 1,          // 1 = das Büro füllt genau den Bildschirm
    startZoomHandy: 1.2,   // am Handy hochkant etwas näher dran
    maxZoom: 3,
    mausSchwenk: 18        // wie weit das Bild der Maus folgt (0 = aus)
  },

  // Offline-Geld: was das Team verdient, während das Spiel zu oder im Hintergrund ist. Bei Pause gibt es nichts.
  offline: {
    anteil: 0.1,          // 0.1 = ein Zehntel vom normalen Gewinn (Einnahmen minus Löhne, bei einfachem Tempo)
    hoechstens: 7200,     // für mehr als so viele Sekunden gibt es nichts, 7200 = 2 Stunden
    abSekunden: 60,       // kürzer weg zählt nicht
    fensterAb: 300,       // ab so vielen Sekunden kommt das Fenster, darunter nur eine kurze Meldung
    schnittAus: 200,      // der normale Gewinn ist ungefähr der Schnitt der letzten so vielen Sekunden Spielzeit
    mindestens: 60        // so lange muss man gespielt haben, damit der Schnitt voll zählt
  },

  einstellungen: {
    fpsGrenzen: [30, 60, 120, 144, 180, 220, 240, 0],   // 0 = unbegrenzt
    speichernAlle: 5      // Sekunden zwischen zwei automatischen Speicherungen
  },

  // Nur zum Testen: hinten an die Adresse ?test=pleite anhängen. Der Monat hat dann nur eine Woche.
  // leute = so viele arbeiten schon da, gebaeude = dort geht es los.
  // stufe = Laden und alle Plätze sind schon so weit ausgebaut, sonst ist alles normal.
  // voll = alles ist gekauft und auf der höchsten Stufe (eine Zahl = nur bis zu dieser Stufe, ohne FPS-Anzeige), alle sitzen schon und die FPS-Anzeige ist an (für den Leistungstest).
  tests: {
    umzug:  { start: 140000, wochenProMonat: 4, leute: 12 },
    halle:  { start: 300000, wochenProMonat: 4, leute: 15, gebaeude: "lagerhalle" },
    umzug2: { start: 450000, wochenProMonat: 4, leute: 24, gebaeude: "lagerhalle" },
    stadt:  { start: 2000000, wochenProMonat: 4, leute: 27, gebaeude: "stadtbuero" },
    umzug3: { start: 1500000, wochenProMonat: 4, leute: 36, gebaeude: "stadtbuero" },
    campus: { start: 8000000, wochenProMonat: 4, leute: 39, gebaeude: "campus" },
    umzug4: { start: 4500000, wochenProMonat: 4, leute: 48, gebaeude: "campus" },
    turm:   { start: 20000000, wochenProMonat: 4, leute: 52, gebaeude: "wolkenkratzer" },
    umzug5: { start: 14000000, wochenProMonat: 4, leute: 72, gebaeude: "wolkenkratzer" },
    mega:   { start: 60000000, wochenProMonat: 4, leute: 78, gebaeude: "megatower" },
    finale: { start: 75000000, wochenProMonat: 4, leute: 120, gebaeude: "megatower", voll: 4 },
    ring:   { start: 500000000, wochenProMonat: 4, leute: 240, gebaeude: "ring", voll: true },
    ringneu: { start: 100000000, wochenProMonat: 4, leute: 120, gebaeude: "ring", stufe: 4 },   // gerade eingezogen, zehn Etagen sind noch leer
    kritisch: { start: 60000000, wochenProMonat: 4, leute: 120, gebaeude: "megatower", voll: true },   // voller Mega-Tower, um die Rush Hour zu testen
    mittel: { start: 60000000, wochenProMonat: 4, leute: 120, gebaeude: "megatower", stufe: 2 },   // mittel ausgebauter Mega-Tower ohne Manager und Erhöhungen
    max:    { start: 100000000, wochenProMonat: 4, leute: 72, gebaeude: "wolkenkratzer", voll: true },
    // Die Abschlussfeier mit ausgedachten Zahlen. Mit "ab: 210" sieht man, was bei älteren Spielständen dabeisteht.
    feier:  { start: 60000000, wochenProMonat: 4, leute: 240, gebaeude: "ring", voll: true, tage: 1312, erledigt: 6840,
      statistik: { ab: null, sekunden: 21840, verdient: 184300000, loehne: 61250000, groesster: 39600, einzuege: { lagerhalle: 118, stadtbuero: 264, campus: 402, wolkenkratzer: 655, megatower: 930, ring: 1310 } } },
    offline: { start: 60000, wochenProMonat: 4, leute: 24, gebaeude: "lagerhalle", offline: { weg: 4500, proSekunde: 700 } },   // als wärst du 75 Minuten weg gewesen
    ziel:   { start: 130000, wochenProMonat: 1, umzugNurVoll: false },
    offen:  { start: 4800,  wochenProMonat: 1 },
    pleite: { start: 1000,  wochenProMonat: 1 },
    manager: { start: 100000, wochenProMonat: 1, managerAb: 1, starChance: 0.3 },
    raucher: { start: 60000, wochenProMonat: 4, leute: 24, gebaeude: "lagerhalle", raucher: 0.6 },   // mehr Raucher als sonst, damit man schnell etwas sieht
    paket:  { start: 20000, wochenProMonat: 4, leute: 12, paketTage: 1 },   // gleich ein Paket, danach einen Tag nach dem Öffnen das nächste
    reich:  { start: 1000000, wochenProMonat: 4 },
    stress: { start: 5000,  wochenProMonat: 4, wartet: 7 },
    rush:   { start: 60000, wochenProMonat: 4, leute: 12, stufe: 2 }
  }
};

(function () {
  var name = (/[?&]test=(\w+)/.exec(window.location ? window.location.search : "") || [])[1], t = BI.config.tests[name];
  if (!t || (window.name || "").indexOf("durchgang:" + name + ":") === 0) return;   // nach New Game+ geht es auch in der Testadresse normal im Büro los
  BI.config.durchgang.startgeld = BI.config.geld.start;   // fürs Fenster von New Game+
  BI.config.geld.start = t.start;
  BI.config.zeit.wochenProMonat = t.wochenProMonat;
  BI.config.testStart = t;   // Leute und Gebäude trägt main.js ein
  if (t.umzugNurVoll === false) BI.config.umzugNurVoll = false;
  if (t.managerAb) { BI.config.manager.abLeuten = t.managerAb; BI.config.manager.starChance = t.starChance; }
  if (t.raucher) BI.config.raucher.anteil = t.raucher;
  if (t.paketTage) BI.config.paket.alleTage = t.paketTage;
  if (t.wartet) BI.config.arbeit.wartetAmAnfang = t.wartet;
})();
