// Prüft die Spielregeln: alte Tricks sind später Fallen, Neustart unter 1 s, Tipp, Sterne, Speichern, Sperre, Zurück-Taste, Lesbarkeit.
import { chromium, server, spieler, LOESUNG, schlaf } from './spieler.mjs';
import { mkdirSync } from 'node:fs'; mkdirSync('tests/bilder', { recursive: true });
const s = await server(), browser = await chromium.launch(); let ok = 0, schlecht = 0;
const pruef = (was, gut, info = '') => { gut ? ok++ : schlecht++; console.log((gut ? '  ok    ' : '  FEHLER ') + was + (gut ? '' : ' ' + info)); };
const FALLEN = { // Level: was früher richtig war
  11: ['„Abbrechen“ wie in Level 3', P => P.drueck('abbrechen')],
  12: ['Zettel wegziehen wie in Level 5', async P => { const z = await P.eins('zettel'); await P.zieh(z, { x: z.x + 150, y: z.y + 60 }); }],
  13: ['Wecker wie in Level 9', P => P.drueck('wecker')],
  17: ['Hinterherjagen wie in Level 2', async P => { for (let i = 0; i < 7; i++) { await P.drueck('weiter'); await schlaf(250); } }],
  32: ['„Bitte“ wie in Level 15', async P => { const a = await P.eins('antwort', e => true); const t = await P.page.evaluate(() => { const e = __knopf.lauf.ents.find(e => e.el.textContent.includes('Bitte')); return __knopf.host.global(e.x, e.y); }); await P.tipp(t); }],
  34: ['Abwarten wie in Level 4', () => schlaf(4600)],
  35: ['Rechtschreibung wie in Level 6', P => P.drueck('tippfehler')],
  36: ['„Nächstes Level“ auf der falschen Siegeskarte', async P => { await P.drueck('weiter'); await schlaf(700); const r = await P.page.locator('#stage [data-k=weiter]').boundingBox(); await P.tipp({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); }],
  39: ['Dem Frieden trauen', async P => { await P.drueck('weiter'); await schlaf(350); }],
  26: ['Alle vier Ballons', async P => { for (let i = 0; i < 4; i++) { await P.drueck('ballon'); await schlaf(120); } await schlaf(400); }],
};
await Promise.all([
  (async () => { const P = await spieler(browser, s.url, 'handy'); await P.freischalten();
    for (const [n, [was, tu]] of Object.entries(FALLEN)) { await P.level(+n); await schlaf(200); await tu(P); await schlaf(60); const e = await P.stand(); pruef(`Falle in Level ${n}: ${was}`, e.fehler >= 1 && !e.fertig, JSON.stringify(e)); }
    // Neustart unter einer Sekunde und Tipp nach drei Fehlern
    await P.level(11); const zeiten = [];
    for (let i = 0; i < 3; i++) { await P.drueck('abbrechen'); const t = Date.now(); await P.bis(s => s.zu); await P.bis(s => !s.zu); zeiten.push(Date.now() - t); }
    pruef(`Nach einem Fehler geht es weiter nach ${zeiten.join(', ')} ms`, zeiten.every(z => z < 1000));
    await P.page.waitForSelector('#komm.tipp', { timeout: 3000 }); pruef('Tipp erscheint nach drei Fehlern', (await P.page.textContent('#k-text')).startsWith('Tipp: Diesmal tauscht er nicht'));
    await P.drueck('weiter'); await P.page.waitForSelector('#ergebnis .karte'); pruef('Drei Fehler ergeben 2 Sterne', await P.page.locator('#ergebnis .stern-an').count() === 2);
    pruef('Keine Fehler in der Konsole (Handy)', !P.fehler.length, P.fehler.join('|')); })(),
  (async () => { const P = await spieler(browser, s.url, 'pc'), pg = P.page;
    // Erster Besuch: alles gesperrt außer Level 1, echte Bedienung über die Knöpfe
    await pg.click('#t-auswahl'); await pg.waitForSelector('.lv'); pruef('Beim ersten Besuch ist nur Level 1 offen', await pg.locator('.lv:not(.zu)').count() === 1);
    await pg.click('.lv.zu >> nth=3', { force: true }); pruef('Gesperrtes Level lässt sich nicht öffnen', await pg.isVisible('#auswahl'));
    await pg.goto(s.url + '#level-20'); await schlaf(200); pruef('Auch nicht über die Adresse', await pg.isVisible('#auswahl'));
    await pg.click('.lv >> nth=0', { force: true }); await P.bis(s => s.nr === 1); await LOESUNG[1](P); await pg.waitForSelector('#ergebnis .karte'); await pg.click('#ergebnis [data-k=weiter]'); await P.bis(s => s.nr === 2); pruef('„Nächstes Level“ führt zu Level 2', true);
    await pg.reload(); await pg.waitForFunction(() => window.__knopf?.sp); pruef('Nach Neuladen: gleiches Level, Fortschritt da', (await P.stand()).nr === 2);
    await pg.goBack(); await schlaf(200); pruef('Zurück-Taste: vom Level zur Auswahl', await pg.isVisible('#auswahl')); await schlaf(100);
    pruef('Sterne werden angezeigt', (await pg.textContent('#a-sterne')).trim() === '3 / 120', await pg.textContent('#a-sterne'));
    for (let i = 0; i < 4 && !(await pg.isVisible('#titel')); i++) { await pg.goBack(); await schlaf(150); } pruef('Zurück-Taste: bis zum Titelbild', await pg.isVisible('#titel'));
    await pg.click('#titel .b-ton'); pruef('Ton-Knopf schaltet aus und wird gespeichert', await pg.evaluate(() => JSON.parse(localStorage['knopf-des-grauens']).ton === false));
    await pg.click('#t-auswahl'); await pg.click('#a-reset'); await pg.click('#a-reset'); pruef('Fortschritt löschen mit Rückfrage', await pg.locator('.lv:not(.zu)').count() === 1);
    pruef('Keine Fehler in der Konsole (PC)', !P.fehler.length, P.fehler.join('|')); })(),
  (async () => { const P = await spieler(browser, s.url, 'handy'); await P.freischalten(); await P.level(1);
    const zuLang = await P.page.evaluate(() => { const p = document.getElementById('k-text'), k = document.getElementById('komm'), r = []; for (const [i, l] of __knopf.LEVEL.entries()) for (const [a, t] of [['tipp', l.tipp].flat().map(t => ['tipp', 'Tipp: ' + t]), [['start', l.start]], (l.fehler || []).map(f => ['fehler', f])].flat()) { if (t === 'Tipp: tipp') continue; k.classList.toggle('tipp', a === 'tipp'); p.textContent = t; if (p.scrollHeight > 80) r.push(`${i + 1} ${a} ${p.scrollHeight}`); } return r; });
    pruef('Alle Tipps und Sprüche passen am Handy in die Leiste', !zuLang.length, zuLang.join(', '));
    const namen = []; for (let n = 1; n <= 40; n++) { await P.page.evaluate(n => { location.hash = '#level-' + n; }, n); await schlaf(25); if (await P.page.evaluate(() => { const h = document.getElementById('h-name'); return h.scrollHeight > h.clientHeight + 2 || h.scrollWidth > h.clientWidth + 1 || document.body.dataset.welt !== String(Math.ceil(__knopf.sp.nr / 10)) || document.documentElement.scrollWidth > innerWidth; })) namen.push(n); }
    pruef('Alle Levelnamen sind am Handy ganz lesbar', !namen.length, namen.join());
    pruef('40 verschiedene Level, 4 Bosse, überall Tipp und Schlussspruch', await P.page.evaluate(() => __knopf.LEVEL.length === 40 && __knopf.LEVEL.every((l, i) => l.tipp && l.start && l.sieg && !!l.boss === ((i + 1) % 10 === 0)) && new Set(__knopf.LEVEL.map(l => l.name)).size === 40)); })(),
  (async () => { const P = await spieler(browser, s.url, 'ipad'); await P.freischalten(); await P.level(40); await LOESUNG[40](P); await P.page.waitForSelector('#ergebnis .karte'); await P.page.click('#ergebnis [data-k=weiter]'); await schlaf(300); pruef('Nach dem letzten Boss kommt der Abspann', await P.page.isVisible('#ende h2')); await schlaf(500); await P.page.screenshot({ path: 'tests/bilder/ende.png' }); })(),
]);
await browser.close(); s.zu(); console.log(`\n${ok} ok, ${schlecht} Fehler`); process.exit(schlecht ? 1 : 0);
