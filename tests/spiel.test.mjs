// Spielt alle 40 Level auf PC (Maus), Handy, iPad und Handy quer (Touch) bis zum Schluss durch.
// Aufruf: npm test            nur ein Gerät: node tests/spiel.test.mjs handy      nur Level: node tests/spiel.test.mjs pc 7,12
import { chromium, server, spieler, LOESUNG, GERAETE, schlaf } from './spieler.mjs';
import { mkdirSync } from 'node:fs'; mkdirSync('tests/bilder', { recursive: true });
const [, , nurG, nurL] = process.argv, geraete = nurG && nurG !== 'alle' ? nurG.split(',') : Object.keys(GERAETE), level = nurL ? nurL.split(',').map(Number) : Array.from({ length: 40 }, (_, i) => i + 1);
const s = await server(), browser = await chromium.launch(); let schlecht = 0;
// Mehrere Spieler gleichzeitig, jeder in seinem eigenen Browserprofil. Die Bosse zuerst, sie dauern am längsten.
const auftraege = geraete.flatMap(g => level.map(n => ({ g, n }))).sort((a, b) => (b.n % 10 === 0) - (a.n % 10 === 0)), protokoll = Object.fromEntries(geraete.map(g => [g, []]));
const SPIELER = Number(process.env.SPIELER || 4);
await Promise.all(Array.from({ length: SPIELER }, async () => {
  const wer = {};
  for (let a; (a = auftraege.shift());) {
    const { g, n } = a, P = wer[g] ||= await spieler(browser, s.url, g).then(async P => (await P.freischalten(), P)), z = [];
    try {
      await P.level(n); await LOESUNG[n](P); const e = await P.bis(s => s.fertig, 4000);
      await P.page.waitForSelector('#ergebnis .karte', { timeout: 4000 });
      const st = await P.page.evaluate(n => JSON.parse(localStorage['knopf-des-grauens']).level[n], n);
      if (!(st.s >= 1)) throw Error('nicht gespeichert');
      z.push(`${n}:${st.s}★ ${e.zeit.toFixed(1)}/${e.ziel}s${e.fehler ? ' ✗' + e.fehler : ''}`);
      if (e.fehler || e.zeit > e.ziel) z.push('   ← keine 3 Sterne');
    } catch (e) { schlecht++; z.push(`${n}: FEHLER ${e.message}`); await P.page.screenshot({ path: `tests/bilder/fehler-${g}-${n}.png` }); await P.hoch().catch(() => {}); }
    if (P.fehler.length) { schlecht++; z.push(`${n}: Konsole ` + [...new Set(P.fehler.splice(0))].join(' | ')); }
    protokoll[g].push([n, z.join(' ')]);
    await P.page.evaluate(() => { location.hash = '#auswahl'; });
  }
}));
for (const g of geraete) console.log(`\n== ${g} ==\n` + protokoll[g].sort((a, b) => a[0] - b[0]).map(e => e[1]).join('\n'));
await browser.close(); s.zu(); console.log(schlecht ? `\n${schlecht} Probleme` : `\nAlles gelöst: ${level.length} Level auf ${geraete.join(', ')}`); process.exit(schlecht ? 1 : 0);
