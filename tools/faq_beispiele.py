# -*- coding: utf-8 -*-
"""Write the examples of the hero (CASES in js/hero.js) into the FAQ of index.html.

Usage:  python3 tools/faq_beispiele.py     (run from the repo root, then tools/i18n.py)

The hero builds its examples with JavaScript. Crawlers of AI assistants (GPTBot,
ClaudeBot, PerplexityBot) mostly do not run JavaScript, so without this list they would
not see a single example. The list stands as a normal FAQ entry, «Welche Aufgaben erledigt
Kontexus zum Beispiel?», visible to everyone who opens it, and as the same text in the
FAQPage JSON-LD. Both are rewritten between the markers in index.html; edit CASES, not the
list.
"""
import html as H, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'js', 'hero.js')
HTML = os.path.join(ROOT, 'index.html')

QUESTION = 'Welche Aufgaben erledigt Kontexus zum Beispiel?'
INTRO = 'Einige Aufträge, wie sie Teams Kontexus geben, und die Anwendungen, mit denen es sie erledigt:'
OUTRO = 'Bevor Kontexus in eine Anwendung schreibt oder etwas versendet, fragt es nach, wenn Sie das so eingestellt haben.'


# What Kontexus does in each case, naming the applications (DE; translations in tools/i18n/)
DOES = {
    'treuhand-kreditoren': "Kontexus sucht die Rechnungen im Outlook-Posteingang, schaut in bexio nach, welche schon erfasst sind, und bereitet die übrigen als Lieferantenrechnungen in bexio vor.",
    'vertrieb-teams': "Kontexus liest die Frage in Microsoft Teams, holt den Stand der Opportunity aus Salesforce und bereitet die Antwort im Teams-Kanal vor.",
    'finanzen-vr': "Kontexus berechnet die Saldenliste aus bexio, erstellt die Diagramme und baut daraus eine PowerPoint-Präsentation.",
    'termin-projektteam': "Kontexus schlägt das Projektteam im Microsoft-Verzeichnis nach, sucht freie Zeiten im Outlook-Kalender und bereitet die Einladung in Outlook vor.",
    'npo-stiftungen': "Kontexus sucht passende Stiftungen in Fundraiso, vergleicht ihre Vergabungen und legt die Treffer als Einträge in Notion an.",
    'npo-newsletter': "Kontexus liest die neuen Mitglieder aus Webling, gleicht sie mit der Liste in Mailchimp ab und trägt die neuen Kontakte in Mailchimp ein.",
    'projekt-meistertask': "Kontexus liest das Protokoll in OneDrive und legt die Aufgabe für Lukas im passenden MeisterTask-Projekt an.",
    'handelsregister-neukunde': "Kontexus liest den Eintrag im Handelsregister, prüft die MWST-Nummer im UID-Register und bereitet die Mail mit dem Vertrag in Outlook vor.",
    'kanzlei-zitate': "Kontexus liest das Memo aus SharePoint, prüft jedes Zitat in Fedlex und trägt die Korrekturen im Word-Dokument ein.",
    'vertrieb-leads': "Kontexus liest die neuen Firmen in HubSpot, sucht Branche und Website im Web und ergänzt die Einträge in HubSpot.",
    'architektur-grundriss': "Kontexus liest das Raumprogramm aus Excel, erstellt Grundriss und Gebäudemodell als CAD-Dateien und prüft den Plan.",
    'kommunikation-audio': "Kontexus vertont die Medienmitteilung mit ElevenLabs und plant den LinkedIn-Beitrag über eine Aktion in Zapier.",
    'anlass-gaeste': "Kontexus liest die Anmeldungen in Outlook, gleicht sie mit der Gästeliste in Airtable ab und trägt die neuen Gäste dort ein.",
    'formular-lieferant': "Kontexus liest den eigenen Eintrag im Handelsregister und füllt das PDF-Formular mit diesen Angaben aus.",
}

def cases():
    src = open(JS, encoding='utf-8').read()
    names = dict(re.findall(r"^\s{4}([a-z_]+):\['([^']+)'", src[src.index('var TIPS'):], re.M))
    out = []
    for m in re.finditer(r"\{ id:'([^']+)'.*?prompt:'((?:[^'\\]|\\.)*)',\s*connectors:\[([^\]]*)\]", src, re.S):
        prompt = m.group(2).replace("\\'", "'")
        apps = [names.get(c, c) for c in re.findall(r"'([a-z_]+)'", m.group(3))]
        out.append((m.group(1), prompt, apps))
    return out


def main():
    items = cases()
    assert len(items) >= 10, 'CASES not found in js/hero.js'
    page = open(HTML, encoding='utf-8').read()
    missing = [i for i, p, a in items if i not in DOES]
    assert not missing, 'no sentence in DOES for: %s' % ', '.join(missing)
    lis = ''.join('<li>«%s» <span class="faq__apps">%s</span></li>' % (H.escape(p, False), H.escape(DOES[i], False)) for i, p, a in items)
    block = ('<!-- faq-beispiele: start (tools/faq_beispiele.py) -->'
             '<details><summary><h3>%s</h3><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></summary>'
             '<p>%s</p><ul class="faq__list">%s</ul><p>%s</p></details>'
             '<!-- faq-beispiele: end -->') % (QUESTION, INTRO, lis, OUTRO)
    page, n = re.subn(r'<!-- faq-beispiele: start.*?<!-- faq-beispiele: end -->', lambda m: block, page, flags=re.S)
    assert n == 1, 'markers for the visible list missing in index.html'
    text = INTRO + ' ' + ' '.join('«%s» %s' % (p, DOES[i]) for i, p, a in items) + ' ' + OUTRO
    entry = ('{ "@type": "Question", "name": %s, "acceptedAnswer": { "@type": "Answer", "text": %s } }'
             % (json.dumps(QUESTION, ensure_ascii=False), json.dumps(text, ensure_ascii=False)))
    # JSON allows no comments: the entry is found by its question
    page, n = re.subn(r'\{ "@type": "Question", "name": %s.*?\} \}' % re.escape(json.dumps(QUESTION, ensure_ascii=False)),
                      lambda m: entry, page, count=1, flags=re.S)
    assert n == 1, 'FAQ entry for the examples missing in the JSON-LD'
    open(HTML, 'w', encoding='utf-8').write(page)
    print('index.html: %d examples written' % len(items))


if __name__ == '__main__':
    main()
