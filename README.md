# Themengraph · alle Lernsituationen auf einen Blick

Welche Themen gehören zusammen? Der Themengraph zeigt die Lernsituationen der Fächer als Netz zum Aufklappen und Verschieben, ähnlich wie ein Talentbaum in einem Spiel. Ein Klick auf eine Lernsituation startet sie.

Erstellt für den Unterricht an der Jakob-Preh-Schule ([bsnes.de](https://www.bsnes.de)), Fachschule Elektrotechnik.

**Live-Version:** [Hier direkt anschauen](https://flowthetensor.github.io/Themengraph/)

| Fach | Schuljahr | Direkter Link |
|---|---|---|
| ITec · Informationstechnik | 1 | <https://flowthetensor.github.io/Themengraph/#itec> |
| KoKI · Konzepte der Künstlichen Intelligenz | 2 | <https://flowthetensor.github.io/Themengraph/#koki> |
| µC · Mikrocontrollertechnik | 2 | <https://flowthetensor.github.io/Themengraph/#uc> |

---

## Bedienung

| Aktion | Wirkung |
|---|---|
| Klick auf einen Knoten | klappt seine Lernsituationen auf oder zu |
| Klick auf eine Lernsituation | startet sie in einem neuen Tab |
| Ziehen (am Handy vorher kurz gedrückt halten) | verschiebt einen Knoten, die anderen weichen aus |
| Schild „+ 3 verwandt“ | klappt verwandte Themen auf und hebt die Verbindungen hervor |
| **Neu anordnen** | alles zurück an den Ausgangsplatz |
| Mond / Sonne | dunkles oder helles Farbschema, gilt für alle Lernsituationen |

Bei KoKI steht an vielen Lernsituationen, welche Aufgabe das Verfahren löst: **Klassifikation** sagt eine Klasse vorher, **Regression** eine Zahl. „auch Regression“ heißt: Das Verfahren kann beides, die Lernsituation zeigt die Klassifikation. Auf schmalen Bildschirmen wird der Graph zur eingerückten Liste, die gepunkteten Linien entfallen dort.

## Eine Lernsituation ergänzen

Alle Inhalte stehen in `daten.js`. Ein neuer Eintrag in `LERNSITUATIONEN` genügt:

```js
{ fach: "KoKI", ast: "klassisch", kurz: "Random Forest", icon: "baum",
  title: "KI-Klassifikation: Random Forest",
  url: "https://flowthetensor.github.io/LS-Random-Forest/",
  aufgabe: ["Klassifikation"], auch: "Regression", verwandt: ["Entscheidungsbaum"] },
```

Die Felder sind oben in `daten.js` erklärt, die Symbole stehen in `icons.js`. Mit `bald: true` statt `url` erscheint ein Eintrag als „In Vorbereitung“ ohne Link.

Das Dashboard Lernsituationen hat eine eigene Graph-Ansicht mit eigenen Daten. Neue Lernsituationen an beiden Stellen eintragen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html`, `style.css` | Seite und Gestaltung im Corporate Design der Schule |
| `daten.js` | **alle Inhalte:** Fächer, Äste, Lernsituationen |
| `icons.js` | Symbole |
| `graph.js` | Aufbau, Bewegung und Ziehen |
| `hintergrund.js` | bewegtes Netz im Hintergrund |
| `assets/` | Schullogo, Bild der Datenkrake, Schriften |

## Lokal starten

`index.html` im Browser öffnen. Es braucht keinen Server und keine Installation. Die Seite lädt nichts von anderen Servern. Gespeichert wird nur die Wahl hell oder dunkel, im eigenen Browser.

## Lizenz

[![CC BY 4.0](https://img.shields.io/badge/Lizenz-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/deed.de)

**Themengraph** von **Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt**, steht unter der Lizenz [Creative Commons Namensnennung 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.de). Der vollständige Lizenztext steht in der Datei [`LICENSE`](LICENSE).

Du darfst das Material (Quellcode, Texte und Grafiken) kopieren, weitergeben und verändern, auch kommerziell. Dafür musst du

- den Urheber nennen: *Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt*,
- auf die Lizenz verlinken: <https://creativecommons.org/licenses/by/4.0/deed.de>,
- angeben, ob du etwas verändert hast.

Vorschlag für die Namensnennung: *„Themengraph“ von Christoph Rothaug, Jakob-Preh-Schule Bad Neustadt, CC BY 4.0, https://github.com/FlowTheTensor/Themengraph*

**Ausgenommen** von dieser Lizenz sind:

| Bestandteil | Rechte |
|---|---|
| `assets/logo-jps.png`, `assets/logo-jps-hell.png` | Logo der Jakob-Preh-Schule – alle Rechte bei der Schule |
| `assets/fonts/` (Quicksand, Inter, JetBrains Mono) | SIL Open Font License 1.1, Lizenztexte liegen im Ordner |

Die verlinkten Lernsituationen haben eigene Lizenzangaben.
