// Alle Geräusche werden live erzeugt, es gibt keine Tondateien.
import { speicher } from './speicher.js';
let ctx, aus, rausch;

function start() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch { return false; }
    aus = ctx.createGain(); aus.gain.value = .32;
    const k = ctx.createDynamicsCompressor();
    aus.connect(k); k.connect(ctx.destination);
    rausch = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const b = rausch.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
}
// Browser erlauben Ton erst nach der ersten Berührung.
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, () => speicher.ton && start(), true);

function ton(f, f2, dauer, { typ = 'sine', v = .5, ab = 0, vib = 0 } = {}) {
  const t = ctx.currentTime + ab, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dauer);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = f * .08; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dauer); }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + .008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(aus); o.start(t); o.stop(t + dauer + .02);
}
function wind(dauer, f, f2, { v = .4, ab = 0, q = 1, art = 'bandpass' } = {}) {
  const t = ctx.currentTime + ab, q0 = ctx.createBufferSource(), fi = ctx.createBiquadFilter(), g = ctx.createGain();
  q0.buffer = rausch; q0.loop = true; fi.type = art; fi.Q.value = q;
  fi.frequency.setValueAtTime(f, t); fi.frequency.exponentialRampToValueAtTime(f2, t + dauer);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  q0.connect(fi); fi.connect(g); g.connect(aus); q0.start(t, Math.random() * .5); q0.stop(t + dauer);
}
const NOTEN = [392, 494, 587, 784];
const K = {
  tipp: () => ton(520, 260, .07, { typ: 'triangle', v: .4 }),
  plopp: () => ton(260, 900, .09, { v: .5 }),
  boing: () => { ton(180, 520, .13, { typ: 'triangle', v: .6 }); ton(520, 200, .22, { typ: 'triangle', v: .4, ab: .1, vib: 24 }); },
  husch: () => wind(.2, 700, 3200, { v: .5 }),
  quiek: () => ton(900, 1700, .12, { typ: 'triangle', v: .35, vib: 40 }),
  daneben: () => { ton(240, 150, .13, { typ: 'square', v: .18 }); ton(190, 110, .16, { typ: 'square', v: .18, ab: .1 }); },
  falsch: () => { [311, 277, 247].forEach((f, i) => ton(f, f * .96, .15, { typ: 'sawtooth', v: .2, ab: i * .13 })); ton(220, 130, .3, { typ: 'sawtooth', v: .22, ab: .39, vib: 9 }); },
  sieg: () => { [523, 659, 784, 1047].forEach((f, i) => { ton(f, f, .16, { typ: 'triangle', v: .45, ab: i * .08 }); ton(f * 2, f * 2, .1, { v: .15, ab: i * .08 }); }); ton(1319, 1319, .4, { typ: 'triangle', v: .4, ab: .34 }); },
  stern: i => { const f = [784, 988, 1319][i] || 784; ton(f, f, .3, { typ: 'triangle', v: .4 }); ton(f * 1.5, f * 1.5, .25, { v: .2, ab: .05 }); },
  klingel: () => { for (let i = 0; i < 6; i++) ton(i % 2 ? 1800 : 2200, i % 2 ? 1800 : 2200, .05, { typ: 'square', v: .16, ab: i * .045 }); },
  schnarch: () => { wind(.8, 160, 420, { v: .9, q: 4 }); ton(70, 95, .8, { typ: 'sawtooth', v: .3, vib: 22 }); },
  mampf: () => { for (let i = 0; i < 3; i++) wind(.08, 1400, 600, { v: .7, ab: i * .11 }); },
  knack: () => { wind(.06, 3000, 900, { v: .7 }); ton(1500, 500, .05, { typ: 'square', v: .15 }); },
  klirr: () => { for (let i = 0; i < 7; i++) ton(1800 + Math.random() * 2600, 1500 + Math.random() * 1500, .2, { v: .16, ab: Math.random() * .16 }); wind(.25, 5000, 3000, { v: .3 }); },
  platsch: () => { wind(.22, 900, 250, { v: .8 }); ton(300, 90, .16, { v: .4 }); },
  bumm: () => { ton(150, 38, .4, { v: .9 }); wind(.4, 700, 90, { v: .8, art: 'lowpass' }); },
  peng: () => { wind(.09, 2600, 700, { v: .9 }); ton(500, 120, .08, { typ: 'square', v: .3 }); },
  schnipp: () => { wind(.05, 4000, 6500, { v: .5 }); ton(1200, 2000, .05, { v: .25, ab: .03 }); },
  kicher: () => { for (let i = 0; i < 4; i++) ton(620 + i * 40, 880 + i * 30, .08, { typ: 'triangle', v: .35, ab: i * .09 }); },
  heul: () => ton(620, 340, .5, { typ: 'triangle', v: .35, vib: 7 }),
  strom: () => { for (let i = 0; i < 5; i++) ton(90 + Math.random() * 1500, 60, .05, { typ: 'sawtooth', v: .25, ab: i * .04 }); },
  schuss: () => { wind(.16, 400, 2400, { v: .6 }); ton(200, 700, .12, { typ: 'triangle', v: .4 }); },
  feld: i => { ton(NOTEN[i], NOTEN[i], .3, { typ: 'triangle', v: .5 }); ton(NOTEN[i] * 2, NOTEN[i] * 2, .2, { v: .15 }); },
  // Kauderwelsch-Stimme: ein Piepser pro paar Buchstaben
  rede: (text, tief) => { const n = Math.min(9, Math.ceil(text.length / 5)); for (let i = 0; i < n; i++) { const f = (tief ? 130 : 330) * (1 + ((text.charCodeAt(i * 3 % text.length) * 7) % 10) / 14); ton(f, f * 1.18, .055, { typ: 'square', v: .09, ab: i * .062 }); } },
};
export function klang(name, ...a) {
  if (!speicher.ton || !ctx || ctx.state === 'closed') return;
  try { K[name](...a); } catch { /* Ton ist nie ein Grund für einen Absturz */ }
}
export const tonBereit = () => speicher.ton && start();
