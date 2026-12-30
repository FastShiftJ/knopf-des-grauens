import { zufall, wahl, mischen, klemme, abstand } from '../engine.js';
import { klang } from '../ton.js';
import { ART, svg } from '../art.js';
import { karteHTML } from '../karte.js';
import { spuckBoss } from './kapitel1.js';

export default [
/* 31 */ {
  name: 'Der Unsichtbare', ziel: 10,
  start: 'Ich bin gar nicht da. (Tapp, tapp.) Hörst du nichts?',
  tipp: 'Er hinterlässt Fußspuren. Drück genau dahin, wo gerade die neueste Spur auftaucht.',
  sieg: 'Farbe geht aus Plastik nie wieder raus!',
  fehler: ['Daneben. Glaub ich. Ich seh mich ja auch nicht.', 'Schöner Fleck. Rahmst du den ein?', 'Tapp, tapp … hihi.'],
  los(g) {
    let ziel, weg = 0, seite = 1, sicht = false; const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 160, h: 72, op: 0, fest: false });
    const neu = () => { do ziel = { x: zufall(95, g.W - 95), y: zufall(80, g.H - 70) }; while (abstand(ziel, b) < 130); }; neu();
    g.takt(dt => {
      if (sicht) return; const d = abstand(b, ziel); if (d < 8) return neu();
      const v = 92 * dt, dx = (ziel.x - b.x) / d, dy = (ziel.y - b.y) / d; b.x += dx * v; b.y += dy * v;
      if ((weg += v) > 27) { weg = 0; seite *= -1; const f = g.ding({ art: 'fuss', x: b.x - dy * 13 * seite, y: b.y + dx * 13 * seite, w: 20, h: 34, rot: Math.atan2(dx, -dy) * 57.3, fest: false, z: 1 }); f.el.style.color = '#FF8FC8'; f.zu({ op: 0 }, 1900, 'rein').then(() => f.weg()); klang('tipp'); }
    });
    g.leer = p => {
      if (sicht) return g.patzer();
      klang('platsch'); const nah = abstand(p, b) < 78, c = wahl(['#FFC21A', '#12C4AC', '#FF7A1A']), f = g.ding({ html: ART.splat(c), x: nah ? b.x : p.x, y: nah ? b.y : p.y, w: 130, h: 120, rot: zufall(0, 360), fest: false, z: 3 });
      if (nah) { f.groesse(230, 190); sicht = true; b.op = 1; b.fest = true; b.mag('schock').spiel('huepf'); g.sag(b, 'IIIH! Meine Tarnung!'); } else { f.zu({ op: 0 }, 2600, 'rein').then(() => f.weg()); g.patzer(); }
    };
    b.beiTipp = () => g.sieg(b);
  },
},
/* 32: Umkehrung von Level 15 */ {
  name: 'Verkehrte Psychologie', ziel: 10,
  start: 'Jetzt mach ich immer genau das GEGENTEIL. Ätsch.',
  tipp: '„Bitte“ zieht nicht mehr. Behaupte in jeder Runde, dass du gar nicht weiter willst.',
  sieg: 'Du wolltest nicht, also MUSSTE ich! … Moment mal.',
  los(g) {
    g.freiTippen = true; const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.H * .33, w: 230, h: 100 }); let r = 0, karten = [], fertig = false;
    const R = [['Na, was willst du?', 'Och, nichts. Ich will hier gar nicht weg.', 'Bitte, bitte lass mich weiter!', 'WEITER! SOFORT!'], ['Moment. Du willst nicht weiter?', 'Nö. Hier ist es doch schön.', 'Doch! Bitte! Ganz lieb gefragt!', 'War ein Witz, mach auf.'], ['Dir ist das … EGAL?', 'Völlig. Drück dich bloß nicht.', 'Nein! Ich brauche dich!', 'Ich hol sonst Siegfried.']];
    const frag = () => {
      g.sag(b, R[r][0], 99); karten.forEach(k => k.weg()); const o = mischen([1, 2, 3]);
      karten = o.map((k, i) => { const e = g.ding({ id: k === 1 ? 'antwort-gut' : 'antwort', cls: 'kachel wahl', x: g.mx, y: g.H - 200 + i * 68, w: Math.min(380, g.W - 34), h: 56, pad: 4, html: '<span></span>' }); e.in.firstChild.textContent = R[r][k];
        e.beiTipp = () => { if (k !== 1) { return g.fehler(k === 2 ? '„Bitte“? Das war einmal. Dann eben NICHT!' : 'Oh, ein Befehl? Dann erst recht nicht!'); } klang('plopp'); r++; b.mag(['frech', 'schock', 'angst'][r - 1]).spiel('huepf'); if (r < 3) frag(); else { karten.forEach(q => q.weg()); fertig = true; b.mag('wut'); b.text = 'DRÜCK MICH!'; b.zu({ s: 1.2, y: g.my }, 350, 'zurueck'); g.sag(b, 'Du gehst jetzt WEITER! Ich bestehe darauf!', 5); klang('boing'); } }; return e; });
    };
    frag(); b.beiTipp = () => fertig ? g.sieg(b) : g.patzer('Finger weg. Wir reden gerade.');
  },
},
/* 33 */ {
  name: 'Magnetische Anziehung', ziel: 15,
  start: 'Panzerglas! Rundherum! Na ja, fast rundherum.',
  tipp: 'Tippe den Magneten an, damit er anzieht. Halte ihn unter den Knopf und zieh nach rechts hinaus.',
  sieg: 'Wir hatten eine Anziehung. Rein physikalisch.',
  los(g) {
    g.freiTippen = true; const y = g.H * .36, r = 48, L = 14, R = g.W - Math.min(110, g.W * .2); let zieht = false, raus = false, v = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: L + 72, y, w: 112, h: 52, fs: 19, laune: 'frech', z: 6, pad: 4 });
    const gl = g.ding({ id: 'glas', x: (L + R) / 2, y, w: R - L, h: r * 2 + 8, z: 15, pad: 0, html: `<svg viewBox="0 0 ${R - L} ${r * 2 + 8}"><path d="M${R - L} 6H40Q4 6 4 ${r + 4}t36 ${r - 2}H${R - L}" fill="#BFEBFF" fill-opacity=".28" stroke="#BFEBFF" stroke-width="8" stroke-linecap="round"/><path d="M44 22H${(R - L) * .7}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/></svg>` });
    const m = g.ding({ id: 'magnet', art: 'magnet', x: g.mx, y: g.H * .78, w: 104, h: 85, zieh: true, z: 20, pad: 12 }), pfeil = g.svg(4);
    gl.beiTipp = () => { klang('klirr'); gl.spiel('zitter'); b.kurz('lacht'); g.patzer(wahl(['Klong. Panzerglas.', 'Bitte nicht gegen die Scheibe tippen.'])); };
    m.beiTipp = () => { zieht = !zieht; m.zu({ rot: zieht ? 180 : 0 }, 220, 'zurueck'); klang('strom'); };
    g.takt(dt => {
      if (raus) return; const dx = m.x - b.x, dy = m.y - b.y, nah = Math.abs(dx) < 190 && Math.abs(dy) < 210; let f = 0;
      if (nah) f = zieht ? klemme(dx * 16, -1000, 1000) : -(dx > 0 ? 1 : -1) * (190 - Math.abs(dx)) * 5;
      v += f * dt; v *= Math.pow(zieht && nah ? .02 : .2, dt); b.x += v * dt; b.rot = klemme(v * .04, -8, 8);
      if (b.x < L + 68) { b.x = L + 68; v = Math.abs(v) * .3; }
      b.zeigLaune(nah ? zieht ? 'angst' : 'lacht' : 'frech');
      const h = nah ? [-1, 0, 1].map(i => `<path d="M${m.x + i * 24} ${m.y - 48}L${b.x + i * 24} ${b.y + 60}" stroke="${zieht ? '#FFC21A' : '#fff'}" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round" stroke-dashoffset="${(zieht ? 1 : -1) * g.t * 60}"/>`).join('') : ''; if (h !== pfeil.h) pfeil.innerHTML = pfeil.h = h;
      if (b.x > R - 16) { raus = true; b.z = 25; b.rot = 0; b.mag('schock'); b.zu({ x: Math.min(g.W - 75, b.x + 20) }, 250); b.zu({ y: g.H * .62 }, 600, 'huepf').then(() => { klang('bumm'); b.mag('muede'); }); g.sag(b, 'Wer hat das Loch da gelassen?!'); }
    });
    b.beiTipp = () => raus && g.sieg(b);
  },
},
/* 34: Umkehrung von Level 4 */ {
  name: 'Eiszeit', ziel: 8,
  start: 'Warte ruhig ab. Hat in Level 4 ja auch geklappt. Brrr.',
  tipp: 'Warten macht das Eis dicker! Hämmere ganz schnell auf den Eisblock, bis er zerspringt.',
  sieg: 'Hatschi! Danke für die Erkältung.',
  los(g) {
    g.freiTippen = true; let eis = 1, n = 0, faul = 0, frei = false; const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 180, h: 80, laune: 'angst', z: 5, fest: false });
    const e = g.ding({ id: 'eis', art: 'eis', x: g.mx, y: g.my - 6, w: 260, h: 162, z: 10 }), ri = g.svg(12); let risse = [];
    e.beiTipp = p => {
      eis -= .085; n++; faul = 0; klang('knack'); e.spiel('quetsch'); b.kurz('schock', .3); const w = zufall(0, 6.28), l = zufall(26, 60);
      risse.push(`M${p.x} ${p.y}l${Math.cos(w) * l * .5} ${Math.sin(w) * l * .5}l${Math.cos(w + .7) * l * .5} ${Math.sin(w + .7) * l * .5}M${p.x} ${p.y}l${-Math.cos(w) * l * .4} ${-Math.sin(w) * l * .4}`); if (risse.length > 14) risse.shift();
      if (eis <= 0) { frei = true; e.weg(); risse = []; ri.innerHTML = ''; klang('klirr'); g.funken(g.mx, g.my, 26); b.fest = true; b.mag('angst').spiel('huepf'); g.sag(b, 'B-b-brrr! K-k-kalt!'); }
    };
    g.takt(dt => {
      if (frei) return void (b.rot = Math.sin(g.t * 40) * 1.5);
      faul += dt; eis = Math.min(1.25, eis + dt * .13); e.s = .95 + eis * .2; ri.innerHTML = `<path d="${risse.slice(-Math.ceil(Math.max(0, 1.1 - eis) * 14)).join('')}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (faul > 4) { faul = 0; g.patzer(n ? 'Friert schon wieder zu. Gemütlich.' : 'Genau. Warte einfach. Bis zum Frühling.'); }
    });
    b.beiTipp = () => g.sieg(b);
  },
},
/* 35: Umkehrung von Level 6 */ {
  name: 'Die Welle', ziel: 14,
  start: 'Alle richtig geschrieben. Na ja, einer nicht. Hihi.',
  tipp: 'Schau aufs Hüpfen: Alle springen gleichzeitig, nur der echte einen Moment später.',
  sieg: 'Ich hatte noch nie Rhythmusgefühl. Na und?',
  los(g) {
    const sp = g.schmal ? 3 : 5, ze = 15 / sp, cw = g.W / sp, ch = Math.min(140, g.H / ze), echt = Math.floor(Math.random() * 15), falsch = (echt + 3 + Math.floor(Math.random() * 9)) % 15, alle = [];
    for (let i = 0; i < 15; i++) {
      const b = g.btn({ id: i === echt ? 'weiter' : i === falsch ? 'tippfehler' : 'kopie', label: i === falsch ? 'Weitre' : 'Weiter', x: cw * (i % sp + .5), y: g.my + ch * (Math.floor(i / sp) - (ze - 1) / 2) + 10, w: Math.min(136, cw - 16), h: Math.min(60, ch - 38), fs: 18, stumm: true, laune: 'neutral', pad: 4 });
      if (i === echt) g.haupt = b; alle.push(b);
      b.beiTipp = () => i === echt ? g.sieg(b) : i === falsch ? g.fehler('Rechtschreibung? Das war Level 6. Heute zählt Tanzen.') : g.fehler(wahl(['Der tanzt viel zu gut für mich.', 'Falscher Tänzer. Schau auf den Takt!', 'Nur eine Kopie. Aber mit Rhythmus.']));
    }
    const hopp = () => { klang('plopp'); alle.forEach((b, i) => { if (i === echt) g.nach(.27, () => b.spiel('huepf')); else b.spiel('huepf'); }); };
    g.nach(.6, () => { hopp(); g.jede(1.35, hopp); });
  },
},
/* 36 */ {
  name: 'Geschafft!', ziel: 7,
  start: 'Du hast gewonnen. Einfach so. Drück ruhig auf „Weiter“.',
  tipp: 'Die Siegeskarte ist gefälscht. Einer der drei Sterne hat Augen. Drück auf diesen Stern.',
  sieg: 'Ich war ein STERN! Und du drückst mich trotzdem!',
  los(g) {
    g.freiTippen = true; const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my });
    const karte = () => {
      b.weg(); const guck = Math.floor(Math.random() * 3), w = Math.min(380, g.W - 20), h = Math.min(400, g.H - 16); if (!g.mem.da) { klang('sieg'); g.funken(g.mx, g.my, 60); } g.mem.da = true;
      const k = g.ding({ id: 'karte', cls: 'fake', x: g.mx, y: g.my, w, h, z: 20, pad: 0, html: karteHTML({ titel: 'Geschafft!', sterne: 3, zeit: 0.1, fehler: 0, spruch: 'Du bist soooo toll. Schnell weiter!', weiter: 'Nächstes Level', guck }) }); g.haupt = k; k.mag = () => k;
      k.el.querySelectorAll('button').forEach(e => e.tabIndex = -1);
      k.beiTipp = p => {
        const s = k.teil('[data-stern]', p, 2);
        if (s) { if (s.classList.contains('guck')) { const r = s.getBoundingClientRect(), m = g.lokal(r.x + r.width / 2, r.y + r.height / 2), e = g.btn({ id: 'enttarnt', label: 'Weiter', x: m.x, y: m.y, w: 150, h: 66, z: 40, laune: 'schock' }); return g.sieg(e); } return g.patzer('Der ist nur ein Stern. Schau den Sternen in die Augen.'); }
        if (k.teil('[data-k=weiter]', p, 4)) return g.fehler(wahl(['Du bist auf deine eigene Siegesfeier reingefallen!', '0,1 Sekunden? Und das hast du GEGLAUBT?', 'Gefälscht! Mit Liebe! Und Kleber!']));
        if (k.teil('[data-k]', p, 4)) return g.patzer('Auch nur aufgemalt.'); k.spiel('nein'); g.patzer('Schöne Karte, oder? Selbst gebastelt.');
      };
    };
    if (g.mem.da) karte(); else b.beiTipp = () => { b.druck(); karte(); };
  },
},
/* 37 */ {
  name: 'Tauziehen', ziel: 18,
  start: 'Kräftemessen! Ich hab Muskeln. Unterm Plastik.',
  tipp: 'Zieh den Griff immer wieder nach unten, aber nur, wenn er blau ist. Bei Rot loslassen.',
  sieg: 'Mein Arm! Moment. Ich hab gar keinen Arm!',
  los(g) {
    g.freiTippen = true; let pos = 0, stark = false, t = 1.9, fertig = false, strafe = 0, warnt = false; const y0 = g.H * .19, y1 = g.H * .5, gy = g.H * .72;
    const s = g.svg(3), b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: y0, w: 190, h: 84, laune: 'muede', z: 8 });
    const gr = g.ding({ id: 'griff', art: 'griff', x: g.mx, y: gy, w: 150, h: 51, zieh: 'y', z: 12, pad: 14 }); gr.beiTipp = () => {};
    g.schild('Ziellinie', y1 + 22, { x: g.schmal ? 52 : g.mx - 210, w: 100, h: 24 });
    const farbe = () => { b.el.style.setProperty('--c', stark ? '#FF1F2E' : '#6FA8FF'); b.el.style.setProperty('--cs', stark ? '#A3000C' : '#3E6FC4'); b.el.dataset.stark = +stark; }; farbe();
    gr.beiZug = (p, d) => {
      gr.y = klemme(gr.y, gy, g.H - 20); if (d.y <= 0 || fertig || gr.y >= g.H - 20) return;
      if (stark) { if (strafe <= 0 && t < .95) { strafe = 1.3; pos = Math.max(0, pos - .22); klang('quiek'); g.patzer(wahl(['Rot heißt: ICH ziehe!', 'Gegen meine Muskeln? Süß.', 'Rutsch! Seil verbrannt.'])); gr.wirdGezogen = false; gr.zu({ y: gy }, 160); } return; }
      pos = Math.min(1, pos + d.y / (g.H * .9));
      if (pos >= 1) { fertig = true; gr.wirdGezogen = false; gr.fest = false; b.mag('muede').spiel('huepf'); b.el.style.setProperty('--c', '#FF2E55'); b.el.style.setProperty('--cs', '#B00E3C'); klang('bumm'); g.sag(b, 'Okay! OKAY! Du bist stärker!'); }
    };
    gr.beiAblage = () => { gr.zu({ y: gy }, 150); };
    g.takt(dt => {
      strafe -= dt;
      if (!fertig) { if (!stark && t < .5 && !warnt) { warnt = true; b.mag('schock'); b.el.style.setProperty('--c', '#C77BFF'); b.el.style.setProperty('--cs', '#8A3FC9'); g.sag(b, 'Achtung …', .5); } if ((t -= dt) <= 0) { warnt = false; stark = !stark; t = stark ? 1.35 : 2.4; b.mag(stark ? 'wut' : 'muede'); farbe(); if (stark) g.sag(b, 'HNNNGG!', 1); } pos = Math.max(0, pos - dt * (stark ? .07 : .012)); }
      const z = y0 + (y1 + 52 - y0) * pos; b.y += (z - b.y) * .25; b.x = g.mx + (stark && !fertig ? Math.sin(g.t * 50) * 3 : 0);
      s.innerHTML = `<path d="M-300 ${y1}H${g.W + 300}" stroke="#fff" stroke-width="7" stroke-dasharray="20 16" opacity=".8"/><path d="M${b.x} ${b.y}L${gr.x} ${gr.y}V${g.H + 120}" stroke="#FFE0B8" stroke-width="13" fill="none" stroke-linejoin="round"/><path d="M${b.x} ${b.y}L${gr.x} ${gr.y}V${g.H + 120}" stroke="#C98F4E" stroke-width="4" stroke-dasharray="8 9" fill="none"/>`;
    });
    b.beiTipp = () => fertig ? g.sieg(b) : g.patzer('Zu weit weg. Erst ziehen, dann drücken.');
  },
},
/* 38 */ {
  name: 'Ausgeflogen', ziel: 9,
  start: 'Ich bin nicht hier. Und die Zeit läuft und läuft …',
  tipp: 'Er ist nicht auf dem Spielfeld. Oben die Uhr hat Augen. Drück auf die Uhr.',
  sieg: 'Die Uhr war so ein gutes Versteck. Zeitlos.',
  fehler: ['Da ist nichts. Aber gründlich bist du.', 'Kalt. Eiskalt.', 'Heute schon mal nach oben geschaut?'],
  los(g) {
    const u = g.host.uhr; let raus = false;
    g.ding({ id: 'zettel', cls: 'zettel', x: g.mx, y: g.my + 20, w: Math.min(330, g.W - 40), h: 218, rot: -3, fest: false, html: '<h4>Bin nicht da.</h4><p>Such mich ruhig auf dem Spielfeld. Du hast ja alle Zeit der Welt. Ich behalte sie im Auge.</p><p style="margin-top:8px">Dein Knopf</p>' });
    u.classList.add('lebt');
    const auf = e => {
      if (raus || g.zu) return; e.preventDefault(); raus = true; u.classList.remove('lebt'); klang('plopp'); const r = u.getBoundingClientRect(), p = g.lokal(r.x + r.width / 2, r.y + r.height / 2);
      const b = g.btn({ id: 'weiter', label: 'Weiter', x: klemme(p.x, 80, g.W - 80), y: p.y, w: 180, h: 80, z: 30, laune: 'schock', s: .4 }); b.zu({ s: 1, x: g.mx }, 600); b.zu({ y: g.H * .3 }, 800, 'huepf'); g.sag(b, 'Hey! Das ist Hausfriedensbruch!'); b.beiTipp = () => g.sieg(b);
    };
    u.addEventListener('pointerdown', auf); g.enden.push(() => { u.classList.remove('lebt'); u.removeEventListener('pointerdown', auf); });
  },
},
/* 39 */ {
  name: 'Friedens\u00ADangebot', ziel: 7,
  start: 'Ich geb auf. Ehrlich. Drück mich einfach. Frieden?',
  tipp: 'Das ist eine Falle! Folge dem Kabel und zieh zuerst den Stecker aus der Steckdose.',
  sieg: 'Den Stecker! Wer guckt denn auf den STECKER?',
  fehler: ['BÄM! Frieden? Mit einem KNOPF?', 'Die Faust kam mit der Post. Expressversand.', 'Dass das zweimal klappt, hätte ich nicht gedacht.'],
  los(g) {
    g.freiTippen = true; const by = g.H * .36, bx = g.mx + (g.schmal ? 44 : 60), w = g.schmal ? 170 : 200; let aus = false;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: bx, y: by, w, h: 88, laune: 'froh' }); b.dazu(ART.fahne, 'width:48px;height:72px;right:-10px;top:-66px;transform:rotate(12deg);z-index:-1');
    const kx = g.schmal ? 38 : bx - 240, hs = g.ding({ art: 'handschuh', x: kx + 6, y: by, w: 110, h: 82, fest: false, z: 6 });
    g.ding({ x: kx - 16, y: by, w: 84, h: 124, fest: false, z: 8, html: svg('84 124', '<rect width="84" height="124" rx="16" fill="#8E4DFF"/><path d="M0 92v16q0 16 16 16h52q16 0 16-16V92q-4 14-20 14H20Q4 106 0 92z" fill="#6526C9"/><rect x="16" y="20" width="52" height="26" rx="7" fill="#fff"/><text x="42" y="39" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="14" fill="#2A0B36">BÄM</text><circle cx="42" cy="70" r="9" fill="#FFC21A"/>') });
    const dx = Math.min(g.W - 62, g.mx + 170), dy = g.H * .8, s = g.svg(4); g.ding({ id: 'dose', art: 'dose', x: dx, y: dy, w: 92, h: 104, fest: false, z: 3 });
    const st = g.ding({ id: 'stecker', art: 'stecker', x: dx - 28, y: dy - 1, w: 80, h: 68, zieh: true, z: 12, pad: 14 }); st.beiTipp = () => g.sag(st, 'Ziehen!', 1);
    st.beiZug = () => { if (!aus && abstand(st, { x: dx - 28, y: dy }) > 52) { aus = true; klang('strom'); g.funken(dx, dy, 12); b.mag('schock'); hs.zu({ rot: 70, y: by + 46 }, 500, 'huepf'); g.sag(b, 'Nein! Nicht den Stecker!'); } };
    st.beiAblage = () => { if (!aus) st.zu({ x: dx - 28, y: dy - 1 }, 180); };
    g.takt(() => { const a = `M${kx - 16} ${by + 56}C${kx - 10} ${g.H * .8} ${g.mx - 40} ${g.H * .98} ${st.x - 34} ${st.y}`; s.innerHTML = `<path d="${a}" fill="none" stroke="#1E062B" stroke-width="13" stroke-linecap="round"/><path d="${a}" fill="none" stroke="${aus ? '#7D7292' : '#FFC21A'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${aus ? 'none' : '10 14'}" stroke-dashoffset="${g.t * 70}"/>`; });
    b.beiTipp = () => { if (aus) return g.sieg(b); b.fest = false; b.druck(); hs.z = 20; klang('boing'); hs.zu({ x: b.x - 60, sx: 1.5, sy: 1.5 }, 130, 'raus').then(() => { klang('bumm'); b.zu({ x: g.W + 200, rot: 90 }, 350); g.fehler(); }); };
  },
},
/* 40 */ {
  name: 'Der Knopf des Grauens', ziel: 55, boss: true,
  start: 'GENUG! Jetzt werde ich richtig groß. Und richtig sauer.',
  tipp: ['Drück nur das Pflaster, sobald es auftaucht. Bei Stacheln Finger weg.', 'Umgekehrt wie beim ersten Boss: Drück die roten „Weiter“, lass „Abbrechen“ fallen.', 'Nicht drücken! Streichle ihn: sanft auf ihm hin und her reiben.'],
  sieg: 'Niemand hat mich je gestreichelt. Freunde? Bis auf Weiteres.',
  los(g) {
    g.freiTippen = true; const teil = g.mem.teil || 1, gross = { x: g.mx, w: Math.min(360, g.W * .86), h: 172 }, krone = b => b.dazu(ART.krone, 'width:132px;height:78px;left:50%;margin-left:-66px;top:-112px');
    if (teil === 1) {
      const hp = g.hp('Knopf des Grauens (1 von 3)', 5), b = g.btn({ id: 'boss', y: g.H * .46, ...gross, laune: 'wut', boss: true, farbe: 'rot', z: 10, pad: 0 }); krone(b);
      const n = 14, zack = g.ding({ x: b.x, y: b.y, w: b.w + 120, h: b.h + 120, fest: false, z: 6, s: .6, html: svg(`${b.w + 120} ${b.h + 120}`, Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, W = b.w / 2 + 60, H = b.h / 2 + 60, c = Math.cos(a), s = Math.sin(a), p = (r, d) => `${(W + Math.cos(a + d) * (W - r)).toFixed(0)} ${(H + Math.sin(a + d) * (H - r)).toFixed(0)}`; return `<path d="M${p(0, 0)}L${p(70, .2)}L${p(70, -.2)}z" fill="${i % 2 ? '#FFC21A' : '#fff'}" stroke="${i % 2 ? '#FFC21A' : '#fff'}" stroke-width="4" stroke-linejoin="round"/>`; }).join('')) });
      const pf = g.ding({ id: 'pflaster', art: 'pflaster', x: b.x, y: b.y, w: 76, h: 76, z: 14, pad: 8, op: 0 }); pf.fest = false; let stachel = false, t = .8, i = 0, ox = 0, oy = 0;
      const naechste = () => { i++; stachel = i % 3 === 0; b.el.dataset.stachel = +stachel; if (stachel) { t = 1.5; pf.op = 0; pf.fest = false; b.mag('wut'); zack.zu({ s: 1 }, 180, 'zurueck'); klang('knack'); g.sag(b, wahl(['STACHELIG!', 'Fass mich doch an!']), 1); } else { t = 2; zack.zu({ s: .6 }, 150); ox = zufall(-.38, .38) * b.w; oy = wahl([-.06, .34]) * b.h; pf.op = 1; pf.fest = true; pf.s = 0; pf.zu({ s: 1 }, 200, 'zurueck'); b.mag('frech'); } };
      g.takt(dt => { b.x = g.mx + Math.sin(g.t * 1.1) * Math.min(70, (g.W - b.w) / 2 - 2); b.y = g.H * .5 + Math.sin(g.t * 1.7) * 14; zack.x = b.x; zack.y = b.y; pf.x = b.x + ox; pf.y = b.y + oy; if ((t -= dt) <= 0) naechste(); });
      pf.beiTipp = () => { pf.fest = false; pf.op = 0; klang('bumm'); b.kurz('schock', .6).spiel('zitter'); g.funken(pf.x, pf.y, 16); t = .45; if (!hp.minus()) { g.mem.teil = 2; g.zu = true; b.mag('schock'); klang('stern', 1); setTimeout(() => !g.ende && g.host.nochmal(), 800); } };
      b.beiTipp = () => g.patzer(stachel ? 'AUTSCH? Gut. Dafür sind Stacheln da.' : 'Da ist mein Panzer. Bandagen sind woanders.');
    } else if (teil === 2) {
      let g2 = false;
      spuckBoss(g, { name: 'Knopf des Grauens (2 von 3)', gut: 'Weiter', leben: 5, w: gross.w * .9, h: 150, farbe: 'rot', deko: krone, keinLabel: true, schlecht: ['„Abbrechen“ war beim ersten Boss! Hier nicht!', 'Umgekehrt! Alles umgekehrt! Hahaha!', 'Weiß ist diesmal die Falle.'], ende: 'Nein … nein, nein, nein …' }, b => { b.beiTipp = null; b.zu({ s: .4, y: g.my }, 1100, 'beide').then(() => { if (g2) return; g2 = true; g.mem.teil = 3; g.host.nochmal(); }); klang('heul'); });
      g.sag(g.haupt, 'Diesmal ist alles andersrum!', 1.8);
    } else {
      let lieb = 0, fertig = false; const b = g.btn({ id: 'weiter', label: 'Schnief', x: g.mx, y: g.my + 10, w: 200, h: 88, laune: 'traurig', spaet: true, pad: 14 }), s = g.schild('Er ist wieder ganz klein.', g.my - 170);
      g.nach(.5, () => g.sag(b, 'Alle wollen immer nur DRÜCKEN.', 3.5));
      g.jede(.55, () => { if (fertig) return; const li = Math.random() < .5 ? -1 : 1, t = g.ding({ art: 'traene', x: b.x + li * 28, y: b.y - 38, w: 16, h: 22, fest: false, z: 12 }); t.zu({ x: b.x + li * 74, y: b.y + 120, op: 0 }, 900, 'rein').then(() => t.weg()); });
      g.beiWeg = (p, v) => { if (fertig || !b.trifft(p, 14)) return; lieb += Math.min(50, abstand(p, v)); if (lieb > 300 && lieb < 700) { b.mag('neutral'); b.text = 'Oh?'; } if (lieb > 950) { fertig = true; b.mag('liebe').spiel('huepf'); b.text = 'Weiter'; s.setz('Er ist gar nicht so übel.'); klang('sieg'); g.sag(b, 'Na gut. Du darfst mich drücken. Aber nett.', 6); g.funken(b.x, b.y, 40); } };
      b.beiTipp = () => fertig ? g.sieg(b) : (klang('heul'), g.patzer(wahl(['Ja, hau nur drauf. Machen ja alle.', 'Schon wieder drücken. Nie mal … streicheln.', 'Aua. Diesmal innerlich.'])));
    }
  },
},
];
