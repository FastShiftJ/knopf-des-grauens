import { zufall, wahl, mischen, klemme, abstand } from '../engine.js';
import { klang } from '../ton.js';
import { ART } from '../art.js';

export const AGB = 'Allgemeine Knopfbedingungen';

export default [
/* 1 */ {
  name: 'Ganz harmlos', ziel: 6,
  start: 'Hallo! Ich bin ein ganz normaler Knopf. Drück ruhig.',
  tipp: 'Drück ihn einfach immer wieder. Nach dem vierten Mal gibt er auf.',
  sieg: 'Das zählt nicht. Ich war noch nicht warm.',
  los(g) {
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my }); let n = 0;
    b.beiTipp = () => {
      n++;
      if (n === 4) return g.sieg(b);
      b.druck().spiel('huepf'); klang('boing');
      b.text = ['Wirklich?', 'Ganz sicher?', 'Na gut …'][n - 1]; b.mag(['schock', 'frech', 'muede'][n - 1]);
      g.sag(b, ['Autsch. War das Absicht?', 'Überleg’s dir noch mal.', 'Du hast ja sonst nichts vor.'][n - 1]);
    };
  },
},
/* 2 */ {
  name: 'Fersengeld', ziel: 10,
  start: 'Ich hab Beine. Wusstest du das? Ich auch nicht!',
  tipp: 'Bleib ihm auf den Fersen. Nach fünf Sprints hat er Seitenstechen und bleibt stehen.',
  sieg: 'Ich hab dich gewinnen lassen. Wegen der Seite.',
  los(g) {
    g.freiTippen = true; let puste = 5, pause = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 170, h: 76 });
    const weg = () => {
      if (!puste || pause > 0) return;
      puste--; pause = .36; let ziel, best = -1;
      for (let i = 0; i < 16; i++) { const c = { x: zufall(95, g.W - 95), y: zufall(75, g.H - 60) }, d = Math.min(abstand(c, g.ptr), 330) + zufall(0, 90); if (d > best) { best = d; ziel = c; } }
      b.rennt(true).mag('angst'); klang('quiek');
      b.zu(ziel, 280).then(() => {
        b.rennt(false).mag(puste ? 'lacht' : 'muede');
        if (!puste) { b.dazu(ART.schweiss, 'width:16px;height:22px;right:18%;top:-14px'); b.dazu(ART.schweiss, 'width:12px;height:17px;left:14%;top:2px'); g.sag(b, 'Puh … Seiten… stechen …'); }
        else if (puste === 3) g.sag(b, 'Zu langsam!', 1);
      });
    };
    b.beiTipp = () => puste ? weg() : pause <= 0 && g.sieg(b);
    g.beiWeg = (p, v, e) => { if (e.pointerType === 'mouse' && abstand(p, b) < 125) weg(); };
    g.takt(dt => pause -= dt);
  },
},
/* 3 */ {
  name: 'Bäumchen, wechsel dich', ziel: 6,
  start: 'Zwei Knöpfe. Fünfzig Prozent Chance. Hihi.',
  tipp: 'Er tauscht genau dann, wenn du drückst. Drück also auf „Abbrechen“.',
  sieg: 'Du hast MICH gedrückt, indem du mich NICHT gedrückt hast?!',
  fehler: ['Abgebrochen! Genau wie dein Plan.', 'Ups. Warst du nicht eben noch woanders?', 'Und zack. Und wieder zack.'],
  los(g) {
    const w = Math.min(190, g.W * .44), d = Math.min(130, g.W * .245);
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx - d, y: g.my, w, fs: 25 }), a = g.btn({ id: 'abbrechen', label: 'Abbrechen', farbe: 'weiss', x: g.mx + d, y: g.my, w, fs: 25, laune: 'neutral' });
    const tausch = () => { klang('husch'); const x = b.x; b.zu({ x: a.x }, 120); return a.zu({ x }, 120); };
    b.beiTipp = () => { b.fest = a.fest = false; tausch().then(() => { a.druck(); g.fehler(); }); };
    a.beiTipp = () => { b.fest = a.fest = false; tausch().then(() => g.sieg(b)); };
  },
},
/* 4 */ {
  name: 'Schrumpfkur', ziel: 9,
  start: 'Fass mich nicht an, sonst mach ich mich gaaanz klein.',
  tipp: 'Finger weg und warten. Wenn er wieder ganz groß ist, fühlt er sich sicher. Dann drück.',
  sieg: 'Mist. Geduld! Damit rechnet doch keiner.',
  fehler: ['Zu klein für dich! Und jetzt noch kleiner.', 'Ich bin ein Pixel. Ich bin nicht da.', 'Je mehr du tippst, desto weniger bin ich.'],
  los(g) {
    let v = 1, ruhe = 0, wach = false;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 230, h: 100 });
    const klein = () => { v = .16; ruhe = 1; wach = false; b.mag('angst'); klang('quiek'); b.zu({ s: v }, 200); };
    g.nach(.45, () => { klein(); g.sag(b, 'Huch! Du!', 1); });
    b.fest = false; g.nach(.4, () => b.fest = true);
    g.takt(dt => {
      if (wach || v === 1) return;
      if ((ruhe -= dt) > 0) return;
      v = Math.min(.999, v + dt * .24); b.s = v;
      if (v > .5) b.mag('neutral');
      if (v >= .999) { wach = true; b.mag('schlaf'); b.spiel('quetsch'); g.sag(b, 'Aaah. Endlich weg, der Finger.', 6); }
    });
    b.beiTipp = () => { if (wach) g.sieg(b); else { klein(); g.patzer(); } };
    g.leer = () => { klein(); g.patzer(); };
  },
},
/* 5 */ {
  name: 'Klein\u00ADgedrucktes', ziel: 6,
  start: 'Bitte erst alles sorgfältig lesen. Ich warte hier. Dahinter.',
  tipp: 'Der Zettel klebt nicht. Halte ihn fest und zieh ihn zur Seite.',
  sieg: 'Du hast das nicht gelesen. Keiner liest das je.',
  fehler: ['Das ist Papier. Papier hat Gefühle.', 'Lesen, nicht tippen.', 'Nichts zu sehen. Vor allem nicht dahinter.'],
  los(g) {
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, z: 5 });
    const z = g.ding({ id: 'zettel', cls: 'zettel', x: g.mx, y: g.my, w: Math.min(430, g.W - 26), h: 320, z: 20, rot: -1.5, zieh: true, pad: 0, html: `<h4>${AGB}</h4><p>§ 1 Der Knopf hat immer recht. § 2 Hat der Knopf einmal nicht recht, tritt § 1 in Kraft. § 3 Das Drücken des Knopfes erfolgt auf eigene Gefahr. § 4 Dieser Zettel lässt sich auf keinen Fall zur Seite schieben. Versuchen Sie es gar nicht erst.</p>` });
    z.beiTipp = () => { z.spiel('zitter'); g.patzer(); };
    z.beiGriff = () => klang('husch');
    b.beiTipp = () => g.sieg(b);
    g.takt(() => { b.y = g.my + (abstand(z, { x: g.mx, y: g.my }) < 40 ? -Math.max(0, Math.sin(g.t * 1.3)) * 142 : 0); });
  },
},
/* 6 */ {
  name: 'Fünfzig Knöpfe', ziel: 15,
  start: 'Neunundvierzig Cousins zu Besuch. Finde mich!',
  tipp: 'Lies genau: Nur auf einem einzigen Knopf steht „Weiter“ richtig geschrieben.',
  sieg: 'Verraten von der Rechtschreibung.',
  los(g) {
    g.freiTippen = true;
    const falsch = ['Weitre', 'Wieter', 'Heiter', 'Weiher', 'Walter', 'Weider', 'Eiter', 'Weite', 'Weiler', 'Welter', 'Zweiter', 'Breiter', 'Reiter', 'Leiter', 'Wetter', 'Vetter', 'Winter', 'Weizen', 'Weitet', 'Wärter', 'Witter', 'Weinen', 'Wieder', 'Water', 'Weiser'];
    const namen = mischen([...falsch, ...mischen(falsch).slice(0, 24)]), sp = g.schmal ? 5 : 10, ze = 50 / sp, platz = Math.floor(Math.random() * 50); namen.splice(platz, 0, 'Weiter');
    const cw = (g.W - 12) / sp, ch = Math.min(74, (g.H - 24) / ze), oy = g.my - ch * ze / 2 + 4, farben = ['rot', 'blau', 'weiss', 'orange', 'lila', 'tuerkis'];
    namen.forEach((n, i) => {
      const echt = n === 'Weiter';
      const b = g.btn({ id: echt ? 'weiter' : 'cousin', label: n, x: 6 + cw * (i % sp + .5), y: oy + ch * (Math.floor(i / sp) + .5), w: cw - 7, h: ch - 17, fs: Math.min(17, cw * .215), stumm: true, pad: 2, laune: wahl(['neutral', 'frech', 'froh']), farbe: wahl(farben) });
      if (echt) g.haupt = b;
      b.beiTipp = () => echt ? g.sieg(b) : (b.druck().spiel('nein').kurz('wut', 1.5), g.patzer(wahl([`Das war ${n}. ${n} ist jetzt beleidigt.`, `„${n}“. Fast. Also gar nicht.`, `${n} lässt grüßen. Ich nicht.`])));
    });
  },
},
/* 7 */ {
  name: 'Fallobst', ziel: 10,
  start: 'Schwerkraft! Das ist wie Weglaufen, nur bequemer.',
  tipp: 'Zieh die Matratze unter die Linie, auf der er herunterfällt. Dann drück ihn.',
  sieg: 'Weich gelandet. Hart verloren.',
  fehler: ['Im Flug? Träum weiter.', 'Festhalten kann man nur, was liegt.', 'Wusch! Schon weg.'],
  los(g) {
    const x0 = zufall(g.W * .28, g.W * .5), b = g.btn({ id: 'weiter', label: 'Weiter', x: x0, y: -60, w: 150, h: 68, laune: 'schock' });
    const l = g.svg(1); l.innerHTML = `<path d="M${x0} 0V${g.H + 60}" stroke="#fff" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round" opacity=".8"/>`;
    const m = g.ding({ id: 'matratze', art: 'matratze', x: g.W - 95, y: g.H - 50, w: 170, h: 60, zieh: true, z: 8, pad: 12 });
    let vy = 0, liegt = false;
    m.beiTipp = () => {};
    m.beiGriff = () => klang('tipp');
    g.takt(dt => {
      if (liegt) { b.y = m.y - 54; return; }
      const alt = b.y; vy += 620 * dt; b.y += vy * dt; b.rot = Math.sin(g.t * 9) * 14;
      const o = m.y - 50;
      if (alt <= o + 12 && b.y >= o - 4 && Math.abs(m.x - b.x) < 95) { liegt = true; b.rot = 0; b.y = m.y - 54; m.zieh = false; m.fest = false; b.mag('muede').spiel('huepf'); m.spiel('quetsch'); klang('boing'); g.sag(b, 'Oh. Gemütlich.'); return; }
      if (b.y > g.H + 170) { b.y = -90; vy = 0; klang('husch'); }
    });
    b.beiTipp = () => liegt ? g.sieg(b) : (b.kurz('lacht'), g.patzer());
  },
},
/* 8 */ {
  name: 'Hungerstreik', ziel: 9,
  start: 'Dieser Knopf verwendet Kekse. Ohne Kekse kein Weiter.',
  tipp: 'Zieh alle drei Kekse in seinen Mund. Nur Kekse!',
  sieg: 'Mit vollem Bauch streitet sich’s so schlecht.',
  fehler: ['Erst essen, dann drücken.', 'Hörst du das Knurren? Das bin ich.', 'Mit leerem Magen gebe ich nichts her.'],
  los(g) {
    let satt = 0;
    const b = g.btn({ id: 'weiter', label: 'Hunger!', x: g.mx, y: g.H * .32, w: 220, h: 118, fs: 30, laune: 'traurig' }); b.mund('auf');
    const sachen = mischen(['keks', 'keks', 'keks', 'socke', 'kaktus']), n = g.W < 420 ? 3 : 5;
    sachen.forEach((art, i) => {
      const r = Math.floor(i / n), inR = r ? 5 - n : Math.min(5, n), x = g.mx + ((i % n) - (inR - 1) / 2) * Math.min(120, g.W / n), y = g.H - (n === 5 ? 80 : 150 - r * 88);
      const e = g.ding({ id: art, art, x, y, w: 68, h: 68, zieh: true, z: 20, pad: 8 });
      e.beiTipp = () => e.spiel('quetsch');
      e.beiZug = () => { if (abstand(e, b) < 150) b.mund('auf'); };
      e.beiAblage = () => {
        if (!b.trifft(e, 14)) { e.zu({ x, y }, 260, 'zurueck'); return; }
        if (art !== 'keks') { g.haupt.kurz('schock'); return g.fehler(art === 'socke' ? 'Eine SOCKE? Ich bin ein Knopf, kein Wäschekorb!' : 'Ein Kaktus. Danke. Meine Zunge heißt jetzt Igel.'); }
        e.weg(); satt++; klang('mampf'); b.spiel('quetsch'); b.zeigLaune('froh');
        if (satt === 3) { b.text = 'Weiter'; b.mag('froh'); g.sag(b, 'Mmmh. Na schön.'); } else { b.text = satt === 1 ? 'Mehr!' : 'Noch einen!'; g.nach(.4, () => b.mund('auf')); }
      };
    });
    b.beiTipp = () => satt === 3 ? g.sieg(b) : g.patzer();
  },
},
/* 9 */ {
  name: 'Schlafmütze', ziel: 7,
  start: 'Chrrr … noch fünf … Jahre …',
  tipp: 'Drück schnell hintereinander auf den Wecker, bis er die Augen aufmacht. Dann auf ihn.',
  sieg: 'Ich hatte gerade von einer Welt ohne Finger geträumt.',
  fehler: ['Zzz … Anrufbeantworter … piep …', 'Zzz … bitte später drücken … zzz', 'Zzz … bin im Homeoffice … zzz'],
  los(g) {
    let laut = 0, wach = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.H * .36, w: 220, h: 98, laune: 'schlaf' });
    const m = b.dazu(ART.muetze, 'width:94px;height:68px;left:50%;margin-left:-58px;top:-70px');
    const w = g.ding({ id: 'wecker', art: 'wecker', x: g.mx, y: g.H - 95, w: 100, h: 112, pad: 12 });
    g.jede(1.6, () => { if (!wach) { b.spiel('quetsch'); klang('schnarch'); } });
    w.beiTipp = () => {
      klang('klingel'); w.spiel('zitter'); if (wach) return;
      laut += 1; b.spiel('zitter');
      if (laut >= 3) { wach = 5; laut = 0; m.style.display = 'none'; b.mag('schock').spiel('huepf'); g.sag(b, 'BIN WACH! Was? Wo? Wer?'); }
      else if (laut >= 2) b.mag('blinzel');
    };
    g.takt(dt => {
      if (wach > 0) { if ((wach -= dt) <= 0) { wach = 0; m.style.display = ''; b.mag('schlaf'); g.sag(b, 'Na dann … zzz'); } }
      else if (laut > 0) { laut = Math.max(0, laut - dt * .9); if (laut < 1) b.mag('schlaf'); }
    });
    b.beiTipp = () => wach > 0 ? g.sieg(b) : g.patzer();
  },
},
/* 10 */ {
  name: 'Der Oberknopf', ziel: 25, boss: true,
  start: 'Mein Chef. Er spuckt. Gegen „Abbrechen“ ist er allergisch.',
  tipp: 'Drück die weißen „Abbrechen“, dann fliegen sie zurück. Rote „Weiter“ einfach fallen lassen.',
  sieg: 'Du hast meinen Chef gefeuert. Ich … kriege ich jetzt frei?',
  los(g) { spuckBoss(g, { name: 'Der Oberknopf', gut: 'Abbrechen', leben: 6, w: Math.min(330, g.W * .8), h: 150, deko: b => b.dazu(ART.krawatte, 'width:46px;height:92px;left:50%;margin-left:-23px;top:94%;z-index:-1'), schlecht: ['„Weiter“ war der Köder. Lecker, oder?', 'So leicht macht’s dir der Chef nicht.', 'Rot ist hier die Falle.'], ende: 'Ich … kündige …' }, b => { b.beiTipp = () => g.sieg(b); }); },
},
];

// Wird in Level 10 und (umgedreht!) in Level 40 benutzt
export function spuckBoss(g, o, fertig, alt) {
  g.freiTippen = true;
  const hp = g.hp(o.name, o.leben);
  const b = alt || g.btn({ id: 'boss', label: '', x: g.mx, y: 186, w: o.w, h: o.h, laune: 'wut', boss: true, farbe: o.farbe || 'dunkel', z: 6 });
  o.deko?.(b);
  let phase = true, beutel = [], n = 0;
  const treffer = p => {
    p.fest = false; p.flug = true; klang('schuss'); p.mag('lacht');
    p.zu({ x: b.x, y: b.y, rot: 540 }, 300, 'rein').then(() => {
      p.weg(); if (!phase) return;
      klang('bumm'); b.kurz('schock', .5).spiel('zitter'); g.funken(b.x, b.y, 16);
      if (hp.minus() <= 0) {
        phase = false; g.ents.filter(e => e.schuss).forEach(e => e.weg()); g.stopp(uhr);
        g.nach(.3, () => { hp.weg(); b.mag('muede'); g.sag(b, o.ende); fertig(b); if (!o.keinLabel) { b.text = 'Weiter'; b.el.style.setProperty('--fs', b.h * .3 + 'px'); } });
      }
    });
  };
  const spuck = () => {
    if (!phase) return;
    if (!beutel.length) beutel = n ? mischen([1, 1, 0]) : [1, 1, 0];
    const gut = beutel.shift(), label = gut ? o.gut : o.gut === 'Weiter' ? 'Abbrechen' : 'Weiter'; n++;
    b.mund('auf'); g.nach(.35, () => phase && b._kurz <= 0 && b.mund('wut')); klang('plopp');
    const p = g.btn({ id: 'schuss-' + label.toLowerCase(), label, x: b.x, y: b.y + b.h * .3, w: 128, h: 54, fs: 19, stumm: true, farbe: label === 'Weiter' ? 'rot' : 'weiss', laune: 'neutral', z: 20 + n, pad: 10 });
    p.schuss = true; p.vx = zufall(-1, 1) * (g.W / 2 - 75) / 2.2; p.vy = 40;
    p.beiTipp = () => { if (gut) treffer(p); else { p.fest = false; p.kurz('lacht', 2); p.vy = 500; b.kurz('lacht', .8); g.patzer(o.schlecht[(o.i = (o.i ?? -1) + 1) % o.schlecht.length]); } };
  };
  g.nach(.5, spuck); const uhr = g.jede(1, spuck);
  g.takt(dt => {
    if (phase) { b.x = g.mx + Math.sin(g.t * .9) * Math.min(60, (g.W - b.w) / 2 - 6); }
    for (const p of [...g.ents]) if (p.schuss && !p.flug) { p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 70 || p.x > g.W - 70) p.vx *= -1; p.x = klemme(p.x, 70, g.W - 70); if (p.y > g.H + 80) p.weg(); }
  });
  b.beiTipp = () => { if (phase) { b.kurz('lacht'); g.patzer('Der kitzelt nur. Wirf was zurück!'); } };
}
