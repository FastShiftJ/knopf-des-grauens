# Knopf des Grauens

Ein Troll-Spiel mit 40 Leveln. Du musst nur auf „Weiter“ drücken. Der Knopf hat etwas dagegen.

## Veröffentlichen bei Cloudflare Workers

Du brauchst [Node.js](https://nodejs.org) ab Version 22 und ein kostenloses Cloudflare-Konto. Im Projektordner:

```bash
npm install
```

```bash
npx wrangler login
```

```bash
npm run deploy
```

Danach steht die Adresse im Terminal, z. B. `https://knopf-des-grauens.<dein-konto>.workers.dev`. Den Namen änderst du in `wrangler.jsonc`.

Lokal ausprobieren: `npm run dev`

## Aufbau

- `public/` ist die fertige Webseite, ohne Build-Schritt und ohne fremde Server
- `public/js/level/kapitel1.js` bis `kapitel4.js`: je 10 Level mit Texten, Tipp, Zielzeit und Ablauf
- `public/js/engine.js`: Figuren, Animation, Eingabe (Maus, Touch und Stift über dieselben Ereignisse)
- `public/js/ton.js`: alle Geräusche, live erzeugt
- `tests/`: Roboter-Spieler, der jedes Level löst

## Sterne

3 Sterne: kein Fehlklick und innerhalb der Zielzeit. 2 Sterne: höchstens 3 Fehlklicks. Sonst 1 Stern.
Nach 3 Fehlklicks oder 25 Sekunden (Boss: 60) erscheint ein Tipp.

## Testen

```bash
npx playwright install chromium
```

```bash
npm test
```

Spielt alle 40 Level auf PC, Handy, iPad und Handy quer durch und prüft die Regeln (Dauer: einige Minuten).

Schrift: Grandstander, SIL Open Font License (`public/fonts/OFL.txt`).
