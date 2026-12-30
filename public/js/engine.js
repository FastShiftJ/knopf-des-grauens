// Kleine Engine: Figuren, Animationen, Eingabe. Ein „Lauf“ ist ein einzelner Versuch in einem Level.
import { MUND, ART } from './art.js';
import { klang } from './ton.js';
import { konfetti } from './konfetti.js';

export const zufall = (a, b) => a + Math.random() * (b - a);
export const wahl = a => a[Math.floor(Math.random() * a.length)];
export const mischen = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
export const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const KURVE = {
  lin: t => t, rein: t => t * t, raus: t => 1 - (1 - t) ** 3, beide: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  zurueck: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  huepf: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
const SPIEL = {
  huepf: [[{ transform: 'none' }, { transform: 'scale(1.12,.8)' }, { transform: 'translateY(-34%) scale(.92,1.12)' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], 420],
  quetsch: [[{ transform: 'none' }, { transform: 'scale(1.16,.78)' }, { transform: 'scale(.94,1.1)' }, { transform: 'none' }], 300],
  nein: [[{ transform: 'none' }, { transform: 'translateX(-9%)' }, { transform: 'translateX(8%)' }, { transform: 'translateX(-5%)' }, { transform: 'none' }], 320],
  zitter: [[{ transform: 'none' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], 260],
  lachen: [[{ transform: 'none' }, { transform: 'translateY(-7%) rotate(-2deg)' }, { transform: 'none' }, { transform: 'translateY(-7%) rotate(2deg)' }, { transform: 'none' }], 300],
};

export class Ent {
  constructor(g, o) {
    Object.assign(this, { x: 0, y: 0, w: 80, h: 80, rot: 0, s: 1, sx: 1, sy: 1, op: 1, z: 10, pad: 6, fest: true, zieh: false, frei: false }, o);
    this.g = g;
    const e = this.el = document.createElement('div');
    e.className = 'ent auf ' + (o.cls || '');
    e.dataset.id = o.id || '';
    this.in = document.createElement('div'); this.in.className = 'in';
    if (o.html) this.in.innerHTML = o.html;
    e.append(this.in);
    e.style.width = this.w + 'px'; e.style.height = this.h + 'px';
    g.stage.append(e); g.ents.push(this); this.malen();
  }
  malen() {
    const t = `translate(${(this.x - this.w / 2).toFixed(1)}px,${(this.y - this.h / 2).toFixed(1)}px) rotate(${this.rot.toFixed(1)}deg) scale(${(this.s * this.sx).toFixed(3)},${(this.s * this.sy).toFixed(3)})`;
    if (t !== this._t) this.el.style.transform = this._t = t;
    if (this.op !== this._o) this.el.style.opacity = this._o = this.op;
    if (this.z !== this._z) this.el.style.zIndex = this._z = this.z;
  }
  trifft(p, plus = 0) {
    // Mindestens 40 px Trefferfläche, auch wenn etwas winzig aussieht
    const r = -this.rot * Math.PI / 180, dx = p.x - this.x, dy = p.y - this.y;
    const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
    const hw = Math.max(20, this.w * this.s * this.sx / 2 + this.pad) + plus, hh = Math.max(20, this.h * this.s * this.sy / 2 + this.pad) + plus;
    return Math.abs(lx) <= hw && Math.abs(ly) <= hh;
  }
  // Liegt der Punkt auf einem Unterelement (z. B. einem Wort im Text)?
  teil(sel, p, pad = 6) {
    for (const n of this.el.querySelectorAll(sel)) for (const r of n.getClientRects()) {
      const a = this.g.lokal(r.left, r.top), b = this.g.lokal(r.right, r.bottom);
      if (p.x >= a.x - pad && p.x <= b.x + pad && p.y >= a.y - pad && p.y <= b.y + pad) return n;
    }
    return null;
  }
  zu(ziel, ms, kurve) { return this.g.tween(this, ziel, ms, kurve); }
  spiel(name) { const [k, d] = SPIEL[name]; this.in.animate(k, { duration: d, easing: 'ease-out' }); return this; }
  weg() { if (this.tot) return; this.tot = true; this.el.remove(); const i = this.g.ents.indexOf(this); if (i >= 0) this.g.ents.splice(i, 1); if (this.blase) this.g.blaseWeg(this); }
  groesse(w, h) { this.w = w; this.h = h; this.el.style.width = w + 'px'; this.el.style.height = h + 'px'; }
}

const FARBE = {
  rot: ['#FF2E55', '#B00E3C', '#fff'], weiss: ['#fff', '#CFC6DC', '#2A0B36'], blau: ['#2D6BFF', '#1B47B8', '#fff'], gruen: ['#35C75A', '#1F8F3D', '#2A0B36'],
  orange: ['#FF8A1F', '#C9500A', '#2A0B36'], gelb: ['#FFC21A', '#D18F00', '#2A0B36'], tuerkis: ['#12C4AC', '#0A8A79', '#2A0B36'], lila: ['#8E4DFF', '#6526C9', '#fff'], grau: ['#A79DB8', '#7D7292', '#2A0B36'], dunkel: ['#D10F3D', '#6E0628', '#fff'],
};
export const gesicht = `<div class="bein"></div><div class="bein"></div><div class="body"><span class="label"></span><svg class="mund" viewBox="0 0 56 24"></svg></div><div class="augen"><span class="braue"></span><span class="braue r"></span><div class="auge"><i></i><b></b><u></u></div><div class="auge"><i></i><b></b><u></u></div></div><div class="extra"></div>`;

export class Btn extends Ent {
  constructor(g, o) {
    super(g, { w: 190, h: 84, laune: 'frech', farbe: 'rot', ...o, cls: 'btn ' + (o.cls || ''), html: gesicht });
    this.u = this.h / 84;
    const f = FARBE[this.farbe];
    this.el.style.cssText += `--u:${this.u}px;--fs:${o.fs || 27 * this.u}px;--c:${f[0]};--cs:${f[1]};--ct:${f[2]}`;
    if (o.stumm) this.el.classList.add('stumm');
    this.lab = this.el.querySelector('.label'); this.mundEl = this.el.querySelector('.mund'); this.aug = this.el.querySelector('.augen');
    this.pup = this.el.querySelectorAll('.auge i'); this.extra = this.el.querySelector('.extra');
    this.text = o.label || ''; this.gemuet = this.laune; this._bl = zufall(1, 5);
    this.zeigLaune(this.gemuet);
  }
  set text(t) { this._text = t; this.lab.textContent = t; }
  get text() { return this._text; }
  mag(l) { this.gemuet = l; this._kurz = 0; this.zeigLaune(l); return this; }
  kurz(l, s = .7) { this._kurz = s; this.zeigLaune(l); return this; }
  zeigLaune(l, mund) {
    if (l === this._l && !mund) return;
    if (this._l) this.el.classList.remove('m-' + this._l);
    this._l = l; this.el.classList.add('m-' + l); this.el.dataset.laune = l; this.mundEl.innerHTML = MUND[mund || l] || MUND.neutral;
  }
  mund(m) { this.mundEl.innerHTML = MUND[m]; }
  druck(ms = 130) { this.el.classList.add('gedrueckt'); if (ms) setTimeout(() => this.el.classList.remove('gedrueckt'), ms); return this; }
  rennt(an) { this.el.classList.toggle('rennt', an); return this; }
  dazu(art, css) { const d = document.createElement('div'); d.innerHTML = art; d.style.cssText = css; this.extra.append(d); return d; }
  schau(p, dt) {
    if (this._kurz > 0 && (this._kurz -= dt) <= 0) this.zeigLaune(this.gemuet);
    if ((this._bl -= dt) < 0) { this._bl = zufall(1.8, 6); this.aug.classList.add('blinz'); setTimeout(() => this.aug.classList.remove('blinz'), 130); }
    const dx = p.x - this.x, dy = p.y - (this.y - this.h * .4 * this.s), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60), w = -this.rot * Math.PI / 180;
    const a = dx / d * k, b = dy / d * k, px = a * Math.cos(w) - b * Math.sin(w), py = a * Math.sin(w) + b * Math.cos(w);
    if (Math.abs(px - (this._px ?? 9)) + Math.abs(py - (this._py ?? 9)) > .06) { this._px = px; this._py = py; this.aug.style.setProperty('--px', px.toFixed(2)); this.aug.style.setProperty('--py', py.toFixed(2)); }
  }
}

export class Lauf {
  constructor(host, level, mem) {
    Object.assign(this, { host, level, mem, stage: host.stage, W: host.W, H: host.H, ents: [], uhren: [], takte: [], tweens: [], blasen: [], enden: [], t: 0, ptr: { x: host.W / 2, y: host.H / 2 }, zu: false, gedrueckt: false, freiTippen: false });
    this.mx = this.W / 2; this.my = this.H / 2; this.schmal = this.W < 520;
    this.stage.textContent = '';
    level.los(this);
  }
  lokal(cx, cy) { return this.host.lokal(cx, cy); }
  btn(o) { const b = new Btn(this, o); this.haupt ||= b; return b; }
  ding(o) { return new Ent(this, { ...o, html: o.art ? ART[o.art] : o.html }); }
  schild(text, y, o = {}) { const e = new Ent(this, { x: this.mx, y, w: Math.min(520, this.W - 32), h: 60, z: 2, fest: false, id: 'schild', ...o, cls: 'schild ' + (o.gross ? 'gross' : ''), html: '<span></span>' }); e.setz = t => { e.in.style.cssText = 'display:grid;place-items:center'; e.in.firstChild.textContent = t; }; e.setz(text); return e; }
  svg(z = 5) { const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); d.setAttribute('class', 'svgl'); d.style.zIndex = z; this.stage.append(d); return d; }
  hp(name, max) {
    const d = document.createElement('div'); d.className = 'hp'; d.innerHTML = `<span></span><div>${'<i></i>'.repeat(max)}</div>`; d.firstChild.textContent = name; this.stage.append(d);
    return { n: max, setz(n) { this.n = n; d.querySelectorAll('i').forEach((e, i) => e.classList.toggle('weg', i >= n)); }, minus() { this.setz(this.n - 1); return this.n; }, weg() { d.remove(); }, name(t) { d.firstChild.textContent = t; } };
  }
  // Zeit
  nach(s, fn) { const u = { t: s, fn }; this.uhren.push(u); return u; }
  jede(s, fn) { const u = { t: s, fn, wieder: s }; this.uhren.push(u); return u; }
  stopp(u) { const i = this.uhren.indexOf(u); if (i >= 0) this.uhren.splice(i, 1); }
  warte(s) { return new Promise(r => this.nach(s, r)); }
  takt(fn) { this.takte.push(fn); return fn; }
  tween(o, ziel, ms, kurve = 'raus') {
    this.tweens = this.tweens.filter(w => !(w.o === o && Object.keys(ziel).some(k => k in w.b)));
    const a = {}; for (const k in ziel) a[k] = o[k];
    return new Promise(r => this.tweens.push({ o, a, b: ziel, t: 0, d: ms / 1000, k: KURVE[kurve], r }));
  }
  halt(o) { this.tweens = this.tweens.filter(w => w.o !== o); }
  bild(dt) {
    if (this.ende) return;
    this.t += dt;
    for (const w of [...this.tweens]) {
      w.t += dt; const p = Math.min(1, w.t / w.d), k = w.k(p);
      for (const n in w.b) w.o[n] = w.a[n] + (w.b[n] - w.a[n]) * k;
      if (p === 1) { this.tweens = this.tweens.filter(v => v !== w); w.r(); }
    }
    if (!this.zu) {
      for (const f of [...this.takte]) if (!this.zu) f(dt, this.t);
      for (const u of [...this.uhren]) if (!this.zu && this.uhren.includes(u) && (u.t -= dt) <= 0) { if (u.wieder) u.t += u.wieder; else this.stopp(u); u.fn(); }
    }
    for (const e of this.ents) { if (e.schau) e.schau(this.ptr, dt); e.malen(); }
    for (const b of [...this.blasen]) { if ((b.t -= dt) <= 0) this.blaseWeg(b.ent); else this.blaseHin(b); }
  }
  // Sprechblasen
  sag(ent, text, dauer) {
    this.blaseWeg(ent);
    const el = document.createElement('div'), sp = document.createElement('span');
    el.className = 'blase'; el.style.maxWidth = Math.min(250, this.W - 24) + 'px'; sp.textContent = text; el.append(sp); this.stage.append(el);
    const b = { ent, el, t: dauer || 1.1 + text.length * .045, w: el.offsetWidth, h: el.offsetHeight };
    ent.blase = b; this.blasen.push(b); this.blaseHin(b); klang('rede', text, ent.boss);
  }
  blaseHin(b) {
    const e = b.ent, u = e.u ? 24 * e.u * e.s : 0, x = klemme(e.x, b.w / 2 + 8, this.W - b.w / 2 - 8);
    let y = e.y - e.h * e.s * e.sy / 2 - u - b.h - 12, unten = false;
    if (y < 4) { y = e.y + e.h * e.s / 2 + 26; unten = true; }
    y = klemme(y, 4, this.H - b.h - 4);
    b.el.classList.toggle('unten', unten);
    b.el.style.transform = `translate(${(x - b.w / 2).toFixed(1)}px,${y.toFixed(1)}px)`;
    b.el.style.setProperty('--sp', klemme(e.x - x, -b.w / 2 + 22, b.w / 2 - 22).toFixed(0) + 'px');
  }
  blaseWeg(ent) { const b = ent.blase; if (!b) return; ent.blase = null; b.el.remove(); this.blasen = this.blasen.filter(c => c !== b); }
  // Ausgang
  patzer(text) { if (this.zu) return; klang('daneben'); if (this.haupt && !this.haupt.tot) { this.haupt.spiel('nein'); } this.host.patzer(text, false); }
  fehler(text) {
    if (this.zu) return; this.zu = true; klang('falsch');
    if (this.haupt && !this.haupt.tot) { this.haupt.mag('lacht').spiel('lachen'); }
    this.host.patzer(text, true);
  }
  sieg(ent = this.haupt) {
    if (this.zu) return; this.zu = true;
    ent.rennt?.(false); ent.druck?.(0); ent.mag?.('schock'); klang('tipp'); klang('sieg');
    for (const b of [...this.blasen]) this.blaseWeg(b.ent);
    const p = this.host.global(ent.x, ent.y); konfetti(p.x, p.y, this.level.boss ? 200 : 100);
    this.host.gewonnen();
  }
  funken(x, y, n = 24) { const p = this.host.global(x, y); konfetti(p.x, p.y, n, .6); }
  // Eingabe: alles läuft über Zeiger-Ereignisse, also Maus, Finger und Stift gleich.
  finde(p) {
    const s = this.ents.filter(e => e.fest && e.op > .05).sort((a, b) => b.z - a.z || this.ents.indexOf(b) - this.ents.indexOf(a));
    return s.find(e => e.trifft(p));
  }
  runter(p, ev) {
    if (this.zu) return;
    if (this.karte) p = this.karte(p);
    this.ptr = p; this.gedrueckt = true; this.start = p; this.weit = 0;
    if (this.vorher?.(p, ev)) return;
    const e = this.finde(p); this.akt = e;
    if (!e) { if (this.leer) this.leer(p); else if (!this.freiTippen) this.patzer(); return; }
    if (e.zieh) { this.halt(e); e.gx = e.x - p.x; e.gy = e.y - p.y; e.z0 = e.z; e.wirdGezogen = true; if (e.hoch !== false) e.z = 90; e.beiGriff?.(p); }
    else if (!e.spaet) e.beiTipp?.(p);
    if (!this.zu) e.beiRunter?.(p);
  }
  bewegt(p, ev) {
    if (this.zu) return;
    if (this.karte) p = this.karte(p);
    const vor = this.ptr; this.ptr = p;
    if (this.gedrueckt) this.weit += abstand(vor, p);
    const e = this.akt;
    if (e?.zieh && this.gedrueckt && !e.tot && e.wirdGezogen) {
      if (e.zieh !== 'y') e.x = klemme(p.x + e.gx, 0, this.W);
      if (e.zieh !== 'x') e.y = klemme(p.y + e.gy, 0, this.H);
      e.beiZug?.(p, { x: p.x - vor.x, y: p.y - vor.y });
    }
    if (!this.zu) this.beiWeg?.(p, vor, ev);
  }
  hoch(p, abbruch) {
    this.gedrueckt = false; const e = this.akt; this.akt = null;
    if (this.zu) return;
    if (e && !e.tot) {
      if (e.zieh && e.wirdGezogen) { e.wirdGezogen = false; if (e.hoch !== false) e.z = e.z0; if (this.weit < 12 && !abbruch) e.beiTipp?.(this.ptr); else e.beiAblage?.(this.ptr); }
      else if (e.spaet && this.weit < 14 && !abbruch) e.beiTipp?.(this.ptr);
      if (!this.zu) e.beiHoch?.(this.ptr);
    }
    if (!this.zu) this.beiHoch?.(this.ptr);
  }
  schluss() { this.ende = true; this.zu = true; this.enden.forEach(f => f()); this.uhren = []; this.takte = []; this.tweens = []; this.blasen = []; }
}
