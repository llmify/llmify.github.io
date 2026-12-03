# Vorschaubild (og:image)

Das Bild, das LinkedIn, Slack, WhatsApp, Mail-Programme und Suchmaschinen zeigen, wenn
jemand einen Link auf llmify.ch teilt. 1200 × 630 Pixel Layout, mit doppelter Auflösung
gespeichert (2400 × 1260), damit es auf hochauflösenden Bildschirmen scharf ist. Eine Fassung pro Sprache:

- `assets/og/kontexus-de-2.png` (Deutsch, auch für die NPO-Seite)
- `assets/og/kontexus-fr-2.png`, `assets/og/kontexus-it-2.png`, `assets/og/kontexus-en-2.png`

`assets/og-image.png` ist eine Kopie der deutschen Fassung für alte Verweise von aussen.
LinkedIn und andere speichern ein Vorschaubild unter seiner Adresse: wer das Bild ändert,
gibt ihm einen neuen Dateinamen (z. B. `kontexus-de-2.png`) und passt die Verweise an
(`index.html` zweimal, `npo/index.html`, `tools/i18n.py`).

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
  f=assets/og/kontexus-$l-2.png
  "$C" --headless=new --hide-scrollbars --force-device-scale-factor=2 \
    --window-size=1200,630 --virtual-time-budget=4000 \
    --screenshot="$PWD/$f" "http://localhost:8000/tools/og/og.html?lang=$l"
done
```

LinkedIn speichert Vorschaubilder zwischen. Nach einer Änderung die Adresse im
Post Inspector neu abrufen: https://www.linkedin.com/post-inspector/
