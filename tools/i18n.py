# -*- coding: utf-8 -*-
"""Generate the FR / IT / EN versions of the home page from the German source.

Usage:  python3 tools/i18n.py     (run from the repo root)

Writes fr/index.html, it/index.html, en/index.html from index.html:
- translates the visible text with two tables, applied together, longest German
  text first (a whole sentence always wins over a short entry inside it):
    T below (prices, FAQ, footer, legal texts; tuples de, fr, it, en) and
    tools/i18n/strings_<lang>.json (German -> translation; the hero, the section
    below it and every text of the hero script),
- rewrites asset paths (css/ js/ assets/ -> ../) and the hero script's image
  folder (window.HERO_BASE),
- rebuilds the language menu in the bar and the language row in the footer,
- sets <html lang>, canonical, og:url, og:locale and inLanguage per language,
- hands the hero script its texts as window.HERO_I18N,
- lists German words left on each translated page.

The German page stays the single source of truth: edit German, re-run.
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = {
    'fr': {'html_lang': 'fr-CH', 'placeholder': 'Message...',   'og_locale': 'fr_CH'},
    'it': {'html_lang': 'it-CH', 'placeholder': 'Messaggio...', 'og_locale': 'it_CH'},
    'en': {'html_lang': 'en',    'placeholder': 'Message...',   'og_locale': 'en'},
}
SITE = 'https://llmify.ch/'

# (de, fr, it, en) — de keys may span lines (whitespace is matched flexibly)
T = [
    ("Schweiz", "Suisse", "Svizzera", "Switzerland"),
    ("Kalender", "Agenda", "Calendario", "Calendar"),
    ("auf Anfrage", "sur demande", "su richiesta", "on request"),
    ("Konto", "Compte", "Conto", "Account"),
    ("Spesen", "Frais", "Spese", "Expenses"),
    ("Ihre Daten bleiben", "Vos données restent", "I vostri dati restano", "Your data stays"),
    ("Ihren Anwendungen.", "vos applications.", "le vostre applicazioni.", "your applications."),
    ("Freigabe", "Validation", "Approvazione", "Approval"),
    # Preise
    ("Pro Nutzer und Monat. Credits decken Tokens, Speicher und Anschlüsse ab: ein Guthaben, kein Kleingedrucktes.",
     "Par utilisateur et par mois. Les crédits couvrent les tokens, le stockage et les connexions : un seul avoir, sans petits caractères.",
     "Per utente e al mese. I crediti coprono token, memoria e collegamenti: un unico credito, senza clausole nascoste.",
     "Per user per month. Credits cover tokens, storage and connectors: one balance, no small print."),
    ("Kontexus nach Ihren Vorgaben: dedizierte Cloud-Instanz oder komplett On-Premise auf Ihren eigenen Servern. Volle Kontrolle, unbegrenzte Nutzer, Einführung durch unser Team. Eigene Modelle auf Anfrage.",
     "Kontexus selon vos exigences : instance cloud dédiée ou entièrement on-premise sur vos propres serveurs. Contrôle total, utilisateurs illimités, mise en place par notre équipe. Modèles propres sur demande.",
     "Kontexus secondo le vostre esigenze: istanza cloud dedicata oppure interamente on-premise sui vostri server. Controllo totale, utenti illimitati, introduzione a cura del nostro team. Modelli propri su richiesta.",
     "Kontexus on your terms: a dedicated cloud instance or entirely on-premise on your own servers. Full control, unlimited users, onboarding by our team. Your own models on request."),
    # ---- strukturierte Daten (JSON-LD im Kopf) ----
    # Die Übersetzung läuft über dieselbe Tabelle wie der sichtbare Text, also
    # auch über den <script type="application/ld+json">-Block. Jeder deutsche
    # Satz, der dort steht, braucht hier einen Eintrag als GANZER Satz. Fehlt
    # er, greifen nur die kurzen Einträge und es entsteht ein Mischsatz —
    # genau so stand bis August 2026 "in der Cloud suisse" in der
    # französischen Fassung. Neue Felder im Graph: Eintrag hier ergänzen.
    ("LLMify AG baut und betreibt Kontexus, den KI-Arbeitsplatz für Schweizer Unternehmen. Sitz in Cham (Zug), Start-up der ETH Zürich.",
     "LLMify AG développe et exploite Kontexus, le poste de travail IA pour les entreprises suisses. Siège à Cham (Zoug), start-up de l'ETH Zurich.",
     "LLMify AG sviluppa e gestisce Kontexus, la postazione di lavoro IA per le imprese svizzere. Sede a Cham (Zugo), start-up del PF di Zurigo.",
     "LLMify AG builds and operates Kontexus, the AI workspace for Swiss companies. Based in Cham (Zug), a start-up of ETH Zurich."),
    ("KI-Arbeitsplatz, betrieben in der Schweiz: ein Agent, der produktiv auf Ihren Dateien arbeitet und an Ihre Schweizer Anwendungen angebunden ist.",
     "Poste de travail IA exploité en Suisse : un agent qui travaille concrètement sur vos fichiers et se connecte à vos applications suisses.",
     "Postazione di lavoro IA gestita in Svizzera: un agente che lavora concretamente sui vostri file ed è collegato alle vostre applicazioni svizzere.",
     "AI workspace operated in Switzerland: an agent that does real work on your files and connects to your Swiss applications."),
    ("Agent mit eigenem Arbeitsbereich, der Dateien liest, ändert und ablegt",
     "Agent doté de son propre espace de travail, qui lit, modifie et classe des fichiers",
     "Agente con un proprio spazio di lavoro, che legge, modifica e archivia file",
     "Agent with its own workspace that reads, edits and files documents"),
    ("Anschluss an Microsoft 365, bexio und das Handelsregister",
     "Connexion à Microsoft 365, bexio et au registre du commerce",
     "Collegamento a Microsoft 365, bexio e al registro di commercio",
     "Connects to Microsoft 365, bexio and the commercial register"),
    ("Zugriff auf Fedlex", "Accès à Fedlex", "Accesso a Fedlex", "Access to Fedlex"),
    ("Freigabe pro Vorgang statt pro Anwendung",
     "Autorisation par opération plutôt que par application",
     "Autorizzazione per operazione anziché per applicazione",
     "Approval per operation rather than per application"),
    ("Betrieben als SaaS bei einem Schweizer Provider, auf Wunsch als private Instanz oder On-Premise",
     "Exploité en SaaS chez un fournisseur suisse, sur demande en instance privée ou on-premise",
     "Gestito in SaaS presso un fornitore svizzero, su richiesta come istanza privata o on-premise",
     "Operated as SaaS with a Swiss provider, on request as a private instance or on-premise"),
    ("Souveräne KI", "IA souveraine", "IA sovrana", "Sovereign AI"),
    ("On-Premise-KI", "IA on-premise", "IA on-premise", "On-premise AI"),
    ("KI-Agenten", "agents IA", "agenti IA", "AI agents"),
    ("Open-Source-Sprachmodelle", "modèles de langage open source",
     "modelli linguistici open source", "open-source language models"),
    ("Schweizer Datenschutzgesetz (DSG)", "loi suisse sur la protection des données (LPD)",
     "legge svizzera sulla protezione dei dati (LPD)", "Swiss Data Protection Act (DSG)"),

    ("Kontexus von LLMify: der KI-Arbeitsplatz aus der Schweiz.",
     "Kontexus de LLMify : le poste de travail IA de Suisse.",
     "Kontexus di LLMify: la postazione di lavoro IA dalla Svizzera.",
     "Kontexus by LLMify: the AI workspace from Switzerland."),
    # ---- nav ----
    ("LLMify — Startseite", "LLMify — Page d'accueil", "LLMify — Pagina iniziale", "LLMify — Home"),
    ("Hauptnavigation", "Navigation principale", "Navigazione principale", "Main navigation"),
    ("Use Cases", "Cas d'usage", "Casi d'uso", "Use cases"),
    ("Start-up der ETH Zürich", "Start-up de l'ETH Zurich", "Start-up dell'ETH di Zurigo", "ETH Zurich start-up"),
    ("Protokolle", "Procès-verbaux", "Verbali", "Minutes"),
    ("Spesen", "Notes de frais", "Spese", "Expenses"),
    ("Produkt", "Produit", "Prodotto", "Product"),
    # 1:1 mit step.fileAction.* aus core/client/src/lib/translations.ts — die
    # Timeline ist eine Replika der App, also müssen die Labels identisch sein.
    # (Die Substantivform passt zugleich als Überschrift im Freigabe-Raster.)
    ("Lesen", "Lecture", "Lettura", "Read"),
    ("in der Schweiz.", "en Suisse.", "in Svizzera.", "in Switzerland."),
    ("Arbeitsbereich", "Espace de travail", "Spazio di lavoro", "Workspace"),
    ("MwSt", "TVA", "IVA", "VAT"),
    ("Konto", "Compte", "Conto", "Account"),
    ("/ Nutzer / Monat", "/ utilisateur / mois", "/ utente / mese", "/ user / month"),
    ("Credits pro Monat", "crédits par mois", "crediti al mese", "credits per month"),
    ("Speicher", "Stockage", "Spazio", "Storage"),
    ("Registrieren", "S'inscrire", "Registrati", "Sign up"),
    ("Beliebt", "Populaire", "Popolare", "Popular"),
    ("Kontaktieren Sie uns", "Contactez-nous", "Contattateci", "Contact us"),
    # ---- footer / misc ----
    ("Souveräne KI für die Schweiz.", "L'IA souveraine pour la Suisse.", "IA sovrana per la Svizzera.", "Sovereign AI for Switzerland."),
    ("Anmelden", "Se connecter", "Accedi", "Sign in"),
    ("Unternehmen", "Entreprise", "Azienda", "Company"),
    ("Kontakt", "Contact", "Contatto", "Contact"),
    ("Adresse", "Adresse", "Indirizzo", "Address"),
    ("6330 Cham, Schweiz", "6330 Cham, Suisse", "6330 Cham, Svizzera", "6330 Cham, Switzerland"),
    ("Preise", "Tarifs", "Prezzi", "Pricing"),
    ("Dateien", "Fichiers", "File", "Files"),
    ("Verträge", "Contrats", "Contratti", "Contracts"),
    ("Rechnungen", "Factures", "Fatture", "Invoices"),
    ("Offerten", "Offres", "Offerte", "Quotes"),
    ("Berichte", "Rapports", "Rapporti", "Reports"),
    ("Sprache", "Langue", "Lingua", "Language"),

    ("widerspricht", "contredit", "contraddice", "contradicts"),

    # ---- Rechtstexte (die beiden <dialog> am Seitenende) ----
    # Die ids und data-legal-Werte sind klein geschrieben und werden von diesen
    # Einträgen nicht getroffen: die Muster sind case-sensitiv, "Impressum" mit
    # grossem I fasst href="#impressum" nicht an. Das ist der Grund, warum die
    # Dialoge in allen Sprachen aufgehen.
    ("Datenschutzerklärung", "Politique de confidentialité",
     "Informativa sulla privacy", "Privacy Policy"),
    ("Letzte Aktualisierung: August 2026", "Dernière mise à jour : août 2026",
     "Ultimo aggiornamento: agosto 2026", "Last updated: August 2026"),
    ("Verantwortliche Stelle", "Responsable du traitement",
     "Responsabile del trattamento", "Data Controller"),
    ("Keine Cookies, keine Analyse", "Ni cookies ni analyse",
     "Nessun cookie, nessuna analisi", "No cookies, no analytics"),
    ("Diese Website setzt keine Cookies, bindet keine Analyse- oder Tracking-Dienste ein und erstellt keine Nutzerprofile. Es gibt deshalb auch keine Einwilligung, die Sie erteilen oder widerrufen müssten.",
     "Ce site web ne dépose aucun cookie, n'intègre aucun service d'analyse ou de suivi et n'établit aucun profil d'utilisateur. Il n'y a donc aucun consentement à donner ni à révoquer.",
     "Questo sito web non utilizza cookie, non integra servizi di analisi o tracciamento e non crea profili utente. Non c'è quindi alcun consenso da concedere o revocare.",
     "This website sets no cookies, embeds no analytics or tracking services and builds no user profiles. There is therefore no consent for you to give or withdraw."),
    ("Server-Protokolle", "Journaux du serveur", "Log del server", "Server logs"),
    ("Die Website wird auf GitHub Pages betrieben. Beim Abruf einer Seite verarbeitet der Betreiber technisch notwendige Verbindungsdaten wie Ihre IP-Adresse, Zeitpunkt und aufgerufene Adresse. Diese Daten fallen beim Betrieb jedes Webservers an und werden von uns weder ausgewertet noch mit anderen Daten zusammengeführt.",
     "Le site est hébergé sur GitHub Pages. Lors de la consultation d'une page, l'hébergeur traite les données de connexion techniquement nécessaires, telles que votre adresse IP, l'horodatage et l'adresse consultée. Ces données sont générées par l'exploitation de tout serveur web ; nous ne les analysons pas et ne les recoupons avec aucune autre donnée.",
     "Il sito è ospitato su GitHub Pages. Alla consultazione di una pagina, il gestore tratta i dati di connessione tecnicamente necessari come il vostro indirizzo IP, l'orario e l'indirizzo richiamato. Questi dati sorgono nel funzionamento di qualsiasi server web e non vengono da noi né analizzati né collegati ad altri dati.",
     "The site runs on GitHub Pages. When a page is requested, the host processes technically necessary connection data such as your IP address, the time and the address requested. Such data arises in the operation of any web server; we neither analyse it nor combine it with other data."),
    ("Schriftarten", "Polices de caractères", "Caratteri tipografici", "Typefaces"),
    ("Alle Schriftarten werden von unserem eigenen Server ausgeliefert. Beim Besuch dieser Website werden keine Daten an Anbieter von Schriftarten übermittelt.",
     "Toutes les polices sont servies depuis notre propre serveur. Aucune donnée n'est transmise à des fournisseurs de polices lors de la visite de ce site.",
     "Tutti i caratteri sono forniti dal nostro server. Durante la visita di questo sito non vengono trasmessi dati a fornitori di caratteri.",
     "All typefaces are served from our own server. No data is passed to any font provider when you visit this site."),
    ("Kontaktaufnahme", "Prise de contact", "Contatto con noi", "Getting in touch"),
    ("Wenn Sie uns per E-Mail schreiben, verarbeiten wir die von Ihnen angegebenen Daten ausschliesslich zur Bearbeitung Ihrer Anfrage. Wir geben sie nicht an Dritte weiter und bewahren sie nur so lange auf, wie es dafür und für gesetzliche Aufbewahrungspflichten nötig ist.",
     "Lorsque vous nous écrivez par e-mail, nous traitons les données que vous fournissez uniquement pour répondre à votre demande. Nous ne les transmettons pas à des tiers et ne les conservons que le temps nécessaire à cette fin et aux obligations légales de conservation.",
     "Quando ci scrivete per e-mail, trattiamo i dati da voi forniti esclusivamente per gestire la vostra richiesta. Non li trasmettiamo a terzi e li conserviamo solo per il tempo necessario a tale scopo e agli obblighi legali di conservazione.",
     "When you write to us by email, we process the data you provide solely to handle your enquiry. We do not pass it to third parties and keep it only as long as that purpose and statutory retention duties require."),
    ("Ihre Rechte", "Vos droits", "I vostri diritti", "Your rights"),
    ("Sie haben folgende Rechte in Bezug auf Ihre personenbezogenen Daten:",
     "Vous disposez des droits suivants concernant vos données personnelles :",
     "Avete i seguenti diritti relativi ai vostri dati personali:",
     "You have the following rights regarding your personal data:"),
    ("Recht auf Auskunft über Ihre gespeicherten Daten", "Droit d'accès à vos données stockées",
     "Diritto di accesso ai dati memorizzati", "Right to access your stored data"),
    ("Recht auf Berichtigung unrichtiger Daten", "Droit de rectification des données inexactes",
     "Diritto di rettifica dei dati inesatti", "Right to rectification of inaccurate data"),
    ("Recht auf Löschung Ihrer Daten", "Droit à l'effacement de vos données",
     "Diritto alla cancellazione dei dati", "Right to erasure of your data"),
    ("Recht auf Widerspruch gegen die Verarbeitung", "Droit d'opposition au traitement",
     "Diritto di opposizione al trattamento", "Right to object to processing"),
    ("Recht auf Datenübertragbarkeit", "Droit à la portabilité des données",
     "Diritto alla portabilità dei dati", "Right to data portability"),
    ("Für die Ausübung dieser Rechte genügt eine E-Mail an",
     "Pour exercer ces droits, il suffit d’envoyer un e-mail à", "Per esercitare questi diritti basta un'e-mail a",
     "To exercise these rights, simply send an email to"),
    ("Sicherheit", "Sécurité", "Sicurezza", "Security"),
    ("Wir halten uns an das Schweizer Datenschutzgesetz (DSG) und setzen angemessene technische und organisatorische Massnahmen ein, um Ihre Daten zu schützen.",
     "Nous respectons la loi suisse sur la protection des données (LPD) et mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données.",
     "Rispettiamo la legge svizzera sulla protezione dei dati (LPD) e adottiamo misure tecniche e organizzative adeguate per proteggere i vostri dati.",
     "We comply with the Swiss Data Protection Act (DSG) and apply appropriate technical and organisational measures to protect your data."),
    ("Handelsregister: Zug", "Registre du commerce : Zoug",
     "Registro di commercio: Zugo", "Commercial register: Zug"),
    ("Handelsregister", "Registre du commerce", "Registro di commercio", "Commercial register"),
    ("Rechtsform: Aktiengesellschaft", "Forme juridique : société anonyme",
     "Forma giuridica: società anonima", "Legal form: stock corporation (AG)"),
    ("Anwendbares Recht", "Droit applicable", "Diritto applicabile", "Applicable law"),
    ("Es gilt Schweizer Recht. Gerichtsstand ist Zug.",
     "Le droit suisse est applicable. Le for juridique est Zoug.",
     "È applicabile il diritto svizzero. Il foro competente è Zugo.",
     "Swiss law applies. The place of jurisdiction is Zug."),
    ("Für NPOs", "Pour les OBNL", "Per il non profit", "For non-profits"),
    ("Impressum", "Mentions légales", "Impressum", "Legal notice"),
    ("Datenschutz", "Protection des données", "Privacy", "Privacy"),
    ("Schliessen", "Fermer", "Chiudi", "Close"),
    ("UID:", "IDE :", "IDI:", "UID:"),
    ("E-Mail:", "E-mail :", "E-mail:", "Email:"),
]

BOUND = r'A-Za-z0-9ÄÖÜäöüÀ-ÿ'

def build_pattern(key):
    parts = [re.escape(w) for w in key.split()]
    pat = r'\s+'.join(parts)
    if re.match(r'[' + BOUND + ']', key):
        pat = r'(?<![' + BOUND + r'])' + pat
    if re.search(r'[' + BOUND + r']$', key):
        pat = pat + r'(?![' + BOUND + r'])'
    return re.compile(pat)

def translate(html, idx):
    entries = sorted(T, key=lambda e: -len(e[0]))
    for e in entries:
        html = build_pattern(e[0]).sub(lambda m: e[idx], html)
    return html


STRINGS = os.path.join(ROOT, 'tools', 'i18n')
NAMES = {'de': 'Deutsch', 'fr': 'Français', 'it': 'Italiano', 'en': 'English'}
LABEL = {'de': 'Sprache', 'fr': 'Langue', 'it': 'Lingua', 'en': 'Language'}


def lang_menu(lang, depth):
    """The bar's language menu and the footer's row, for a page `depth` folders below the root."""
    up = '../' * depth
    href = {}
    for l in ('de', 'fr', 'it', 'en'):
        if l == lang:
            href[l] = './'
        elif l == 'de':
            href[l] = up or './'
        else:
            href[l] = up + l + '/'
    items = ''.join('\n        <a href="%s"%s role="menuitem" lang="%s">%s</a>' % (
        href[l], ' class="is-active" aria-current="true"' if l == lang else '', l, NAMES[l]) for l in ('de', 'fr', 'it', 'en'))
    menu = ('<details class="langdd">\n      <summary aria-label="%s: %s">%s<svg viewBox="0 0 12 12" aria-hidden="true">'
            '<path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>\n'
            '      <div class="langdd__menu" role="menu">%s\n      </div>\n    </details>') % (LABEL[lang], NAMES[lang], lang.upper(), items)
    row = '<span class="langsw">' + ''.join('<a href="%s"%s>%s</a>' % (
        href[l], ' class="is-active" aria-current="true"' if l == lang else ' lang="%s"' % l, l.upper()) for l in ('de', 'fr', 'it', 'en')) + '</span>'
    return menu, row


def translate(html, table, idx):
    pairs = dict((e[0], e[idx]) for e in T)
    pairs.update(table)
    for de, tr in sorted(pairs.items(), key=lambda kv: -len(kv[0])):
        if de == tr:
            continue
        html = build_pattern(de).sub(lambda m, t=tr: t, html)
    return html


GERMAN_STOP = {'Deutsch', 'Italiano', 'English', 'Français', 'Sinserstrasse', 'llmify', 'axel', 'info', 'times', 'nbsp',
               'width', 'device', 'initial', 'scale', 'Fran', 'website', 'summary', 'large', 'image',
               'https', 'html', 'index', 'assets'}   # names, addresses, entities, meta values, URLs


def texts_of(html):
    body = re.sub(r'<script\b.*?</script>|<style\b.*?</style>', ' ', html, flags=re.S)
    out = [t.strip() for t in re.findall(r'>([^<>]+)<', body)]
    out += re.findall(r'(?:alt|aria-label|aria-roledescription|title|data-hint|data-hint-t|content|placeholder)="([^"]+)"', body)
    return [t for t in out if t]


def words(t):
    return set(re.findall(r"[A-Za-zÄÖÜäöüß]{4,}", t))


def leftovers(html, src, table, idx):
    """Text of the translated page that still holds a German word: a word of the German page
    that appears in no translation (names such as Kontexus or bexio appear in the
    translations too and so do not count)."""
    target = set()
    for v in table.values():
        target |= words(v)
    for e in T:
        target |= words(e[idx])
    german = set()
    for t in texts_of(src):
        german |= words(t)
    german -= target | GERMAN_STOP
    return [t for t in texts_of(html) if words(t) & german]


def main():
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    idx_map = {'fr': 1, 'it': 2, 'en': 3}
    for lang, cfg in LANGS.items():
        table = json.load(open(os.path.join(STRINGS, 'strings_%s.json' % lang), encoding='utf-8'))
        html = src.replace('<html lang="de-CH">', '<html lang="' + cfg['html_lang'] + '">', 1)
        # asset paths -> ../ (also the hero script's image folder)
        html = re.sub(r'(href|src)="(css/|js/|assets/)', r'\1="../\2', html)
        html = html.replace('window.HERO_BASE = "assets/"', 'window.HERO_BASE = "../assets/"')
        menu, row = lang_menu(lang, 1)
        html = re.sub(r'<details class="langdd">.*?</details>', lambda m: menu, html, count=1, flags=re.S)
        html = re.sub(r'<span class="langsw">.*?</span>', lambda m: row, html, count=1, flags=re.S)
        # Self-referencing canonical and og:url. Without this every language would
        # claim https://llmify.ch/ as its canonical, which tells Google the three
        # translations are duplicates of the German page and they drop out of the
        # index. The hreflang block is identical on all four pages by design.
        page_url = SITE + lang + '/index.html'
        html = html.replace('<link rel="canonical" href="' + SITE + '">', '<link rel="canonical" href="' + page_url + '">', 1)
        html = html.replace('<meta property="og:url" content="' + SITE + '">', '<meta property="og:url" content="' + page_url + '">', 1)
        html = html.replace('<meta property="og:locale" content="de_CH">', '<meta property="og:locale" content="' + cfg['og_locale'] + '">', 1)
        # the FAQ belongs to this page, not to the German one
        html = html.replace('"@id": "' + SITE + '#faq"', '"@id": "' + page_url + '#faq"')
        # the WebPage node of the JSON-LD is this page, not the German one
        html = html.replace('"@id": "' + SITE + '#webpage", "url": "' + SITE + '"',
                            '"@id": "' + page_url + '#webpage", "url": "' + page_url + '"', 1)
        # the social preview images in this language (tools/og/): og:image and the
        # JSON-LD, wide and square
        html = html.replace(SITE + 'assets/og/kontexus-de-2.png', SITE + 'assets/og/kontexus-' + lang + '-2.png')
        html = html.replace(SITE + 'assets/og/kontexus-de-quadrat.png', SITE + 'assets/og/kontexus-' + lang + '-quadrat.png')
        # inLanguage in the JSON-LD: a language tag, not text, so T does not reach it
        html = html.replace('"inLanguage": "de-CH"', '"inLanguage": "' + cfg['html_lang'] + '"')
        # the NPO page has its own language versions (tools/i18n_npo.py)
        html = html.replace('<a href="/npo/">', '<a href="/' + lang + '/npo/">')
        # the comparison page /chatgpt-alternative-schweiz/ and the connector pages (/bexio-ki/, /fundraiso-ki/)
        # exist only in German so far: drop their links (marked data-de-only) from the translated pages
        html = re.sub(r'<p class="faq__more" data-de-only>.*?</p>', '', html)
        html = re.sub(r'\s*<a href="[^"]*" data-de-only>[^<]*</a>', '', html)
        # links marked data-de-unwrap keep their content: the home page's bexio and Fundraiso tiles
        # turn back into focusable spans, a word in running text back into plain text. Before
        # translate(), so the keys in tools/i18n/strings_*.json still match.
        html = re.sub(r'<li class="(tile[^"]*) hint tile--link" data-hint-t="([^"]*)" (data-hint="[^"]*")><a class="tile__face" href="[^"]*" data-go="[^"]*" data-de-unwrap>(<img src="[^"]*") alt="[^"]*"></a></li>',
                      r'<li class="\1 hint" tabindex="0" data-hint-t="\2" \3 aria-label="\2"><span class="tile__face">\4 alt=""></span></li>', html)
        html = re.sub(r'<a href="[^"]*" data-de-unwrap>([^<]*)</a>', r'\1', html)
        assert 'data-de-unwrap' not in html, 'data-de-unwrap left on a translated page'
        html = translate(html, table, idx_map[lang])
        inject = '<script>window.HERO_I18N = %s;</script>\n' % json.dumps(table, ensure_ascii=False)
        html, n = re.subn(r'(<script src="\.\./js/hero\.js[^"]*"></script>)', lambda m: inject + m.group(1), html, count=1)
        assert n == 1, 'hero.js not found'
        os.makedirs(os.path.join(ROOT, lang), exist_ok=True)
        open(os.path.join(ROOT, lang, 'index.html'), 'w', encoding='utf-8').write(html)
        left = leftovers(html, src, table, idx_map[lang])
        print('%s/index.html  German left: %d' % (lang, len(left)))
        for t in left[:40]:
            print('   ', t[:140])


if __name__ == '__main__':
    main()
