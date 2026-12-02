# Vorschaubild (og:image)

Das Bild, das LinkedIn, Slack, WhatsApp, Mail-Programme und Suchmaschinen zeigen, wenn
jemand einen Link auf llmify.ch teilt. 1200 × 630 Pixel, eine Fassung pro Sprache:

- `assets/og-image.png` (Deutsch, auch für die NPO-Seite)
- `assets/og-image-fr.png`, `assets/og-image-it.png`, `assets/og-image-en.png`

Die Vorlage ist `og.html` in diesem Ordner, die Sprache kommt über `?lang=fr|it|en`.
`tools/i18n.py` setzt auf den Sprachseiten das passende Bild.

Alles Wichtige steht in den mittleren 630 Pixeln, weil viele Apps das Bild quadratisch
zuschneiden. Kein ETH-Zeichen: das ETH-Label gehört zur Firma, nie zur Werbung für das
Produkt.

## Neu erzeugen

Lokalen Server im Wurzelverzeichnis starten (`python3 -m http.server 8000`), dann:

```bash
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for l in de fr it en; do
  f=assets/og-image.png; [ $l != de ] && f=assets/og-image-$l.png
  "$C" --headless=new --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1200,630 --virtual-time-budget=4000 \
    --screenshot="$PWD/$f" "http://localhost:8000/tools/og/og.html?lang=$l"
done
```

LinkedIn speichert Vorschaubilder zwischen. Nach einer Änderung die Adresse im
Post Inspector neu abrufen: https://www.linkedin.com/post-inspector/
