# LLMify Website

Statische Website für llmify.ch, gehostet auf GitHub Pages. Verkauft wird das
Produkt **Kontexus** (kontexus.ch): der KI-Arbeitsplatz aus der Schweiz.

Die Botschaft ist nicht «selbst gehostet». Kontexus läuft primär als SaaS bei
einem Schweizer Provider, ist an Schweizer Anwendungen angebunden und arbeitet
produktiv auf den Dateien des Kunden. Eine private Instanz oder On-Premise gibt
es auf Wunsch (Enterprise), das ist die Ausnahme und nicht die Überschrift.

## Stack

HTML, handgeschriebenes CSS, Vanilla JavaScript. **Kein Build-Schritt, keine
Frameworks, keine Abhängigkeiten.** Es gibt kein `npm install` und kein
`package.json` — wer eine Datei ändert, hat die Website geändert.

```
index.html         Einseitige Landingpage, Deutsch. Quelle der Wahrheit.
en/ fr/ it/        Aus index.html erzeugt, NIE von Hand bearbeiten.
css/page.css       Grundlage: Schriften, Nav, Abschnitte, Preise, Fragen, Fuss, Rechtstexte.
css/hero.css       Der Hero: Kachelwand (breite Fenster) und gestapelte Fassung.
css/hero-m4.css    Die gestapelte Fassung (Handy, Tablet, kleine Laptops), nach hero.css.
css/hollow.css     Blasse Kacheln der Wand: weisse Kachel mit grauem Zeichen.
css/v6.css         «Mehr als ein Chat»: das drehende Kontexus-X und die vier Blöcke.
js/hero.js         Der Hero: Fälle (CASES), Kachelwand, gestapelte Fassung, Tippen.
js/v6.js           Das X und die Blöcke, Nav-Hervorhebung, Sprachmenü.
js/page.js         Seiten-Chrome: Kippen der Kacheln, Nav, Jahr, Rechtstext-Dialoge.
js/stackbg.js      Das dezente Kachelraster hinter dem gestapelten Hero.
assets/icons-hd/   Die App-Logos in hoher Auflösung (SVG, sonst PNG).
assets/fonts/      Inter und Space Grotesk, selbst gehostet; Manrope für die App-Nachbauten.
css/styles.css     Das frühere Design-System, nur noch für 404.html.
tools/i18n.py      Erzeugt en/ fr/ it/ aus index.html.
tools/i18n/        strings_fr|it|en.json: Übersetzungen für Hero, Blöcke und hero.js.
tools/og/          Vorlage des Vorschaubilds (og:image) und wie man es neu erzeugt.
tools/faq_beispiele.py  Schreibt die Fälle aus js/hero.js als Liste in die FAQ (sichtbar und im JSON-LD).
tools/check_i18n.py  Meldet deutschen Text auf den übersetzten Seiten.
npo/index.html     Seite für NPOs, Deutsch, in sich geschlossen (CSS und Skript in der Seite).
tools/i18n_npo.py  Erzeugt fr/npo/, it/npo/ und en/npo/ aus npo/index.html.
```

## Lokal ansehen

```bash
python3 -m http.server 8000    # → http://localhost:8000
```

Was lokal liegt, wird auch ausgeliefert: die leere Datei `.nojekyll` im Wurzel-
verzeichnis schaltet die Jekyll-Verarbeitung von GitHub Pages ab. Die Seite
benutzt keine einzige Jekyll-Funktion, und ohne die Datei verwirft Jekyll
stillschweigend alles, was mit `_` oder `.` beginnt. Nicht löschen.

## Deployment

`.github/workflows/pages.yml` lädt das Wurzelverzeichnis bei jedem Push auf
`main` als Artefakt hoch und veröffentlicht es. Kein Build, die Seite liegt
fertig im Repo.

Hochladen und Veröffentlichen sind zwei Jobs. Im selben Job fand das
Deployment das eben hochgeladene Artefakt gelegentlich nicht, weil es die
Liste der Artefakte eine halbe Sekunde nach dem Hochladen abfragte.

Schlägt ein Lauf trotzdem fehl, bleibt die Seite ohne Meldung auf dem alten
Stand. Wiederholen: in der Actions-Ansicht «Re-run jobs», oder
`gh run rerun <id>`. Ein Deployment ohne neuen Commit: «Run workflow» oder
`gh workflow run pages.yml`.

Das Zeitlimit des Deployments ist zehn Minuten. Das ist das Maximum der
Action `deploy-pages`; einen höheren Wert kürzt sie darauf.

Die Pages-Quelle muss dafür in den Einstellungen auf **GitHub Actions** stehen,
nicht auf «Deploy from a branch».

## Sprachen

Deutsch ist die Quelle. Die drei anderen Fassungen werden erzeugt:

```bash
python3 tools/i18n.py        # schreibt en/index.html, fr/index.html, it/index.html
python3 tools/check_i18n.py  # zeigt, was noch deutsch geblieben ist
```

**Nach jeder Änderung an `index.html` muss `python3 tools/i18n.py` laufen**,
sonst driften die Sprachfassungen auseinander. Übersetzt wird mit zwei Tabellen,
zusammen angewandt, der längste deutsche Text zuerst: `T` in `tools/i18n.py`
(Tupel aus de, fr, it, en; Preise, Fragen, Fuss, Rechtstexte, JSON-LD) und
`tools/i18n/strings_<lang>.json` (Deutsch → Übersetzung; Hero, die Blöcke
darunter und alle Texte in `js/hero.js`). Neuer sichtbarer Text braucht einen
Eintrag in einer der beiden. Das Skript meldet am Ende deutsche Wörter, die
stehen bleiben. Die Einträge unter `tools/i18n/` sind Entwürfe, noch nicht von
Muttersprachlern gegengelesen.

CSS und JS werden mit `?v=JJJJMMTTx` hinter dem Namen geladen. Wer eine dieser
Dateien ändert, erhöht die Nummer in `index.html` überall, sonst mischen Handys
alte und neue Dateien aus dem Zwischenspeicher.

Die NPO-Seite hat ihr eigenes Skript: `python3 tools/i18n_npo.py` nach jeder
Änderung an `npo/index.html`. Es ersetzt ganze, wörtliche Textstücke aus seiner
Tabelle `T` und bricht ab, wenn ein deutscher Schlüssel nicht mehr in der
Quelle steht oder deutscher Text stehen bleibt. Bilder und das PDF (nur
Deutsch) bleiben unter `/npo/`. Der Footer-Link «Für NPOs» der Startseite
führt in jeder Sprache auf die passende Fassung; das setzt `tools/i18n.py`.

Zwei Dinge, die das Skript stillschweigend richtig macht und die man beim
Bearbeiten nicht kaputtmachen darf:

- Die Muster sind case-sensitiv. Deshalb übersetzt der Eintrag `"Impressum"`
  den sichtbaren Text, fasst aber `id="impressum"` und `href="#impressum"`
  nicht an. Wer eine ID gross schreibt, zerstört die Sprachfassungen.
- `canonical` und `og:url` werden pro Sprache auf die eigene Adresse gesetzt.
  Ohne das würden die drei Übersetzungen als Duplikate der deutschen Seite
  gelten und aus dem Index fallen.
- Die Tabelle läuft auch über den JSON-LD-Block im Kopf. Jeder deutsche Satz
  dort braucht einen Eintrag als **ganzer Satz**, sonst greifen nur die kurzen
  Einträge und es entsteht ein Mischsatz. Bis August 2026 stand in der
  französischen Fassung «in der Cloud suisse», weil dieser Eintrag fehlte.

Die Fälle des Heros stehen als `CASES` in `js/hero.js`, auf Deutsch. Weil der Hero sie per JavaScript baut und die Crawler der KI-Assistenten meist kein JavaScript ausführen, stehen sie zusätzlich als FAQ-Eintrag «Welche Aufgaben erledigt Kontexus zum Beispiel?» im HTML. Nach einer Änderung an `CASES`: `python3 tools/faq_beispiele.py`, dann `python3 tools/i18n.py`. Die
übersetzte Seite bekommt ihre Tabelle aus `tools/i18n/` als `window.HERO_I18N`
mit, und `hero.js` übersetzt damit (`?i18ndump` in der Adresse listet alle
Texte des Skripts). Ein Text, der dort fehlt, bleibt still deutsch, und
`check_i18n.py` sieht ihn nicht: wer einem Fall Text hinzufügt, prüft die
übersetzte Seite im Browser. `window.HERO_BASE` sagt dem Skript, wo
`icons-hd/` liegt (`assets/`, auf den Sprachseiten `../assets/`). Wörter der
App-Oberfläche (Freigabekarte, «Zulassen», Schritt-Zeilen) kommen aus den
Übersetzungen der App. Datei- und Ordnernamen bleiben in allen Sprachen deutsch.

## Weiterleitungen

Zwanzig Dateien sind keine Seiten, sondern Weiterleitungen: `agents.html`,
`private-ai.html`, `security.html`, `contact.html`, `demo/index.html`, die
elf Dateien unter `insights/` und die vier unter `preview/` (dort lag bis
Dezember 2026 die Vorschau der heutigen Startseite; der Link ging an Kollegen,
jede führt auf die Startseite in ihrer Sprache). Sie bestehen aus `<link rel="canonical">` auf
das Ziel und einem Meta-Refresh. Wer eine davon für eine echte Seite hält und
sie ausbaut, hat die Weiterleitung zerstört.

GitHub Pages kann keine 301 senden, deshalb diese Kombination. Bewusst ohne
`noindex`: das würde die Zusammenführung auf die neue Adresse verhindern,
und genau die ist der Zweck. Die `404.html` bleibt davon unberührt, dort
fehlt der Inhalt wirklich, und sie hat aus gutem Grund keinen Refresh.

Die Dateien gehören **nicht** in `sitemap.xml`.

Die fünf ausserhalb von `insights/` zeigen auf den thematisch nächsten
Abschnitt der Startseite. Die elf unter `insights/` führen auf die
Startseite: zu diesen Adressen gibt es keinen Inhalt, verlinkt sind sie von
aussen. Alle zwanzig können weg, sobald die Search Console für die alten
Adressen keinen Verkehr mehr zeigt. `team.html` und `workshop.html` laufen absichtlich in die
404: für eine Teamseite und den Workshop gibt es keine Entsprechung, und eine
Weiterleitung auf die Startseite wertet Google ohnehin als soft 404.

## Strukturierte Daten

Der `@graph` im Kopf von `index.html` hat vier Knoten: `WebSite`, `WebPage`
(`#webpage`, trägt das quadratische Vorschaubild für Google, siehe
`tools/og/README.md`), `Organization` (`#organization`) und die
`SoftwareApplication` Kontexus (`#kontexus`). Die Unterseiten hängen sich per `@id` daran, statt eine eigene
Firma zu behaupten.

Daneben steht ein zweiter Block, `FAQPage`, mit den acht Fragen aus `#faq`,
wörtlich wie auf der Seite. Wer eine Frage oder Antwort im Abschnitt ändert,
ändert sie auch dort. Die Sprachfassungen geben ihm ihre eigene `@id`
(`…/fr/index.html#faq`).

Das `url` der `SoftwareApplication` zeigt auf `https://llmify.ch/#produkt`
und nicht auf kontexus.ch. Unter kontexus.ch liegt die Anwendung, deren
Startseite die Anmeldemaske ist: Google hat dort ein Anmeldeformular als
Suchergebnis für das Produkt ausgeliefert. `installUrl` und `sameAs` zeigen
weiterhin dorthin, denn als Einstieg in die Anwendung stimmt die Adresse.
Sobald kontexus.ch eine eigene, servergerenderte Produktseite hat, gehört
das `url` zurück. `llms.txt` sagt dasselbe in Worten und muss mit.

Kommentare gehören **ausserhalb** des `<script>`-Blocks. JSON-LD ist
striktes JSON, ein `//` darin macht die gesamten strukturierten Daten
ungültig.

Die Firmenangaben sind belegt und sollen es bleiben:

- Handelsregistereintrag **19.03.2025**, Statuten vom 12.03.2025, publiziert im
  SHAB am 24.03.2025 (HR01-1006289592).
- UID **CHE-479.856.227**, aktiv im UID-Register. Sie steht als `identifier`
  und nicht mehr als `vatID`: das UID-Register weist keine MWST-Nummer aus, die
  UID ist keine Mehrwertsteuernummer.
- ETH: seit 20.05.2026 *A Start-up Company of ETH Zurich*. Die Erwähnung steht
  nur am `Organization`-Knoten, nie am Produkt. Die Nutzungsregeln verbieten
  den Namen ETH in Verbindung mit Produkten, Services und Werbung; die
  wahrheitsgemässe Aussage über die Firma ist erlaubt. Details in
  `company-context/branded-assets/eth-startup-logo/README.md`.

## Rechtstexte

Impressum und Datenschutzerklärung stehen als `<dialog class="legal">` am Ende
von `index.html` und werden mitübersetzt. Der Browser liefert Fokusfalle,
Escape und Backdrop; `js/page.js` öffnet sie nur. Ohne JavaScript zeigt die
Regel `.legal:target:not([open])` sie als normalen Block.

Die Datenschutzerklärung behauptet, dass die Seite keine Cookies setzt, keine
Analyse einbindet und alle Schriften selbst ausliefert. **Alle drei Aussagen
sind derzeit wahr und müssen es bleiben.** Wer Analytics, eingebettete Videos
oder eine Web-Schriftart von einem fremden Host einbaut, muss den Text
gleichzeitig anpassen.

## Preise

Die Preise stehen an vier Stellen: in `index.html` im Abschnitt `#preise`, in
der Frage «Was kostet Kontexus?» (sichtbar und im FAQ-JSON-LD) und in den
`offers` des `@graph` im Kopf, dazu in `llms.txt`. Alle zusammen ändern, sonst
widerspricht die Seite sich selbst.
