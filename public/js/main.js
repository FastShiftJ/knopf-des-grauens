import { Btn, Lauf, wahl, mischen } from './engine.js';
import { ICON, stern } from './art.js';
import { klang, tonBereit } from './ton.js';
import { konfetti } from './konfetti.js';
import { speicher } from './speicher.js';
import { karteHTML, KAPITEL } from './karte.js';
import kap1 from './level/kapitel1.js';
import kap2 from './level/kapitel2.js';
import kap3 from './level/kapitel3.js';
import kap4 from './level/kapitel4.js';

const $ = id => document.getElementById(id);
const LEVEL = [...kap1, ...kap2, ...kap3, ...kap4], MAX = LEVEL.length;
const TIPP_NACH = 3;

/* ---------- Bühne ---------- */
const feld = $('feld'), stage = $('stage');
const host = {
  stage, W: 360, H: 520, k: 1,
  messen(neu) {
    const a = feld.clientWidth, b = feld.clientHeight;
    if (!a || !b) return;
    if (neu) {
      let k = Math.min(1.35, a / 560, b / 620);
      if (k < 1) k = Math.min(1, a / 340, b / 470);
      this.W = Math.round(Math.min(900, a / k)); this.H = Math.round(Math.min(760, b / k)); this.k = k;
    } else this.k = Math.min(a / this.W, b / this.H, 1.35);
    this.ox = (a - this.W * this.k) / 2; this.oy = (b - this.H * this.k) / 2;
    stage.style.cssText = `width:${this.W}px;height:${this.H}px;left:${this.ox}px;top:${this.oy}px;transform:scale(${this.k})`;
  },
  lokal(cx, cy) { const r = feld.getBoundingClientRect(); return { x: (cx - r.left - this.ox) / this.k, y: (cy - r.top - this.oy) / this.k }; },
  global(x, y) { const r = feld.getBoundingClientRect(); return { x: r.left + this.ox + x * this.k, y: r.top + this.oy + y * this.k }; },
  uhr: $('uhr'),
  patzer(text, hart) {
    sp.fehler++; hud();
    sag(text || naechsterSpruch());
    if (hart) {
      stage.classList.remove('wackel'); void stage.offsetWidth; stage.classList.add('wackel');
      const s = sp; setTimeout(() => { if (s === sp && !sp.fertig) versuch(); }, 650); // in unter einer Sekunde weiter
    }
    if (sp.fehler >= TIPP_NACH) tippAn(1900);
  },
  nochmal() { if (!sp || sp.fertig) return; versuch(); if ($('komm').classList.contains('tipp')) zeigTipp(); }, // nächste Runde im selben Level, ohne Fehler
  gewonnen() {
    sp.fertig = true;
    const l = sp.level, s = sp, z = Math.round(sp.zeit * 10) / 10;
    const sterne = sp.fehler === 0 && z <= l.ziel ? 3 : sp.fehler <= 3 ? 2 : 1;
    speicher.geschafft(sp.nr, sterne, z, sp.fehler); hud();
    document.querySelector('.ringe').classList.add('puls');
    setTimeout(() => { document.querySelector('.ringe').classList.remove('puls'); if (s === sp) ergebnis(sterne, z); }, 850);
  },
};

/* ---------- Spielzustand ---------- */
let sp = null, lauf = null;
function starte(nr) {
  const level = LEVEL[nr - 1];
  sp = { nr, level, fehler: 0, zeit: 0, fertig: false, mem: {}, tipp: false, sprueche: mischen(level.fehler || []), allg: mischen(ALLGEMEIN) };
  document.body.dataset.welt = Math.ceil(nr / 10);
  $('h-nr').textContent = level.boss ? `Boss ${nr / 10}` : `Level ${nr}`; $('h-name').textContent = level.name;
  $('ergebnis').hidden = true; $('komm').classList.remove('tipp');
  sag(level.start); hud(); versuch();
}
function versuch() {
  lauf?.schluss(); host.messen(true); stage.classList.remove('wackel');
  lauf = new Lauf(host, sp.level, sp.mem);
}
function hud() { $('h-m').textContent = sp.fehler; $('h-z').textContent = sp.zeit.toFixed(1).replace('.', ','); }

/* ---------- Kommentare und Tipp ---------- */
const ALLGEMEIN = ['Daneben ist auch vorbei.', 'Das war Luft. Die kann nichts dafür.', 'Soll ich dir eine Brille bestellen?', 'Knapp! Also, für deine Verhältnisse.', 'Ich notier das mal unter „Versuch“.', 'Klick doch woanders. Zum Beispiel morgen.', 'Dein Finger und du, ihr solltet reden.', 'Mutig. Falsch, aber mutig.', 'Das hat nicht mal gekitzelt.', 'Meine Oma drückt besser. Und die ist ein Reißverschluss.', 'Fehlklick des Tages! Bisher.', 'Ich hab’s gesehen. Alle haben’s gesehen.', 'War das Absicht? Sag ja, das wäre netter.', 'Du drückst wie ein Toaster.', 'Oh. Du meintest das ernst.', 'Ich würde helfen, aber ich will nicht.', 'Klick, klick, nix.', 'Üben hilft. Dir vielleicht auch.', 'Wieder ein Pixel für immer beleidigt.', 'So wird das nichts mit uns.'];
function naechsterSpruch() { if (sp.sprueche.length) return sp.sprueche.shift(); if (!sp.allg.length) sp.allg = mischen(ALLGEMEIN); return sp.allg.shift(); }
let kUhr = 0;
function sag(text) {
  clearTimeout(kUhr); $('komm').classList.remove('tipp'); $('k-text').textContent = text;
  mini.kurz(wahl(['lacht', 'frech', 'froh']), 1.2); mini.spiel('quetsch');
  if (sp?.tipp) kUhr = setTimeout(zeigTipp, 1900);
}
function tippAn(ms) { if (sp.tipp) return; sp.tipp = true; clearTimeout(kUhr); kUhr = setTimeout(zeigTipp, ms); }
function zeigTipp() { if (!sp || sp.fertig) return; $('komm').classList.add('tipp'); const t = sp.level.tipp; $('k-text').textContent = 'Tipp: ' + (Array.isArray(t) ? t[(sp.mem.teil || 1) - 1] : t); }

/* ---------- Ergebnis ---------- */
const LOB = { 3: 'Makellos!', 2: 'Geschafft!', 1: 'Endlich!' };
function ergebnis(sterne, zeit) {
  const l = sp.level, d = $('ergebnis'), letzt = sp.nr === MAX;
  d.innerHTML = karteHTML({ titel: LOB[sterne], sterne, zeit, fehler: sp.fehler, spruch: l.sieg, regel: `3 Sterne: kein Fehlklick, höchstens ${l.ziel} Sekunden`, weiter: letzt ? 'Zum Abspann' : 'Nächstes Level' });
  d.hidden = false;
  for (let i = 0; i < sterne; i++) setTimeout(() => klang('stern', i), 200 + i * 200);
  const nr = sp.nr;
  d.querySelector('[data-k=weiter]').onclick = () => { klang('tipp'); letzt ? geh('ende', true) : geh('level-' + (nr + 1), true); };
  d.querySelector('[data-k=nochmal]').onclick = () => { klang('tipp'); starte(nr); };
  d.querySelector('[data-k=auswahl]').onclick = () => { klang('tipp'); geh('auswahl'); };
  d.querySelector('[data-k=weiter]').focus({ preventScroll: true });
}

/* ---------- Seiten. Die Zurück-Taste funktioniert ganz normal über die Adresse. ---------- */
function geh(ziel, ersetzen) {
  if (location.hash === '#' + ziel || (!ziel && !location.hash)) return zeige();
  if (ersetzen) { history.replaceState(null, '', '#' + ziel); zeige(); } else location.hash = ziel;
}
function zeige() {
  const h = location.hash.slice(1), m = /^level-(\d+)$/.exec(h);
  lauf?.schluss(); lauf = null; sp = null; clearTimeout(kUhr); stage.textContent = '';
  let s = 'titel';
  if (m && +m[1] >= 1 && +m[1] <= MAX) { if (speicher.offen(+m[1])) s = 'spiel'; else s = 'auswahl'; }
  else if (h === 'auswahl') s = 'auswahl';
  else if (h === 'ende' && speicher.level(MAX)) s = 'ende';
  for (const id of ['titel', 'auswahl', 'spiel', 'ende']) $(id).hidden = id !== s;
  if (s === 'spiel') starte(+m[1]);
  if (s === 'titel') titel();
  if (s === 'auswahl') auswahl();
  if (s === 'ende') ende();
}
addEventListener('hashchange', zeige);

let titelBtn, endeBtn;
const mini = new Btn({ stage: $('k-kopf'), ents: [] }, { w: 58, h: 34, x: 29, y: 17, stumm: false, laune: 'frech' });
$('k-kopf').insertAdjacentHTML('beforeend', ICON.lampe);
function gross(ziel, label, los) {
  ziel.textContent = '';
  const w = ziel.clientWidth, h = ziel.clientHeight, b = new Btn({ stage: ziel, ents: [] }, { w, h, x: w / 2, y: h / 2, label, fs: h * .33 });
  b.el.setAttribute('role', 'button'); b.el.tabIndex = 0; b.el.setAttribute('aria-label', label); b.el.style.cursor = 'pointer';
  const tun = () => { tonBereit(); b.druck(0).mag('schock'); klang('plopp'); setTimeout(los, 230); };
  b.el.onclick = tun; b.el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tun(); } };
  return b;
}
function titel() {
  document.body.dataset.welt = 1;
  const n = speicher.naechstes(MAX), neu = n === 1;
  titelBtn = gross($('titel-knopf'), 'Weiter', () => geh(n ? 'level-' + n : 'auswahl'));
  $('titel-spruch').textContent = neu ? 'Du musst nur auf „Weiter“ drücken. Viel Glück.' : n ? `Ach, du schon wieder. Level ${n} wartet.` : 'Alle 40 geschafft. Und trotzdem bist du hier. Süß.';
}
function auswahl() {
  document.body.dataset.welt = 1;
  $('a-sterne').innerHTML = stern(true) + `${speicher.sterne()} / ${MAX * 3}`;
  const n = speicher.naechstes(MAX);
  $('a-liste').innerHTML = KAPITEL.map((k, i) => `<h3>Kapitel ${i + 1}: ${k}</h3><div class="gitter">${LEVEL.slice(i * 10, i * 10 + 10).map((l, j) => {
    const nr = i * 10 + j + 1, st = speicher.level(nr), offen = speicher.offen(nr);
    return `<button class="lv ${offen ? '' : 'zu'} ${l.boss ? 'boss' : ''} ${nr === n ? 'neu' : ''}" data-nr="${nr}" ${offen ? '' : 'aria-disabled="true"'} aria-label="${l.boss ? 'Boss, ' : ''}Level ${nr}${offen ? ': ' + l.name : ', gesperrt'}${st ? `, ${st.s} von 3 Sternen` : ''}">${offen ? nr : ICON.schloss}${st ? `<span class="st">${[1, 2, 3].map(s => stern(s <= st.s)).join('')}</span>` : ''}</button>`;
  }).join('')}</div>`).join('');
  resetText();
}
let resetSicher = false;
function resetText() { resetSicher = false; const r = $('a-reset'); r.textContent = 'Fortschritt löschen'; r.classList.remove('gefahr'); }
$('a-reset').onclick = () => {
  if (!resetSicher) { resetSicher = true; $('a-reset').textContent = 'Wirklich alles löschen?'; $('a-reset').classList.add('gefahr'); return; }
  speicher.loeschen(); klang('platsch'); auswahl();
};
$('a-liste').onclick = e => {
  const b = e.target.closest('.lv'); if (!b) return;
  if (b.classList.contains('zu')) { klang('daneben'); b.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); return; }
  klang('plopp'); geh('level-' + b.dataset.nr);
};
function ende() {
  document.body.dataset.welt = 4;
  const a = speicher.alle(), f = a.reduce((s, l) => s + l.m, 0), t = a.reduce((s, l) => s + l.t, 0), st = speicher.sterne();
  $('ende').innerHTML = `<h2>Freunde.<br>Bis auf Weiteres.</h2><div id="ende-knopf"></div>
  <p>Du hast 40 Level lang auf einen Knopf gedrückt, der das nicht wollte. Er findet, das hat Charakter. Er sagt aber nicht, welchen.</p>
  <dl><div><dt>Sterne</dt><dd>${st} / ${MAX * 3}</dd></div><div><dt>Beste Zeiten zusammen</dt><dd>${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}</dd></div><div><dt>Fehlklicks in den besten Läufen</dt><dd>${f}</dd></div></dl>
  <p>${st === MAX * 3 ? 'Alle Sterne. Der Knopf hat Angst vor dir.' : `Es fehlen noch ${MAX * 3 - st} Sterne. Der Knopf hat sie versteckt. Unter sich.`}</p>
  <div class="reihe"><button class="taste" id="e-auswahl">Sterne sammeln</button><button class="taste hell" id="e-titel">Titelbild</button></div>`;
  endeBtn = gross($('ende-knopf'), 'Nochmal?', () => { endeBtn.el.classList.remove('gedrueckt'); endeBtn.mag('liebe').spiel('huepf'); const r = endeBtn.el.getBoundingClientRect(); konfetti(r.x + r.width / 2, r.y, 70); klang('kicher'); });
  endeBtn.mag('liebe');
  $('e-auswahl').onclick = () => geh('auswahl'); $('e-titel').onclick = () => geh('');
  for (let i = 0; i < 4; i++) setTimeout(() => { if (!$('ende').hidden) konfetti(innerWidth * (.2 + .2 * i), innerHeight * .4, 70); }, i * 350);
}

/* ---------- Bedienung ---------- */
$('b-menu').innerHTML = ICON.gitter; $('b-neu').innerHTML = ICON.neu; $('a-zurueck').innerHTML = ICON.links;
$('b-menu').onclick = () => { klang('tipp'); geh('auswahl'); };
$('b-neu').onclick = () => { klang('husch'); if (sp) starte(sp.nr); };
$('a-zurueck').onclick = () => { klang('tipp'); geh(''); };
$('t-auswahl').onclick = () => { klang('tipp'); geh('auswahl'); };
function tonKnopf() { document.querySelectorAll('.b-ton').forEach(b => { b.innerHTML = speicher.ton ? ICON.tonAn : ICON.tonAus; b.setAttribute('aria-pressed', speicher.ton); }); }
document.querySelectorAll('.b-ton').forEach(b => b.onclick = () => { speicher.ton = !speicher.ton; tonKnopf(); if (speicher.ton) { tonBereit(); klang('plopp'); } });
tonKnopf();

let zeiger = null;
feld.addEventListener('pointerdown', e => {
  if (zeiger !== null || !lauf || e.button > 0) return;
  e.preventDefault(); zeiger = e.pointerId; try { feld.setPointerCapture(e.pointerId); } catch { /* egal */ }
  lauf.runter(host.lokal(e.clientX, e.clientY), e);
});
feld.addEventListener('pointermove', e => { if (lauf && (zeiger === null || zeiger === e.pointerId)) lauf.bewegt(host.lokal(e.clientX, e.clientY), e); });
const los = ab => e => { if (e.pointerId !== zeiger) return; zeiger = null; lauf?.hoch(null, ab); };
feld.addEventListener('pointerup', los(false)); feld.addEventListener('pointercancel', los(true));
// iOS: kein Lupen-, Zoom- oder Wischverhalten auf dem Spielfeld
for (const t of ['touchstart', 'touchmove']) feld.addEventListener(t, e => e.preventDefault(), { passive: false });
feld.addEventListener('contextmenu', e => e.preventDefault()); feld.addEventListener('dragstart', e => e.preventDefault());

addEventListener('keydown', e => $('ergebnis').classList.toggle('tab', e.key === 'Tab'));

let gUhr = 0;
addEventListener('resize', () => {
  clearTimeout(gUhr);
  if (!$('titel').hidden) { gUhr = setTimeout(() => { if (!$('titel').hidden) titel(); }, 150); return; }
  if (!lauf) return;
  const vor = host.W / host.H; host.messen(false);
  // Gerät gedreht: Versuch neu aufbauen, ohne Fehler zu zählen
  gUhr = setTimeout(() => { if (sp && !sp.fertig && Math.abs(feld.clientWidth / feld.clientHeight / vor - 1) > .25) versuch(); }, 200);
});

/* ---------- Takt ---------- */
let vor = performance.now();
const maus = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointermove', e => { maus.x = e.clientX; maus.y = e.clientY; });
addEventListener('pointerdown', e => { maus.x = e.clientX; maus.y = e.clientY; });
function guck(b, dt) { if (!b?.el.isConnected || b.el.closest('[hidden]')) return; const r = b.el.parentNode.getBoundingClientRect(); b.schau({ x: maus.x - r.left, y: maus.y - r.top }, dt); b.malen(); }
function takt(jetzt) {
  const dt = Math.min(.05, (jetzt - vor) / 1000); vor = jetzt;
  if (lauf && !document.hidden) {
    lauf.bild(dt);
    if (sp && !sp.fertig) { sp.zeit += dt; $('h-z').textContent = sp.zeit.toFixed(1).replace('.', ','); if (sp.zeit > (sp.level.boss ? 60 : 25)) tippAn(0); }
  }
  guck(titelBtn, dt); guck(endeBtn, dt); guck(mini, dt);
  requestAnimationFrame(takt);
}
requestAnimationFrame(takt);

// Für die automatischen Tests
window.__knopf = { get lauf() { return lauf; }, get sp() { return sp; }, host, LEVEL };
(document.fonts?.ready || Promise.resolve()).then(zeige, zeige);
