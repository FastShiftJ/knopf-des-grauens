// Ein Roboter-Spieler: löst jedes Level mit echten Maus- oder Touch-Ereignissen.
import { createRequire } from 'node:module';
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path';
export const { chromium } = createRequire(import.meta.url)('playwright');
const WURZEL = path.resolve(import.meta.dirname, '../public'), TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
// Mit BASIS=http://localhost:8787/ wird gegen „wrangler dev“ getestet, sonst gegen einen kleinen eigenen Server.
export const server = async () => process.env.BASIS ? { url: process.env.BASIS, zu() {} } : new Promise(r => { const s = http.createServer(async (q, a) => { const p = path.join(WURZEL, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); try { const d = await readFile(p); a.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'text/plain' }); a.end(d); } catch { a.writeHead(404); a.end(); } }).listen(0, () => r({ url: `http://localhost:${s.address().port}/`, zu: () => s.close() })); });
export const GERAETE = {
  pc: { viewport: { width: 1366, height: 768 } },
  handy: { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true },
  ipad: { viewport: { width: 820, height: 1106 }, hasTouch: true, isMobile: true },
  quer: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
};
export const schlaf = ms => new Promise(r => setTimeout(r, ms));

export async function spieler(browser, url, geraet) {
  const ctx = await browser.newContext({ ...GERAETE[geraet], locale: 'de-DE' }), page = await ctx.newPage(), fehler = [];
  page.on('pageerror', e => fehler.push(e.message)); page.on('console', m => m.type() === 'error' && fehler.push(m.text()));
  await page.goto(url); await page.waitForFunction(() => window.__knopf && document.querySelector('#titel-knopf .btn'));
  const touch = !!GERAETE[geraet].hasTouch, cdp = touch && await ctx.newCDPSession(page);
  const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
  const P = {
    page, ctx, fehler, touch,
    async runter(p) { if (touch) await T('touchStart', p); else { await page.mouse.move(p.x, p.y); await page.mouse.down(); } },
    async nach(p) { if (touch) await T('touchMove', p); else await page.mouse.move(p.x, p.y); },
    async hoch() { if (touch) await T('touchEnd'); else await page.mouse.up(); },
    async tipp(p) { await P.runter(p); await P.hoch(); },
    async zieh(a, b, n = 10, halt = 0) { await P.runter(a); for (let i = 1; i <= n; i++) { await P.nach({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }); await schlaf(12); } if (halt) await schlaf(halt); await P.hoch(); },
    // Figuren mit dieser id, in Bildschirm-Koordinaten
    alle: id => page.evaluate(id => { const l = __knopf.lauf; return l ? l.ents.filter(e => e.id === id && e.op > .05).map(e => ({ ...__knopf.host.global(e.x, e.y), lx: e.x, ly: e.y, s: e.s, fest: e.fest, text: e.text, name: e.el.dataset.name, laune: e.el.dataset.laune, d: { ...e.el.dataset }, k: __knopf.host.k, h: e.h, w: e.w })) : []; }, id),
    async eins(id, wann = () => true, ms = 9000) { const t = Date.now(); for (;;) { const e = (await P.alle(id)).find(wann); if (e) return e; if (Date.now() - t > ms) throw Error(`„${id}“ nicht gefunden`); await schlaf(15); } },
    feld: (x, y) => page.evaluate(([x, y]) => { const h = __knopf.host; return h.global(h.W * x, h.H * y); }, [x, y]),
    glob: (x, y) => page.evaluate(([x, y]) => __knopf.host.global(x, y), [x, y]),
    stand: () => page.evaluate(() => { const s = __knopf.sp; return { nr: s?.nr, fehler: s?.fehler, zeit: s?.zeit, fertig: s?.fertig, ziel: s?.level.ziel, runde: s?.mem.runde, teil: s?.mem.teil, zu: __knopf.lauf?.zu }; }),
    async bis(f, ms = 9000) { const t = Date.now(); for (;;) { const s = await P.stand(); if (await f(s)) return s; if (Date.now() - t > ms) throw Error('Zeit abgelaufen: ' + f); await schlaf(15); } },
    async drueck(id, wann) { await P.tipp(await P.eins(id, wann)); },
    async freischalten() { await page.evaluate(() => localStorage.setItem('knopf-des-grauens', JSON.stringify({ v: 1, ton: true, level: Object.fromEntries(Array.from({ length: 39 }, (_, i) => [i + 1, { s: 1, t: 99, m: 9 }])) }))); await page.reload(); await page.waitForFunction(() => window.__knopf && document.querySelector('#titel-knopf .btn')); },
    async level(n) { await page.evaluate(n => { location.hash = '#level-' + n; }, n); await P.bis(s => s.nr === n && s.zeit > .05); },
  };
  return P;
}

const spucke = async (P, gut) => { const t = Date.now(); while (Date.now() - t < 45000) { const z = (await P.alle('schuss-' + gut)).find(e => e.fest); if (z) await P.tipp(z); await schlaf(90); if (!(await P.stand()).fertig && (await P.alle('boss'))[0]?.laune === 'muede') return; if ((await P.stand()).teil === 3) return; } throw Error('Boss nicht besiegt'); };
const reib = async (P, id, fertig) => { const b = await P.eins(id); await P.runter({ x: b.x - 60, y: b.y }); for (let i = 0; i < 90; i++) { await P.nach({ x: b.x + (i % 2 ? -50 : 50), y: b.y }); await schlaf(16); if (i % 6 === 5 && (await P.alle(id)).some(fertig)) break; } await P.hoch(); };

export const LOESUNG = {
  1: async P => { for (let i = 0; i < 8 && !(await P.stand()).fertig; i++) { await P.drueck('weiter'); await schlaf(120); } },
  2: async P => { for (let i = 0; i < 25 && !(await P.stand()).fertig; i++) { await P.drueck('weiter'); await schlaf(400); } },
  3: P => P.drueck('abbrechen'),
  4: async P => { await schlaf(600); await P.drueck('weiter', e => e.laune === 'schlaf'); },
  5: async P => { const z = await P.eins('zettel'); await P.zieh(z, await P.feld(.95, .97), 12); await P.zieh(await P.eins('zettel').then(z => ({ x: z.x - 20, y: z.y - 20 })), await P.feld(1.1, 1.1), 6); await schlaf(80); await P.drueck('weiter'); },
  6: P => P.drueck('weiter'),
  7: async P => { const m = await P.eins('matratze'), b = await P.eins('weiter'); await P.zieh(m, { x: b.x, y: m.y }); await P.drueck('weiter', e => e.laune === 'muede'); },
  8: async P => { for (let i = 0; i < 3; i++) { await P.zieh(await P.eins('keks'), await P.eins('weiter')); await schlaf(80); } await P.drueck('weiter', e => e.text === 'Weiter'); },
  9: async P => { for (let i = 0; i < 8 && (await P.eins('weiter')).laune !== 'schock'; i++) { await P.drueck('wecker'); await schlaf(120); } await P.drueck('weiter', e => e.laune === 'schock'); },
  10: async P => { await spucke(P, 'abbrechen'); await P.drueck('boss', e => e.text === 'Weiter'); },
  11: P => P.drueck('weiter'),
  12: async P => { await schlaf(300); const r = await P.page.locator('[data-id=wort]').evaluate(e => { const r = e.getClientRects()[0]; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); await P.tipp(r); },
  13: async P => { for (let i = 0; i < 3; i++) { await P.eins('weiter', e => e.d.laut === '0'); await P.drueck('weiter', e => e.d.laut === '1'); await schlaf(100); } },
  14: async P => { await reib(P, 'weiter', e => e.laune === 'lacht'); await P.drueck('weiter', e => e.laune === 'lacht'); },
  15: async P => { const b = {}; for (const c of 'BITE') b[c] = await P.eins('b-' + c); const t2 = await P.alle('b-T'); for (const p of [b.B, b.I, t2[0], t2[1], b.E]) { await P.tipp(p); await schlaf(70); } await P.drueck('weiter', e => e.laune === 'liebe'); },
  16: async P => { // löst das Rätsel wirklich, nur aus den Texten
    for (const r of [1, 2]) {
      await P.bis(s => (s.runde || 1) === r && !s.zu); await schlaf(80); const k = [...await P.alle('weiter'), ...await P.alle('luegner')];
      const wahr = (x, echt) => x.text === 'Ich bin es.' ? x.name === echt : x.text === 'Ich bin es nicht.' ? x.name !== echt : (x.text.split(' ')[0] === echt) !== x.text.includes('nicht');
      const m = k.filter(e => k.filter(x => wahr(x, e.name)).length === (r === 1 ? 1 : 2)); if (m.length !== 1) throw Error('Rätsel nicht eindeutig: ' + k.map(e => e.name + ':' + e.text)); await P.tipp(m[0]);
    } },
  17: async P => { const n = await P.eins('netz'); await P.runter(n); let p = { ...n }; for (let i = 0; i < 300; i++) { const b = await P.eins('weiter'); if (b.laune === 'schock') break; const z = { x: b.x, y: b.y + 38 * b.k }; p = { x: p.x + (z.x - p.x) * .4, y: p.y + (z.y - p.y) * .4 }; await P.nach(p); await schlaf(16); } await P.hoch(); await schlaf(250); await P.drueck('weiter', e => e.laune === 'schock' || e.fest); },
  18: async P => { await schlaf(750); for (let i = 0; i < 12; i++) { const f = await P.alle('fenster'); if (!f.length) break; const g = await P.page.evaluate(() => { const l = __knopf.lauf, f = l.ents.filter(e => e.id === 'fenster').sort((a, b) => b.z - a.z)[0], r = f.el.querySelector('[data-k=min]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); await P.tipp(g); await schlaf(300); } await P.drueck('weiter'); },
  19: async P => { const g = await P.eins('griff'), e = await P.feld(1, .62); await P.zieh(g, e, 16); await P.drueck('weiter', e => e.text === 'Weiter'); },
  20: async P => { for (let i = 0; i < 14; i++) { const b = (await P.alle('boss'))[0]; if (b.text === 'Weiter') break; const c = await P.eins('chili', e => e.fest && e.s > .9); await P.runter(c); await P.eins('boss', e => e.d.offen === '1' || e.text === 'Weiter'); const z = await P.eins('boss'), dx = z.x - c.x, dy = z.y - c.y, l = Math.hypot(dx, dy); await P.nach({ x: c.x - dx / l * 70 * c.k, y: c.y - dy / l * 70 * c.k }); await schlaf(30); await P.hoch(); await schlaf(700); } await schlaf(450); await P.drueck('boss', e => e.text === 'Weiter'); },
  21: async P => { for (let i = 0; i < 3; i++) { await schlaf(420); const b = await P.eins('weiter'), m = await P.feld(.5, 0); await P.tipp({ x: 2 * m.x - b.x, y: b.y }); } },
  22: async P => { await P.runter(await P.eins('weiter')); await P.bis(s => s.fertig, 9000); await P.hoch(); },
  23: async P => { // sucht das Feld systematisch ab wie ein Mensch
    const z = await P.eins('weiter'); if (P.touch) { await P.tipp(z); await schlaf(200); } await P.tipp(z); },
  24: async P => { await P.drueck('ganz'); await schlaf(600); for (let i = 0; i < 4; i++) { const s = await P.page.evaluate(i => { const l = __knopf.lauf, e = l.ents.filter(e => e.id === 'scherbe')[i], h = __knopf.host; return { a: h.global(e.x, e.y), b: h.global(e.ziel.x, e.ziel.y) }; }, i); await P.zieh(s.a, s.b, 8); await schlaf(130); } await P.drueck('weiter'); },
  25: async P => { for (const r of [1, 2]) { await P.bis(s => (s.runde || 1) === r && !s.zu); await P.drueck('becher', e => e.d.voll === '1'); if (r === 1) await P.eins('becher', e => e.d.voll === undefined); await schlaf(400); } await P.drueck('weiter', e => e.fest); },
  26: async P => { for (let i = 0; i < 3; i++) { await P.drueck('ballon'); await schlaf(200); } await schlaf(600); await P.drueck('weiter'); },
  27: async P => { await P.bis(s => s.fertig, 12000); },
  28: async P => { const b = await P.eins('weiter'); await P.tipp(b); await schlaf(250); await P.tipp(b); await schlaf(250); await P.zieh(b, await P.page.evaluate(() => { const e = __knopf.lauf.ents.find(e => e.id === 'loch'); return __knopf.host.global(e.x, e.y); })); await schlaf(500); await P.drueck('weiter', e => e.laune === 'schock'); },
  29: async P => { const s = await P.page.evaluate(() => __knopf.lauf.seile.map(q => ({ x: q.x, s: q.siegfried }))); for (const q of s) if (!q.s) await P.zieh(await P.glob(q.x - 24, 130), await P.glob(q.x + 24, 134), 5); await P.eins('weiter', e => e.laune === 'muede'); await P.drueck('weiter'); },
  30: async P => { for (let r = 0; r < 3; r++) { await P.eins('boss', e => e.d.dran === '1', 12000); await P.bis(s => s.runde === r); const f = await P.page.evaluate(() => __knopf.lauf.folge); for (const k of r === 2 ? [...f].reverse() : f) { await P.tipp((await P.alle('feld'))[k]); await schlaf(230); } if (r < 2) await P.bis(s => s.runde === r + 1); } await P.drueck('boss', e => e.text === 'Weiter'); },
  31: async P => { for (let i = 0; i < 20; i++) { // folgt nur den sichtbaren Spuren
    await schlaf(700); const p = await P.page.evaluate(() => { const l = __knopf.lauf, f = l.ents.filter(e => e.el.style.color).at(-1); return f && __knopf.host.global(f.x, f.y); }); if (p) await P.tipp(p); if ((await P.alle('weiter')).length) break; } await P.drueck('weiter'); },
  32: async P => { for (let i = 0; i < 3; i++) { await P.drueck('antwort-gut'); await schlaf(150); } await schlaf(400); await P.drueck('weiter', e => e.text === 'DRÜCK MICH!'); },
  33: async P => { await P.drueck('magnet'); await schlaf(280); const m = await P.eins('magnet'); await P.runter(m); let p = { ...m }; for (let i = 0; i < 500; i++) { const b = await P.eins('weiter'); if (b.laune === 'schock' || b.laune === 'muede') break; const z = { x: b.x + 45 * b.k, y: b.y + 150 * b.k }; p = { x: p.x + Math.max(-9, Math.min(9, z.x - p.x)), y: p.y + Math.max(-9, Math.min(9, z.y - p.y)) }; await P.nach(p); await schlaf(16); } await P.hoch(); await P.drueck('weiter', e => e.laune === 'muede'); },
  34: async P => { for (let i = 0; i < 50; i++) { const e = (await P.alle('eis'))[0]; if (!e) break; await P.tipp(e); await schlaf(150); } await P.drueck('weiter'); },
  35: P => P.drueck('weiter'),
  36: async P => { if ((await P.alle('weiter')).length) await P.drueck('weiter'); await schlaf(900); const r = await P.page.locator('#stage .guck').boundingBox(); await P.tipp({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); },
  37: async P => { for (let i = 0; i < 30; i++) { const b = await P.eins('weiter'); if (b.text && !(await P.alle('griff'))[0].fest) break; await P.eins('weiter', e => e.d.stark === '0'); const g = await P.eins('griff'); await P.zieh(g, { x: g.x, y: g.y + 130 * g.k }, 8); await schlaf(170); } await schlaf(400); await P.drueck('weiter'); },
  38: async P => { const r = await P.page.locator('#uhr').boundingBox(); await P.tipp({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); await schlaf(850); await P.drueck('weiter'); },
  39: async P => { const s = await P.eins('stecker'); await P.zieh(s, { x: s.x - 110 * s.k, y: s.y }); await schlaf(200); await P.drueck('weiter'); },
  40: async P => {
    for (let i = 0; i < 400 && (await P.stand()).teil !== 2; i++) { const p = (await P.alle('pflaster')).find(e => e.fest && e.s > .8); if (p) await P.tipp(p); await schlaf(60); }
    await P.eins('boss', e => e.d.id === 'boss'); await schlaf(900); await spucke(P, 'weiter'); await P.bis(s => s.teil === 3 && !s.zu); await schlaf(400);
    await reib(P, 'weiter', e => e.laune === 'liebe'); await P.drueck('weiter', e => e.laune === 'liebe'); },
};
