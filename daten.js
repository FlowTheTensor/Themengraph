/* =============================================================================
   Themengraph · INHALTE – hier Fächer, Äste und Lernsituationen eintragen
   -----------------------------------------------------------------------------
   FAECHER
     kuerzel, name : Beschriftung; jahr = Schuljahr
     plan          : dunkler Knoten oben in der Mitte – { kurz, title, url, icon }
     aeste         : Knoten 1. Ordnung – { id, name, seite: "links" | "rechts" }
                     mit  in: "id"  wird daraus eine Gruppe innerhalb eines Astes.
                     Ohne aeste hängen die Lernsituationen direkt am Fach.
   LERNSITUATIONEN (Reihenfolge hier = Reihenfolge im Graphen)
     fach     : Kürzel des Faches
     ast      : id des Astes; ohne Angabe erscheint sie unter „Weitere“
     direkt   : "links" | "rechts" statt ast – wird selbst ein Knoten 1. Ordnung
     kurz     : Name im Graphen; title: voller Name (Tooltip); url: Adresse
     icon     : Symbol, Liste in icons.js; bild: Bilddatei statt Symbol
     aufgabe  : z. B. ["Klassifikation"], ["Regression"], ["Clustering"]
     auch     : was das Verfahren außerdem kann, z. B. "Regression"
     verwandt : kurz-Namen verwandter Themen (es genügt, eine Seite einzutragen)
     bald     : true = noch nicht veröffentlicht, ohne Link
   ============================================================================= */
var FAECHER = [
  {
    kuerzel: "ITec", name: "Informationstechnik", jahr: 1,
    plan: { kurz: "Linienplan", title: "Linienplan ITec für Schüler", url: "https://flowthetensor.github.io/Linienplan-ITec/", icon: "linien" },
    aeste: [
      { id: "zahlen", name: "Zahlensysteme", seite: "links" },
      { id: "prog", name: "Programmierung", seite: "links" },
      { id: "system", name: "Betriebssysteme & Container", seite: "links" },
      { id: "netz", name: "Netzwerktechnik", seite: "rechts" },
      { id: "rechner", name: "Rechneraufbau", seite: "rechts" }
    ]
  },
  {
    kuerzel: "KoKI", name: "Konzepte der Künstlichen Intelligenz", jahr: 2,
    plan: { kurz: "Bauplan pib", title: "Bauplan pib für Schüler", url: "https://flowthetensor.github.io/Bauplan-KoKI/", icon: "roboter" },
    aeste: [
      { id: "unueberwacht", name: "Unüberwachtes Lernen", seite: "links" },
      { id: "bestaerkend", name: "Bestärkendes Lernen", seite: "links" },
      { id: "werkzeuge", name: "Werkzeuge", seite: "links" },
      { id: "ueberwacht", name: "Überwachtes Lernen", seite: "rechts" },
      { id: "klassisch", name: "Klassische Verfahren", in: "ueberwacht" },
      { id: "nn", name: "Neuronale Netze", in: "ueberwacht" },
      { id: "agenten", name: "Agenten", seite: "rechts" }
    ]
  },
  {
    kuerzel: "µC", name: "Mikrocontrollertechnik", jahr: 2,
    plan: { kurz: "Projektplan", title: "Projektplan: Entwicklungsbüro JPS Embedded", url: "https://flowthetensor.github.io/Projektplan-MCT/", icon: "gantt" }
  }
];

var LERNSITUATIONEN = [
  /* ----- ITec ----- */
  { fach: "ITec", ast: "zahlen", kurz: "Bit-Bahnhof", icon: "bits",
    title: "Bit-Bahnhof",
    url: "https://flowthetensor.github.io/LS-Bit-Bahnhof/" },
  { fach: "ITec", ast: "netz", kurz: "Netzwerktechnik-Dojo", icon: "netz",
    title: "Netzwerktechnik-Dojo",
    url: "https://flowthetensor.github.io/LS-Netzwerk-Dojo/" },
  { fach: "ITec", ast: "prog", kurz: "Algorithmen-Koch", icon: "koch",
    title: "Algorithmen-Koch",
    url: "https://flowthetensor.github.io/LS-Algorithmen-Koch/" },
  { fach: "ITec", ast: "rechner", kurz: "Platinenstadt", icon: "platine",
    title: "Platinenstadt",
    url: "https://flowthetensor.github.io/LS-Platinenstadt/" },
  { fach: "ITec", ast: "netz", kurz: "Paketreise", icon: "paket",
    title: "Paketreise",
    url: "https://flowthetensor.github.io/LS-Paketreise/" },
  { fach: "ITec", ast: "prog", kurz: "Tresorknacker", icon: "tresor",
    title: "Tresorknacker",
    url: "https://flowthetensor.github.io/LS-Tresorknacker/" },
  { fach: "ITec", ast: "system", kurz: "Linux Unhatched", icon: "terminal",
    title: "Linux Unhatched (Cisco Networking Academy)",
    url: "https://www.netacad.com/courses/linux-unhatched",
    aufgabe: ["Online-Kurs"] },
  { fach: "ITec", ast: "system", kurz: "Docker Essentials", icon: "container",
    title: "Docker Essentials (Cognitive Class)",
    url: "https://cognitiveclass.ai/courses/docker-essentials",
    aufgabe: ["Online-Kurs"] },

  /* ----- KoKI ----- */
  { fach: "KoKI", ast: "klassisch", kurz: "Lineare Regression", icon: "gerade",
    title: "KI-Prognose: Lineare Regression",
    url: "https://flowthetensor.github.io/LS-Lineare-Regression/",
    aufgabe: ["Regression"] },
  { fach: "KoKI", ast: "klassisch", kurz: "Logistische Regression", icon: "sigmoid",
    title: "KI-Klassifikation: Logistische Regression",
    url: "https://flowthetensor.github.io/LS-Logistische-Regression/",
    aufgabe: ["Klassifikation"] },
  { fach: "KoKI", ast: "klassisch", kurz: "k-nächste Nachbarn", icon: "knn",
    title: "KI-Klassifikation: k-nächste Nachbarn",
    url: "https://flowthetensor.github.io/LS-kNN/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "klassisch", kurz: "Naiver Bayes", icon: "bayes",
    title: "KI-Klassifikation: Naiver Bayes",
    url: "https://flowthetensor.github.io/LS-Naiver-Bayes/",
    aufgabe: ["Klassifikation"] },
  { fach: "KoKI", ast: "klassisch", kurz: "Entscheidungsbaum", icon: "baum",
    title: "KI-Klassifikation: Entscheidungsbaum",
    url: "https://flowthetensor.github.io/LS-Entscheidungsbaum/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "klassisch", kurz: "Support Vector Machine", icon: "strasse",
    title: "KI-Klassifikation: Support Vector Machine",
    url: "https://flowthetensor.github.io/LS-Support-Vector-Machine/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "nn", kurz: "Ein Neuron", icon: "neuron",
    title: "KI-Klassifikation: Ein Neuron",
    url: "https://flowthetensor.github.io/LS-NNLineareseparation/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "nn", kurz: "Verborgene Schicht", icon: "xor",
    title: "KI-Klassifikation: Verborgene Schicht",
    url: "https://flowthetensor.github.io/LS-NNnichlinearsepXOR/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "nn", kurz: "Neuronales Netz", icon: "nn",
    title: "KI-Qualitätsprüfung: Neuronales Netz",
    url: "https://flowthetensor.github.io/LS-Neuronales-Netz/",
    aufgabe: ["Klassifikation"], auch: "Regression" },
  { fach: "KoKI", ast: "werkzeuge", kurz: "Optimierungsverfahren", icon: "abstieg",
    title: "Optimierungsverfahren beim Machine Learning",
    url: "https://flowthetensor.github.io/LS-Optimierungsverfahren/",
    verwandt: ["Verborgene Schicht", "Neuronales Netz"] },
  { fach: "KoKI", ast: "unueberwacht", kurz: "k-Means", icon: "cluster",
    title: "KI-Prozessanalyse: k-Means",
    url: "https://flowthetensor.github.io/LS-Unueberwachtes-Lernen/",
    aufgabe: ["Clustering"] },
  { fach: "KoKI", ast: "unueberwacht", kurz: "Hauptkomponenten", icon: "ellipse",
    title: "KI-Datenanalyse: Hauptkomponenten",
    url: "https://flowthetensor.github.io/LS-Hauptkomponentenanalyse/",
    aufgabe: ["Dimensionsreduktion"] },
  { fach: "KoKI", ast: "werkzeuge", kurz: "Datenvorverarbeitung", icon: "welle",
    title: "KI-Datenanalyse: Datenvorverarbeitung",
    url: "https://flowthetensor.github.io/LS-Datenvorverarbeitung/",
    verwandt: ["Anomalieerkennung", "Objekterkennung"] },
  { fach: "KoKI", ast: "unueberwacht", kurz: "Anomalieerkennung", icon: "anomalie",
    title: "KI-Prozessanalyse: Anomalieerkennung",
    url: "https://flowthetensor.github.io/LS-Anomalieerkennung/",
    aufgabe: ["Ausreißer finden"], verwandt: ["k-Means", "Hauptkomponenten", "k-nächste Nachbarn", "Support Vector Machine"] },
  { fach: "KoKI", ast: "nn", kurz: "Objekterkennung", icon: "rahmen",
    title: "KI-Bildanalyse: Objekterkennung",
    url: "https://flowthetensor.github.io/LS-Objekterkennung/",
    aufgabe: ["Klassifikation", "Regression"] },
  { fach: "KoKI", ast: "bestaerkend", kurz: "Reinforcement Learning", icon: "rl",
    title: "KI lernt: Reinforcement Learning",
    url: "https://flowthetensor.github.io/LS-Reinforcement-Learning/",
    aufgabe: ["Strategie lernen"] },
  { fach: "KoKI", ast: "agenten", kurz: "MCP – USB für KI", icon: "stecker",
    title: "MCP – USB für KI",
    url: "https://flowthetensor.github.io/LS-MCP-USB-fuer-KI/",
    aufgabe: ["Anwendung"] },
  { fach: "KoKI", ast: "agenten", kurz: "KI-Agenten", icon: "harness",
    title: "KI-Agenten – Geschirr für den Kern",
    url: "https://flowthetensor.github.io/LS-KI-Agenten/",
    aufgabe: ["Anwendung"] },
  { fach: "KoKI", direkt: "rechts", kurz: "Datenkrake", icon: "agenten",
    title: "Datenkrake",
    url: "https://flowthetensor.github.io/Datenkrake/",
    bild: "assets/krake.webp", verwandt: ["Anomalieerkennung", "Objekterkennung", "MCP – USB für KI", "KI-Agenten"] },

  /* ----- µC ----- */
  { fach: "µC", direkt: "rechts", kurz: "Digitaler Zwilling", icon: "board",
    title: "Arduino – Digitaler Zwilling",
    url: "https://flowthetensor.github.io/ArduinoDigZwilling/#uno" },
  { fach: "µC", direkt: "links", kurz: "JPS App Lab", icon: "editor",
    title: "JPS App Lab",
    verwandt: ["Digitaler Zwilling"],
    bald: true   // noch nicht veröffentlicht; zum Freischalten durch  url: "https://…"  ersetzen
  }
];
