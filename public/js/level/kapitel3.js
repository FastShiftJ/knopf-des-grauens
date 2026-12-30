import { zufall, wahl, mischen, klemme, abstand } from '../engine.js';
import { klang } from '../ton.js';
import { ART, svg } from '../art.js';

const kreuzt = (a, b, c, d) => { const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

export default [
/* 21 */ {
  name: 'Spiegel\u00ADverkehrt', ziel: 9,
  start: 'Links ist jetzt rechts. Rechts ist jetzt auch egal.',
  tipp: 'Deine Hand kommt gespiegelt an. Steht der Knopf links, drück auf gleicher Höhe rechts.',
  sieg: 'Dein Gehirn hat gerade geknackt. Hab’s gehört.',
  fehler: ['Andersrum! Also, das andere Andersrum.', 'Deine Hand war ganz woanders. Peinlich.', 'Spiegel: 1, du: 0.'],
  los(g) {
    let n = 0; const o = [[.24, .3], [.76, .62], [.27, .78]];
    g.karte = p => ({ x: g.W - p.x, y: p.y });
    const s = g.svg(1); s.innerHTML = `<rect x="${g.mx - 7}" y="-200" width="14" height="${g.H + 400}" rx="7" fill="#BFE0FF"/><rect x="${g.mx - 7}" y="-200" width="5" height="${g.H + 400}" fill="#fff"/>`;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.W * o[0][0], y: g.H * o[0][1], w: 134, h: 68, fs: 23, pad: 14 });
    const hand = p => { const h = g.ding({ art: 'hand', x: p.x + 4, y: p.y + 32, w: 60, h: 69, fest: false, z: 50 }); h.zu({ op: 0 }, 900, 'rein').then(() => h.weg()); };
    b.beiTipp = p => { hand(p); n++; if (n === 3) return g.sieg(b); b.druck().kurz('schock'); klang('plopp'); g.funken(b.x, b.y, 10); b.zu({ x: g.W * o[n][0], y: g.H * o[n][1] }, 340, 'zurueck'); g.sag(b, ['Glückstreffer!', 'Und jetzt hier!'][n - 1], 1); };
    g.leer = p => { hand(p); g.patzer(); };
  },
},
/* 22 */ {
  name: 'Nerven aus Draht', ziel: 9,
  start: 'Du darfst mich drücken. Aber halt mich ja nicht FEST.',
  tipp: 'Gedrückt halten, bis der Balken ganz voll ist. Auch wenn er „Geschafft“ behauptet!',
  sieg: 'Dein Finger ist aus Stahl. Meine Nerven nicht.',
  los(g) {
    g.freiTippen = true; let v = 0, haelt = false, s = 0;
    const b = g.btn({ id: 'weiter', label: 'Festhalten', x: g.mx, y: g.my - 10, w: 240, h: 106, fs: 30 });
    const k = g.ding({ cls: 'balken', x: g.mx, y: g.my + 108, w: Math.min(300, g.W - 60), h: 36, fest: false, html: '<i></i>' });
    b.beiRunter = () => { haelt = true; b.druck(0); klang('tipp'); };
    b.beiHoch = () => {
      haelt = false; b.el.classList.remove('gedrueckt'); b.mag('lacht'); b.text = 'Festhalten'; const t = v; v = 0; s = 0; b.rot = 0;
      if (t < .25) g.patzer('Tippen kann jeder. HALTEN!'); else if (t < 2.9) g.patzer('Heiß? War gelogen. Ich bin aus Plastik.'); else if (t < 4.2) g.patzer('„Geschafft“ hab ICH gesagt. Nicht der Balken.'); else g.patzer('So kurz davor! Köstlich.');
    };
    g.takt(dt => {
      k.in.firstChild.style.width = v / 5.4 * 100 + '%';
      if (!haelt) return; v += dt; b.rot = Math.sin(g.t * 34) * Math.min(3.5, v);
      if (s === 0 && v > .8) { s = 1; b.mag('angst'); g.sag(b, 'HEISS! HEISS! LASS LOS!', 1.6); klang('quiek'); }
      if (s === 1 && v > 2.6) { s = 2; b.mag('froh'); b.text = 'Geschafft!'; g.sag(b, 'Super, geschafft! Kannst loslassen!', 1.6); klang('stern', 1); g.funken(b.x, b.y - 40, 12); }
      if (s === 2 && v > 4.1) { s = 3; b.mag('traurig'); b.text = 'Bitte …'; g.sag(b, 'Ich hab Frau und zwei Ösen!', 2); klang('heul'); }
      if (v > 5.4) g.sieg(b);
    });
  },
},
/* 23 */ {
  name: 'Licht aus', ziel: 14,
  start: 'Strom gespart! Such mich doch im Dunkeln.',
  tipp: 'Leuchte mit Maus oder Finger das Feld ab. Drück nur den Knopf, auf dem „Weiter“ steht.',
  sieg: 'Du hast mich geblendet. Körperlich UND seelisch.',
  los(g) {
    g.freiTippen = true; const sp = g.schmal ? 3 : 4, ze = g.schmal ? 4 : 3, cw = g.W / sp, ch = g.H / ze;
    const namen = mischen(['Weiter', 'Abbrechen', 'Hilfe', 'Zurück', 'Werbung', 'Später', 'Nein', 'Vorbei', 'Dunkel', 'Autsch', 'Kein Knopf', 'Mama?']);
    // Nie direkt unter der Startposition der Lampe
    const nah = namen.indexOf('Weiter'), mitte = g.schmal ? [4, 7] : [5, 6]; if (mitte.includes(nah)) [namen[0], namen[nah]] = [namen[nah], namen[0]];
    namen.forEach((n, i) => {
      const e = n === 'Weiter', b = g.btn({ id: e ? 'weiter' : 'falsch', label: n, x: cw * (i % sp + .5) + zufall(-6, 6), y: ch * (Math.floor(i / sp) + .55) + zufall(-8, 8), w: Math.min(140, cw - 14), h: 56, fs: 17, stumm: true, pad: 3, farbe: e ? 'rot' : wahl(['rot', 'orange', 'weiss']), laune: e ? 'angst' : 'neutral' });
      if (e) g.haupt = b;
      b.beiTipp = () => e ? g.sieg(b) : (b.kurz('wut', 1), g.patzer(wahl([`„${n}“ wollte nur schlafen.`, `Du hast „${n}“ geweckt. Prima.`, 'Erst gucken, dann drücken.'])));
    });
    const d = document.createElement('div'); d.className = 'dunkel'; g.stage.append(d);
    const l = { x: g.mx, y: g.my }; g.licht = l;
    const zeig = () => { const x = (l.x + 300).toFixed(0), y = (l.y + 300).toFixed(0); d.style.background = `radial-gradient(circle at ${x}px ${y}px,rgba(255,220,120,.18) 0 60px,rgba(16,4,34,.5) 84px,#10041F 112px)`; }; zeig();
    g.vorher = (p, ev) => { if (ev.pointerType !== 'mouse' && abstand(l, p) > 74) { g.tween(l, { x: p.x, y: p.y }, 120); klang('tipp'); return true; } };
    g.beiWeg = (p, v, ev) => { if (ev.pointerType === 'mouse' || g.gedrueckt) { g.halt(l); l.x = p.x; l.y = p.y; } };
    g.takt(zeig);
    g.enden.push(() => d.remove());
  },
},
/* 24 */ {
  name: 'Scherben\u00ADhaufen', ziel: 14,
  start: 'Vorsicht, zerbrechlich! Wirklich. Nicht drücken.',
  tipp: 'Zieh alle vier Teile an ihren Platz im gestrichelten Rahmen. Dann drück ihn.',
  sieg: 'Links hinten klemmt’s jetzt. Danke auch.',
  los(g) {
    g.freiTippen = true; const W = Math.min(260, g.W - 60), H = W * .44, Y = g.H * .4;
    const b = g.btn({ id: 'ganz', label: 'Weiter', x: g.mx, y: Y, w: W, h: H, fs: H * .32 }); let heil = false, drin = 0;
    b.beiTipp = () => {
      if (heil) return g.sieg(b);
      b.mag('schock'); klang('klirr'); b.fest = false; b.op = 0;
      const u = b.u, r = g.ding({ x: g.mx, y: Y, w: W + 14, h: H + 14, fest: false, z: 1, html: `<svg viewBox="0 0 ${W + 14} ${H + 14}"><rect x="3" y="3" width="${W + 8}" height="${H + 8}" rx="${32 * u}" fill="rgba(42,11,54,.2)" stroke="#fff" stroke-width="5" stroke-dasharray="14 12"/></svg>` });
      const z1 = W * .56, z2 = W * .44, y1 = H * .42, y2 = H * .58, o = -30 * u, un = H + 16 * u, li = -10, re = W + 10;
      const F = [`${li}px ${o}px,${W / 2}px ${o}px,${z1}px ${y1 * .4}px,${W / 2}px ${y1}px,${W * .3}px ${y2}px,${li}px ${y1}px`, `${re}px ${o}px,${W / 2}px ${o}px,${z1}px ${y1 * .4}px,${W / 2}px ${y1}px,${W * .75}px ${y1}px,${re}px ${y2}px`, `${li}px ${un}px,${W / 2}px ${un}px,${z2}px ${H * .8}px,${W / 2}px ${y1}px,${W * .3}px ${y2}px,${li}px ${y1}px`, `${re}px ${un}px,${W / 2}px ${un}px,${z2}px ${H * .8}px,${W / 2}px ${y1}px,${W * .75}px ${y1}px,${re}px ${y2}px`];
      const ziele = mischen([[.24, .74], [.76, .74], [.24, .92], [.76, .92]]);
      F.forEach((f, i) => {
        const cx = i % 2 ? 1 : -1, cy = i > 1 ? 1 : -1, zx = g.mx + cx * W / 4, zy = Y + cy * H / 4;
        const s = g.ding({ id: 'scherbe', x: zx, y: zy, w: W / 2, h: H / 2, zieh: true, z: 20 + i, pad: 6, cls: 'btn m-angst' });
        s.ziel = { x: zx, y: zy }; s.el.classList.remove('auf'); s.el.style.cssText += b.el.style.cssText.replace(/(transform|opacity|z-index|width|height)[^;]*;/g, '');
        const k = b.in.cloneNode(true); k.style.cssText = `position:absolute;width:${W}px;height:${H}px;left:${cx > 0 ? -W / 2 : 0}px;top:${cy > 0 ? -H / 2 : 0}px;right:auto;bottom:auto;animation:none;clip-path:polygon(${f})`; s.in.append(k);
        s.zu({ x: g.W * ziele[i][0], y: g.H * ziele[i][1] - 10, rot: zufall(-24, 24) }, 480, 'zurueck');
        s.beiGriff = () => { s.zu({ rot: 0 }, 150); klang('tipp'); };
        s.beiTipp = () => g.sag(s, 'Zieh mich!', 1);
        s.beiAblage = () => {
          if (abstand(s, s.ziel) > 38) return;
          s.zieh = false; s.fest = false; s.z = 5; s.zu({ ...s.ziel }, 110); klang('schnipp'); drin++;
          if (drin === 4) g.nach(.25, () => { g.ents.filter(e => e.id === 'scherbe').forEach(e => e.weg()); r.weg(); heil = true; b.op = 1; b.fest = true; b.id = b.el.dataset.id = 'weiter'; b.mag('muede').spiel('quetsch'); klang('plopp'); g.sag(b, 'Na toll. Jetzt zieht’s überall.'); });
        };
      });
    };
  },
},
/* 25 */ {
  name: 'Hütchenspiel', ziel: 22,
  start: 'Hereinspaziert! Unter welchem Becher bin ich?',
  tipp: 'Schau nur auf seinen Becher. In Runde 2 schleicht er am Ende sichtbar unter einen anderen.',
  sieg: 'Ich hab gemogelt und TROTZDEM verloren.',
  los(g) {
    g.freiTippen = true; const runde = g.mem.runde || 1, st = Math.min(170, g.W / 3 - 4), Y = g.H * .55, X = [0, 1, 2].map(i => g.mx + (i - 1) * st), cw = Math.min(108, st - 12);
    const sch = g.schild(runde === 1 ? 'Gut aufpassen …' : 'Runde 2. Jetzt mit Schummeln!', 56);
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: X[1], y: Y + 30, w: cw - 14, h: 42, fs: 14, stumm: true, z: 5, fest: false });
    const c = X.map((x, i) => g.ding({ id: 'becher', art: 'becher', x, y: Y, w: cw, h: cw * 1.11, z: 10, pad: 4 })); let unter = 1, dran = false;
    const zeig = async (k, h) => { await k.zu({ y: Y - (h ? 120 : 0) }, 220); };
    const mische = async (n, ms) => { for (let i = 0; i < n; i++) { const [p, q] = mischen([0, 1, 2]), A = c[p], B = c[q], ax = A.x, bx = B.x; A.z = 12; klang('husch'); A.zu({ x: bx }, ms, 'beide'); A.zu({ y: Y + 34 }, ms / 2).then(() => A.zu({ y: Y }, ms / 2, 'rein')); B.zu({ y: Y - 34 }, ms / 2).then(() => B.zu({ y: Y }, ms / 2, 'rein')); await B.zu({ x: ax }, ms, 'beide'); A.z = 10; await g.warte(.07); } };
    (async () => {
      await g.warte(.3); await zeig(c[1], 1); await g.warte(.6); await zeig(c[1], 0); b.op = 0;
      await mische(runde === 1 ? 5 : 6, runde === 1 ? 400 : 350);
      if (runde === 2) {
        await g.warte(.25); const von = c[unter], neu = wahl([0, 1, 2].filter(i => i !== unter && Math.abs(c[i].x - von.x) < st * 1.4));
        b.x = von.x; b.op = 1; b.z = 15; b.rennt(true).mag('frech'); klang('kicher'); g.sag(b, 'Tippel, tippel …', 1.1); von.zu({ y: Y - 22 }, 150);
        await b.zu({ x: c[neu].x }, 900, 'lin'); von.zu({ y: Y }, 120); b.rennt(false); b.z = 5; b.op = 0; unter = neu;
      }
      dran = true; sch.setz('Wo bin ich?'); c.forEach((k, i) => { k.spiel('quetsch'); k.el.dataset.voll = +(i === unter); });
    })();
    c.forEach((k, i) => k.beiTipp = () => {
      if (!dran) return k.spiel('nein'); dran = false; const R = c[unter]; b.x = R.x; b.op = 1; b.z = 5; zeig(k, 1); klang('plopp');
      if (i !== unter) { zeig(R, 1); return g.fehler('Leer! So wie mein Mitleid.'); }
      if (runde === 1) { g.mem.runde = 2; b.mag('schock'); g.sag(b, 'Gut geguckt. Nochmal!', 1); g.nach(1, () => g.host.nochmal()); }
      else { b.mag('schock'); b.fest = true; b.z = 30; b.zu({ s: 1.5 }, 300, 'zurueck'); b.beiTipp = () => g.sieg(b); }
    });
  },
},
/* 26 */ {
  name: 'Heiße Luft', ziel: 7,
  start: 'Hier oben gelten deine Regeln nicht!',
  tipp: 'Lass drei Ballons platzen, den vierten nicht. Dann schwebt er tief genug zum Drücken.',
  sieg: 'Mein letzter Ballon! Der hieß Günther!',
  fehler: ['Zu viel Auftrieb. In jeder Hinsicht.', 'Hui! Höher, höher!', 'Erst muss Luft raus. Aus den Ballons, nicht aus dir.'],
  los(g) {
    g.freiTippen = true; let n = 4, wippe = 0; const HO = [.95, .68, .6, .54, .5], F = ['#FFC21A', '#12C4AC', '#FF8FC8', '#FF7A1A'];
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.H * .5, w: 170, h: 76 }), s = g.svg(4);
    const st = Math.min(82, (g.W - 60) / 4), bal = F.map((f, i) => { const e = g.ding({ id: 'ballon', html: ART.ballon(f), x: 0, y: 0, w: 68, h: 86, z: 12, pad: 4 }); e.i = i; e.beiTipp = () => knall(e); return e; });
    const lage = { y: g.H * .5 };
    const knall = e => {
      if (e.weg_) return; e.weg_ = true; klang('peng'); g.funken(e.x, e.y, 10); e.weg(); n--; b.kurz('schock', .5);
      if (n === 0) { b.mag('angst'); g.tween(lage, { y: g.H + 90 }, 420, 'rein'); klang('bumm'); return g.nach(.38, () => g.fehler('Alle VIER? Ich brauchte einen zum Landen!')); }
      g.tween(lage, { y: g.H * HO[n] }, 800, 'zurueck'); if (n === 1) { b.mag('angst'); g.sag(b, 'Nicht den Günther! Bitte!', 3); }
    };
    g.takt(() => {
      b.x = g.mx + Math.sin(g.t * .8) * 24; b.y = lage.y + Math.sin(g.t * 2) * 6 - wippe; wippe *= .95; let h = '';
      bal.forEach(e => { if (e.weg_) return; e.x = b.x + (e.i - 1.5) * st + Math.sin(g.t * 1.4 + e.i) * 6; e.y = b.y - 165 - (e.i % 2 ? 26 : 0) + Math.cos(g.t * 1.7 + e.i * 2) * 6; h += `<path d="M${e.x} ${e.y + 38}Q${(e.x + b.x) / 2 + 8} ${b.y - 70} ${b.x + (e.i - 1.5) * 24} ${b.y - 30}" fill="none" stroke="#fff" stroke-width="3"/>`; }); s.innerHTML = h;
    });
    b.beiTipp = () => { if (n === 1) return g.sieg(b); if (n > 1) { wippe = 40; klang('boing'); g.patzer(); } };
  },
},
/* 27 */ {
  name: 'Finger weg', ziel: 9,
  start: 'Wer zuerst drückt, hat verloren. Ich fang nicht an.',
  tipp: 'Tu acht Sekunden lang gar nichts. Wirklich nichts. Egal, was auftaucht.',
  sieg: 'Ich hab MICH SELBST gedrückt. Mir war so langweilig!',
  fehler: ['HA! Verloren. Acht Sekunden von vorn.', 'Du konntest nicht anders, stimmt’s?', 'Gier! Pure Klickgier!'],
  los(g) {
    let ruhe = 0, lock = [], s = 0; const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 220, h: 96 });
    g.schild('Wer zuerst drückt, verliert.', 50);
    const weg = () => { lock.forEach(l => l.weg()); lock = []; };
    const lockt = (label, x, y, farbe) => { const l = g.btn({ id: 'lockvogel', label, x: g.W * x, y: g.H * y, w: 128, h: 54, fs: 18, stumm: true, farbe, laune: 'froh' }); l.beiTipp = nein; l.spiel('huepf'); klang('plopp'); lock.push(l); };
    const nein = () => { ruhe = 0; s = 0; weg(); b.mag('lacht'); b.s = 1; b.text = 'Weiter'; g.patzer(); };
    const akt = [
      [1.2, () => { b.text = 'Drück mich'; b.mag('froh').spiel('huepf'); g.sag(b, 'Na? Juckt’s im Finger?'); }],
      [2.4, () => lockt('Gratis!', .23, .26, 'gelb')], [3.1, () => lockt('Weiter', .77, .8, 'rot')], [3.8, () => lockt('Echt jetzt', .23, .82, 'tuerkis')],
      [4.6, () => { b.zu({ s: 1.25 }, 300, 'zurueck'); g.sag(b, 'DRÜCK! Letzte Chance!'); b.spiel('huepf'); }],
      [6, () => { weg(); b.zu({ s: 1 }, 300); b.mag('muede'); b.text = 'Hallo?'; g.sag(b, 'Bist du noch da?'); }], [7.1, () => { b.mag('traurig'); b.text = '…'; }],
    ];
    b.beiTipp = nein; g.leer = nein;
    g.takt(dt => { ruhe += dt; while (s < akt.length && ruhe > akt[s][0]) akt[s++][1](); if (ruhe > 8) { b.text = 'Weiter'; g.sieg(b); } });
  },
},
/* 28 */ {
  name: 'Knopfloch', ziel: 8,
  start: 'Mein größter Albtraum: das Knopfloch. Da geh ich nie rein!',
  tipp: 'Quer passt er nicht. Tippe ihn an, bis er hochkant steht, und zieh ihn dann ins Knopfloch.',
  sieg: 'Zugeknöpft. Das steht mir eigentlich ganz gut.',
  los(g) {
    g.freiTippen = true; const H = Math.min(g.H - 30, 440), lx = g.schmal ? g.mx : g.W * .7, ly = g.schmal ? g.H * .68 : g.my; let drin = false, r = 0;
    g.ding({ x: lx, y: g.schmal ? g.H * .74 : g.my, w: g.schmal ? g.W + 40 : g.W * .5, h: g.schmal ? g.H * .56 : H, fest: false, z: 1, html: svg('100 100', '<rect width="100" height="100" rx="5" fill="#fff"/><path d="M0 20h100M0 40h100M0 60h100M0 80h100" stroke="#BFD6FF" stroke-width="7"/><path d="M8 0v100M92 0v100" stroke="#FF7A1A" stroke-width="1" stroke-dasharray="3 2"/>').replace('<svg', '<svg preserveAspectRatio="none"') });
    g.ding({ id: 'loch', x: lx, y: ly, w: 66, h: 190, fest: false, z: 2, html: svg('66 190', '<rect x="3" y="3" width="60" height="184" rx="30" fill="#FF7A1A"/><rect x="17" y="17" width="32" height="156" rx="16" fill="#2A0B36"/><path d="M3 30h14M3 50h14M3 70h14M3 90h14M3 110h14M3 130h14M3 150h14M49 30h14M49 50h14M49 70h14M49 90h14M49 110h14M49 130h14M49 150h14" stroke="#C9500A" stroke-width="4"/>') });
    const sx = g.schmal ? g.mx : g.W * .22, sy = g.schmal ? g.H * .2 : g.my, b = g.btn({ id: 'weiter', label: 'Weiter', x: sx, y: sy, w: 154, h: 70, fs: 24, zieh: true, z: 20, rot: 0 });
    b.beiTipp = () => { if (drin) return g.sieg(b); r += 45; b.zu({ rot: r }, 180, 'zurueck'); klang('husch'); if (r === 45) g.sag(b, 'Huch, mir wird schwindlig.', 1.2); };
    b.beiAblage = () => {
      if (Math.abs(b.x - lx) > 56 || Math.abs(b.y - ly) > 80) return;
      if (r % 180 === 90) { drin = true; b.zieh = false; klang('plopp'); b.zu({ x: lx, y: ly }, 160).then(() => { b.zu({ rot: r - 90 }, 260, 'zurueck'); b.mag('schock'); g.sag(b, 'Flutsch. Ich bin … angezogen.'); }); }
      else { klang('boing'); b.zu({ x: sx, y: sy }, 320, 'zurueck'); g.patzer(r % 180 ? 'Schräg ist auch daneben.' : 'Quer passe ich da nicht durch. Hab’s dir gesagt.'); }
    };
  },
},
/* 29 */ {
  name: 'Gut abgehangen', ziel: 9,
  start: 'Vier Seile und Siegfried. Siegfried ist die Schlange.',
  tipp: 'Wische quer durch die vier hellen Seile. Vor der grünen Schlange absetzen, dahinter weiter.',
  sieg: 'Siegfried ist enttäuscht von dir. Ich auch.',
  fehler: ['Tippen schneidet nicht. Wischen schon.', 'Seile kann man nicht wegklicken.', 'Denk an eine Schere. Eine schnelle.'],
  los(g) {
    g.freiTippen = true; const st = Math.min(72, (g.W - 50) / 5), y1 = g.H * .55, wo = wahl([1, 2, 3]), s = g.svg(5), spur = g.svg(30); let frei = 0, ab = false, linie = [];
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: y1 + 34, w: Math.min(330, st * 5 + 20), h: 100, fs: 32, laune: 'frech' });
    const seile = [0, 1, 2, 3, 4].map(i => ({ x: g.mx + (i - 2) * st, siegfried: i === wo, ganz: true })); g.seile = seile;
    const mal = () => {
      s.innerHTML = seile.map(q => {
        const w = Math.sin(g.t * 2 + q.x) * 2, y = b.y - 40;
        if (q.siegfried) { let d = `M${q.x} -30`; for (let k = 0; k < 6; k++) d += ` q${k % 2 ? -20 : 20} ${(y1) / 12} 0 ${(y1 + 24) / 6}`; return `<path d="${d}" fill="none" stroke="#1F8F3D" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#5BE37D" stroke-width="7" stroke-dasharray="3 17" stroke-linecap="round"/><g transform="translate(${q.x} ${g.H * .27})"><ellipse rx="17" ry="21" fill="#35C75A"/><circle cx="-7" cy="-4" r="6" fill="#fff"/><circle cx="7" cy="-4" r="6" fill="#fff"/><circle cx="-6" cy="-3" r="3" fill="#2A0B36"/><circle cx="8" cy="-3" r="3" fill="#2A0B36"/><path d="M0 18v10l-4 6M0 28l4 6" stroke="#FF2E55" stroke-width="3" fill="none" stroke-linecap="round"/></g>`; }
        const f = (a, c) => `<path d="M${q.x} ${a}Q${q.x + w * 3} ${(a + c) / 2} ${q.x} ${c}" stroke="#FFE0B8" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M${q.x} ${a}Q${q.x + w * 3} ${(a + c) / 2} ${q.x} ${c}" stroke="#C98F4E" stroke-width="3" stroke-dasharray="6 8" fill="none"/>`;
        return q.ganz ? f(-30, y) : f(-30, q.y - 16) + (ab ? '' : f(Math.min(y, q.y + 24), y));
      }).join('');
      spur.innerHTML = linie.length > 1 ? `<polyline points="${linie.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` : '';
    };
    let gewischt = false, start;
    g.vorher = p => { linie = [p]; gewischt = false; start = p; };
    g.beiWeg = (p, v) => {
      if (!g.gedrueckt || ab) return; linie.push(p); if (linie.length > 9) linie.shift();
      for (const q of seile) if (q.ganz && kreuzt(v, p, { x: q.x, y: -200 }, { x: q.x, y: b.y - 42 })) {
        gewischt = true; if (q.siegfried) { q.ganz = false; return g.fehler('SIEGFRIED! Das war kein Seil! Das war ein Freund!'); }
        q.ganz = false; q.y = p.y; frei++; klang('schnipp'); b.kurz('schock', .5); b.zu({ rot: [0, 4, -5, 7, 0][frei] }, 200);
        if (frei === 4) { ab = true; b.mag('angst'); g.haupt.zu({ y: g.H - 62, rot: 0 }, 650, 'huepf').then(() => { b.mag('muede'); klang('bumm'); g.sag(b, 'Aua. Siegfried hält ja gar nichts.'); }); }
      }
    };
    g.beiHoch = () => { if (!gewischt && !ab && g.weit < 12 && !b.trifft(start)) g.patzer(); linie = []; };
    b.beiTipp = () => { if (ab && b.y > g.H - 80) g.sieg(b); }; b.spaet = true;
    const alt = b.beiTipp; b.beiTipp = () => ab ? alt() : g.patzer('Ich häng hier nur so rum. Unerreichbar.');
    g.takt(mal);
  },
},
/* 30 */ {
  name: 'Knopf-O-Mat 3000', ziel: 50, boss: true,
  start: 'Künstliche Intelligenz! Merk dir die Reihenfolge, Mensch.',
  tipp: 'Zuschauen, Formen laut mitsagen, nachdrücken. In der letzten Runde von hinten nach vorne!',
  sieg: 'Er rechnet noch, wie das passieren konnte.',
  los(g) {
    g.freiTippen = true; g.mem.runde ||= 0; const LAENGE = [3, 4, 4], hp = g.hp('Knopf-O-Mat 3000', 3); hp.setz(3 - g.mem.runde);
    const b = g.btn({ id: 'boss', x: g.mx, y: 176, w: Math.min(280, g.W * .74), h: 138, farbe: 'tuerkis', boss: true, laune: 'neutral' });
    b.dazu(ART.antenne, 'width:44px;height:66px;left:4%;top:-54px;z-index:-1'); b.dazu(ART.antenne, 'width:44px;height:66px;right:4%;top:-54px;z-index:-1');
    const sch = g.schild('', g.H * .6, { gross: true, h: 50 }), pw = Math.min(116, (g.W - 24) / 4), F = [['kreis', 'rot'], ['dreieck', 'orange'], ['quadrat', 'gruen'], ['kreuz', 'lila']];
    const fe = F.map(([f, c], i) => { const p = g.btn({ id: 'feld', farbe: c, label: '', x: g.mx + (i - 1.5) * pw, y: g.H - 78, w: pw - 10, h: Math.min(96, pw), laune: 'neutral', pad: 4 }); p.el.querySelector('.body').innerHTML = `<div style="position:absolute;inset:10%;display:grid;place-items:center">${svg('48 48', ART.form[f])}</div>`; p.aug.style.display = 'none'; p.beiTipp = () => druck(i); return p; });
    g.haupt = b; let folge = [], soll = [], i = 0, dran = false;
    const blink = async (k, ms) => { fe[k].z = 30; fe[k].druck(ms); klang('feld', k); fe[k].el.style.filter = 'brightness(1.5)'; fe[k].zu({ s: 1.2 }, 90); await g.warte(ms / 1000); fe[k].el.style.filter = ''; fe[k].zu({ s: 1 }, 110); fe[k].z = 10; };
    const vor = async neu => {
      dran = false; b.el.dataset.dran = 0; const r = g.mem.runde; if (neu) { folge = []; while (folge.length < LAENGE[r]) { const k = Math.floor(Math.random() * 4); if (k !== folge.at(-1)) folge.push(k); } }
      g.folge = folge; sch.setz(r === 2 ? 'Rückwärts!' : 'Zuschauen …'); if (r === 2 && neu) { b.mag('wut'); g.sag(b, 'NEUE REGEL: RÜCKWÄRTS!', 1.3); await g.warte(1); } await g.warte(.6);
      for (const k of folge) { await blink(k, 380); await g.warte(.16); }
      soll = r === 2 ? [...folge].reverse() : folge; i = 0; dran = true; b.el.dataset.dran = 1; sch.setz(r === 2 ? 'Du, von HINTEN!' : 'Jetzt du!');
    };
    const druck = async k => {
      if (!dran) return; blink(k, 160);
      if (k !== soll[i]) { dran = false; b.el.dataset.dran = 0; b.kurz('lacht', 1); g.patzer(wahl(['Bip. Falsch. Bop.', 'FEHLER 1: Mensch.', 'Speicher voll? Bei drei Sachen?'])); await g.warte(.7); return vor(false); }
      if (++i < soll.length) return;
      dran = false; b.el.dataset.dran = 0; hp.minus(); g.mem.runde++; klang('bumm'); b.kurz('schock', 1).spiel('zitter'); g.funken(b.x, b.y, 22);
      if (g.mem.runde === 3) { hp.weg(); sch.setz(''); await g.warte(.35); fe.forEach(p => { p.fest = false; p.zu({ y: g.H + 120 }, 400, 'rein'); }); b.mag('muede'); b.text = 'Weiter'; b.el.style.setProperty('--fs', '42px'); g.sag(b, 'S-s-system … w-w-weiter …'); g.mem.runde = 2; aus = true; return; }
      await g.warte(.8); vor(true);
    };
    let aus = false; b.beiTipp = () => aus ? g.sieg(b) : (b.spiel('nein'), g.sag(b, 'Zugriff verweigert.', 1));
    g.nach(.5, () => vor(true));
  },
},
];
