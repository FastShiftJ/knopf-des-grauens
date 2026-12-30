import { zufall, wahl, mischen, klemme, abstand } from '../engine.js';
import { klang } from '../ton.js';
import { ART } from '../art.js';
import { AGB } from './kapitel1.js';

export default [
/* 11: Umkehrung von Level 3 */ {
  name: 'Derselbe Trick nochmal', ziel: 4,
  start: 'Kennst du ja schon: „Abbrechen“ drücken, fertig. Oder?',
  tipp: 'Diesmal tauscht er nicht. Drück einfach ganz normal auf „Weiter“.',
  sieg: 'Du hast mir einfach geglaubt? Wie unhöflich.',
  fehler: ['Abbrechen heißt Abbrechen. Steht doch drauf.', 'Denselben Trick zweimal? Ich hab auch meinen Stolz.', 'Du denkst zu viel. Denk weniger.'],
  los(g) {
    const w = Math.min(190, g.W * .44), d = Math.min(130, g.W * .245);
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx - d, y: g.my, w, fs: 25 }), a = g.btn({ id: 'abbrechen', label: 'Abbrechen', farbe: 'weiss', x: g.mx + d, y: g.my, w, fs: 25, laune: 'neutral' });
    g.nach(.6, () => g.sag(b, 'Na los. Du weißt ja, wie’s geht.', 3));
    a.beiTipp = () => { a.druck(); g.fehler(); };
    b.beiTipp = () => g.sieg(b);
  },
},
/* 12: Umkehrung von Level 5 */ {
  name: 'Klein\u00ADgedrucktes 2', ziel: 8,
  start: 'Oh nein, wieder ein Zettel. Und ich dahinter. Hilfe. Hihi.',
  tipp: 'Lass den Zettel hängen! In § 7 steht das Wort „weiter“. Das ist der Knopf. Drück darauf.',
  sieg: 'Du … hast es GELESEN? Freiwillig?',
  fehler: ['Papier drücken bringt nichts. Lesen schon.', 'Da steht doch alles, was du brauchst.', 'Nicht jedes Wort ist ein Knopf.'],
  los(g) {
    const b = g.btn({ id: 'attrappe', label: 'Ätsch!', x: g.mx, y: g.my, z: 5 });
    const z = g.ding({ id: 'zettel', cls: 'zettel', x: g.mx, y: g.my, w: Math.min(430, g.W - 26), h: 320, z: 20, zieh: true, pad: 0, html: `<h4>${AGB}, Teil 2</h4><p>§ 5 Hinter diesem Zettel steckt ganz bestimmt der Knopf. § 6 Bitte kräftig ziehen. § 7 Wer trotzdem lieber <em>weiter</em> lesen will, ist selber schuld. § 8 Es gibt keinen § 8.</p>` });
    const wort = z.el.querySelector('em'); wort.dataset.id = 'wort';
    g.jede(3.2, () => { wort.classList.add('auf'); g.nach(1, () => wort.classList.remove('auf')); });
    z.beiTipp = p => {
      if (z.teil('em', p, 11)) { wort.style.cssText = 'background:#FF2E55;color:#fff;border-radius:8px;padding:2px 6px'; wort.classList.add('auf'); g.haupt = z; const r = wort.getBoundingClientRect(), m = g.lokal(r.x + r.width / 2, r.y + r.height / 2); return g.sieg({ x: m.x, y: m.y }); }
      z.spiel('zitter'); g.patzer();
    };
    z.beiZug = () => { if (abstand(z, { x: g.mx, y: g.my }) > 105) { b.mag('lacht'); g.sag(b, 'Reingefallen!'); g.fehler('Dahinter? Das war vor sieben Leveln. Ich lerne dazu.'); } };
    z.beiAblage = () => z.zu({ x: g.mx, y: g.my }, 250, 'zurueck');
    g.takt(() => { if (!z.wirdGezogen) b.y = g.my - Math.max(0, Math.sin(g.t * 1.3)) * 142; });
  },
},
/* 13: Umkehrung von Level 9 */ {
  name: 'Auf Zehenspitzen', ziel: 13,
  start: 'Chrrr … wehe, du weckst mich … chrrr …',
  tipp: 'Finger weg vom Wecker! Drück ihn dreimal, und zwar immer nur, während er laut schnarcht.',
  sieg: 'Du hast mich im SCHLAF gedrückt? Das ist ein neues Tief.',
  los(g) {
    g.freiTippen = true; let phase = 0, t = .9, n = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 240, h: 106, laune: 'schlaf' });
    const m = b.dazu(ART.muetze, 'width:100px;height:73px;left:50%;margin-left:-62px;top:-76px'), d = b.dazu(ART.decke, 'left:-6%;top:42%;width:112%;height:84%');
    const chr = g.schild('', g.my - 150, { gross: true, z: 30, id: 'chrrr' });
    const w = g.ding({ id: 'wecker', art: 'wecker', x: g.schmal ? g.mx : g.mx + 230, y: g.schmal ? g.H - 65 : g.my + 60, w: 84, h: 94 });
    w.beiTipp = () => { klang('klingel'); w.spiel('zitter'); b.mag('wut'); g.fehler('Ein WECKER? Zum SCHLEICHEN? Genial.'); };
    g.takt(dt => {
      if (phase === 1) { b.sy = 1 + Math.sin(g.t * 26) * .035; b.sx = 1 - Math.sin(g.t * 26) * .02; }
      if ((t -= dt) > 0) return;
      phase = 1 - phase; b.sx = b.sy = 1;
      if (phase) { t = 1.35; b.mag('schlaf'); b.mund('schock'); chr.setz('CHRRRRRR!'); chr.spiel('zitter'); klang('schnarch'); }
      else { t = 1.25; chr.setz(''); g.nach(.22, () => { if (!phase) b.mag('blinzel'); }); }
      b.el.dataset.laut = phase;
    });
    b.beiTipp = () => {
      if (!phase && t < 1.0) { b.mag('wut'); return g.fehler(wahl(['Ich hab dich GEHÖRT.', 'Wer ist da?! Ach, du. Natürlich du.', 'In der Stille hört man jeden Finger.'])); }
      n++; b.druck(); klang('plopp');
      if (n === 1) { m.animate([{ transform: 'none' }, { transform: 'translate(120px,-160px) rotate(200deg)', opacity: 0 }], 500).onfinish = () => m.remove(); }
      else if (n === 2) { d.animate([{ transform: 'none' }, { transform: 'translateY(240px)', opacity: 0 }], 450).onfinish = () => d.remove(); }
      else g.sieg(b);
    };
  },
},
/* 14 */ {
  name: 'Mausetot', ziel: 8,
  start: '… (Dieser Knopf ist leider verstorben.) …',
  tipp: 'Kitzle ihn: Reib schnell auf ihm hin und her. Sobald er lacht, drück ihn.',
  sieg: 'Kitzeln ist laut Knopfgesetz verboten. Glaub ich.',
  fehler: ['… (reagiert nicht, ist ja tot) …', '… (immer noch tot, sehr überzeugend) …', '… (Tote soll man nicht drücken) …'],
  los(g) {
    g.freiTippen = true; let kitzel = 0, lacht = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, w: 230, h: 100, laune: 'tot', farbe: 'grau', spaet: true, rot: 172 });
    const s = g.schild('Hier liegt ein guter Knopf. Nicht drücken, nicht kitzeln.', 66);
    g.beiWeg = (p, v) => { if (lacht <= 0 && b.trifft(p, 12)) { kitzel += Math.min(60, abstand(p, v)); if (kitzel > 260) { b.zeigLaune('angst'); b.rot = 172 + Math.sin(g.t * 40) * 4; } if (Math.random() < .12) klang('kicher'); } };
    g.takt(dt => {
      if (lacht > 0) { lacht -= dt; b.rot = Math.sin(g.t * 22) * 7; if (lacht <= 0) { b.mag('tot'); b.zu({ rot: 172 }, 300); g.sag(b, '… wieder tot.'); kitzel = 300; } return; }
      kitzel = Math.max(0, kitzel - 130 * dt); if (kitzel < 200) b.zeigLaune('tot');
      if (kitzel > 850) { lacht = 3.5; kitzel = 0; b.mag('lacht'); b.rot = 0; ['--c', '--cs', '--ct'].forEach((k, i) => b.el.style.setProperty(k, ['#FF2E55', '#B00E3C', '#fff'][i])); g.sag(b, 'HAHAHA! Aufhören! Ich leb ja!', 3); klang('kicher'); s.setz('Hier lacht ein schlechter Schauspieler.'); }
    });
    b.beiTipp = () => lacht > 0 ? g.sieg(b) : g.patzer();
  },
},
/* 15 */ {
  name: 'Das Zauberwort', ziel: 9,
  start: 'Ich will höflich gefragt werden. Wie heißt das Zauberwort?',
  tipp: 'Tippe die Buchstaben nacheinander an: B, I, T, T, E.',
  sieg: 'Oh. Das … hat noch nie jemand zu mir gesagt.',
  los(g) {
    g.freiTippen = true; let wort = '', gewaehlt = [], fertig = false;
    const b = g.btn({ id: 'weiter', label: 'Wie bitte?', x: g.mx, y: g.H * .24, w: 230, h: 96, fs: 27 });
    const fb = Math.min(52, (g.W - 60) / 7), fach = [0, 1, 2, 3, 4, 5].map(i => g.ding({ cls: 'fach', x: g.mx + (i - 2) * (fb + 6), y: g.H * .47, w: fb, h: 58, fest: false, html: '<span></span>' }));
    fach[5].op = 0;
    const zeig = () => { fach[5].op = wort.length > 5 || 'SOFORT'.startsWith(wort) && wort ? 1 : 0; fach.forEach((f, i) => { f.in.firstChild.textContent = wort[i] || ''; f.el.classList.toggle('voll', !!wort[i]); }); };
    const leeren = () => { wort = ''; gewaehlt.forEach(k => k.el.classList.remove('aus')); gewaehlt = []; zeig(); };
    const kw = Math.min(76, (g.W - 30) / 5);
    mischen([...'SOFORTBITE']).forEach((c, i) => {
      const k = g.ding({ id: 'b-' + c, cls: 'kachel', html: c, x: g.mx + (i % 5 - 2) * kw, y: g.H * .68 + Math.floor(i / 5) * 78, w: kw - 9, h: 62, pad: 4 });
      k.beiTipp = () => {
        if (fertig || gewaehlt.includes(k)) return;
        const neu = wort + c; klang('tipp'); k.spiel('quetsch');
        if (!'BITTE'.startsWith(neu) && !'SOFORT'.startsWith(neu)) { leeren(); return g.patzer(wahl([`„${neu}“? Gesundheit.`, `„${neu}“ ist kein Wort. Und schon gar kein nettes.`])); }
        wort = neu; gewaehlt.push(k); k.el.classList.add('aus'); zeig();
        if (wort === 'SOFORT') return g.fehler('SOFORT?! So redet man nicht mit einem Knopf.');
        if (wort === 'BITTE') { fertig = true; b.text = 'Weiter'; b.mag('liebe').spiel('huepf'); g.sag(b, 'Ooooh. So lieb.'); klang('sieg'); }
      };
    });
    b.beiTipp = () => fertig ? g.sieg(b) : g.patzer('Nicht drücken. Fragen. Mit Buchstaben.');
  },
},
/* 16 */ {
  name: 'Lügenknöpfe', ziel: 30,
  start: 'Zwei von uns lügen. Oder drei. Oder ich, gerade eben.',
  tipp: 'Runde 1: Es ist der, der „Ich bin es nicht“ sagt (gelogen!). Runde 2: Es ist der mit „Ich bin es“.',
  sieg: 'Du hast LOGIK benutzt. In einem Knopfspiel. Schäm dich.',
  los(g) {
    g.freiTippen = true; const runde = g.mem.runde || 1, F = [['Rot', 'rot'], ['Blau', 'blau'], ['Gelb', 'gelb']];
    g.schild(runde === 1 ? 'Runde 1: Genau EINER sagt die Wahrheit.' : 'Runde 2: Genau EINER lügt.', 34, { h: 56 }); g.schild('Wer ist der echte Knopf?', 76, { h: 30 });
    const f = mischen(F), [A, B] = f;
    // Runde 1: B ist echt. Runde 2: A ist echt. (Nachgerechnet, jeweils nur eine Lösung.)
    const saetze = runde === 1 ? ['Ich bin es.', 'Ich bin es nicht.', `${A[0]} ist es nicht.`] : ['Ich bin es.', 'Ich bin es nicht.', `${B[0]} ist es.`], echt = runde === 1 ? 1 : 0;
    const platz = mischen([0, 1, 2]), st = Math.min(128, (g.H - 110) / 3);
    f.forEach(([n, farbe], i) => {
      const b = g.btn({ id: i === echt ? 'weiter' : 'luegner', farbe, label: saetze[i], x: g.mx, y: 100 + st * (platz[i] + .62), w: Math.min(350, g.W - 30), h: 76, fs: 24, laune: wahl(['frech', 'neutral', 'froh']) });
      b.el.dataset.name = n; if (i === echt) g.haupt = b;
      b.beiTipp = () => {
        if (i !== echt) { b.druck(); return g.fehler(`${n}? Gelogen! Zähl nochmal nach.`); }
        if (runde === 1) { g.mem.runde = 2; g.zu = true; b.druck().mag('schock'); klang('stern', 1); g.funken(b.x, b.y); setTimeout(() => !g.ende && g.host.nochmal(), 700); } else g.sieg(b);
      };
    });
  },
},
/* 17: Umkehrung von Level 2 */ {
  name: 'Knopfterling', ziel: 9,
  start: 'Müde werden war Level 2. Jetzt hab ich FLÜGEL!',
  tipp: 'Hinterherjagen bringt nichts. Zieh das Netz über ihn, dann drück ihn.',
  sieg: 'Bitte nicht aufspießen. Ich bin eine seltene Art.',
  fehler: ['Flatter, flatter! Müde? Ich? Nie wieder.', 'Mit bloßen Händen? Wie niedlich.', 'Flügel schlagen Finger.'],
  los(g) {
    g.freiTippen = true; let fest = false, hops = 0;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: 120, w: 124, h: 56, fs: 20, z: 12 });
    const fl = [b.dazu(ART.fluegel, 'width:60px;height:70px;right:86%;top:-24px;transform-origin:100% 60%;z-index:-1'), b.dazu(ART.fluegel, 'width:60px;height:70px;left:86%;top:-24px;transform-origin:0 60%;scale:-1 1;z-index:-1')];
    const an = fl.map((e, i) => e.animate([{ transform: 'rotate(18deg) scaleX(1)' }, { transform: 'rotate(-16deg) scaleX(.5)' }], { duration: 130, iterations: Infinity, direction: 'alternate' }));
    const n = g.ding({ id: 'netz', art: 'netz', x: 90, y: g.H - 100, w: 130, h: 170, z: 20, zieh: true, hoch: false });
    let w = zufall(0, 6); n.beiTipp = () => {}; n.beiGriff = () => klang('husch');
    g.takt(dt => {
      if (fest) { b.x += (n.x - b.x) * .3; b.y += (n.y - 38 - b.y) * .3; return; }
      hops = Math.max(0, hops - dt); w += dt * (1.05 + hops * 2);
      b.x = g.mx + Math.sin(w) * (g.W / 2 - 85); b.y = g.H * .42 + Math.sin(w * 2.3) * g.H * .22; b.rot = Math.cos(w) * 10;
      if (n.wirdGezogen && Math.abs(b.x - n.x) < 56 && Math.abs(b.y - (n.y - 38)) < 42) { fest = true; n.fest = false; n.wirdGezogen = false; b.z = 19; b.rot = 0; b.mag('schock'); an.forEach(a => a.cancel()); klang('plopp'); n.spiel('quetsch'); g.sag(b, 'Hey! Ich stehe unter Naturschutz!'); }
    });
    b.beiTipp = () => { if (fest) return g.sieg(b); hops = .8; klang('quiek'); g.patzer(); };
  },
},
/* 18 */ {
  name: 'Knopf nicht gefunden', ziel: 9,
  start: 'Huch, alles kaputt. (Nein. Das hab ich gemalt.)',
  tipp: 'Das X macht zwei neue Fenster. Drück bei jedem oben auf den kleinen Strich, dann klappt es weg.',
  sieg: 'Minimieren! Der langweiligste Knopf hat gewonnen.',
  los(g) {
    g.freiTippen = true;
    const b = g.btn({ id: 'weiter', label: 'Weiter', x: g.mx, y: g.my, z: 4 }), w = Math.min(310, g.W - 44); let zahl = 0, klein = 0;
    const T = [['Fehler 404', 'Knopf nicht gefunden. Haben Sie schon unter dem Sofa geschaut?'], ['Fehler 0815', 'Ein Fehler ist aufgetreten. Er hat sich dabei wehgetan.'], ['Update', 'Knopf wird schlimmer. Bitte warten Sie 900 Jahre.'], ['Warnung', 'Ihr Finger ist veraltet. Bitte installieren Sie einen neuen.'], ['Glückwunsch', 'Sie sind der 1. Besucher! Es gibt nichts zu gewinnen.'], ['Fehler 7', 'Dieses Fenster hat keinen Inhalt. Dieser Satz ist gelogen.']];
    const sym = d => `<svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round">${d}</svg>`;
    const auf = (x, y) => {
      const [t, s] = T[zahl % T.length]; zahl++;
      const f = g.ding({ id: 'fenster', cls: 'fenster', x: klemme(x, w / 2 + 6, g.W - w / 2 - 6), y: klemme(y, 95, g.H - 135), w, h: 168, z: 20 + zahl, pad: 0, html: `<header><span>${t} (Attrappe)</span><u data-k="min">${sym('<path d="M4 15h12"/>')}</u><u data-k="max">${sym('<rect x="4" y="4" width="12" height="12" rx="1"/>')}</u><u data-k="zu">${sym('<path d="M5 5l10 10M15 5L5 15"/>')}</u></header><p>${s}</p><span class="ok" data-k="ok">Nicht OK</span>` });
      f.beiTipp = p => {
        const k = f.teil('[data-k]', p, 1)?.dataset.k;
        if (k === 'min') { klang('schnipp'); f.fest = false; f.id = 'taskleiste'; const n = klein++; f.zu({ s: .2, x: 40 + n % 5 * 68, y: g.H - 24 - Math.floor(n / 5) * 40, z: 3 }, 260); if (!g.ents.some(e => e.id === 'fenster')) { b.mag('schock'); g.sag(b, 'Oh. Hallo.'); } }
        else if (k === 'zu') { f.weg(); const offen = g.ents.filter(e => e.id === 'fenster').length; if (offen < 9) auf(f.x - 34, f.y - 26); if (offen < 8) auf(f.x + 30, f.y + 34); g.patzer(wahl(['Eins zu, zwei auf. Mathe!', 'X wie: x-tra Fenster.', 'Du fütterst sie. Hör auf.'])); }
        else if (k === 'max') { f.zu({ s: f.s > 1 ? 1 : 1.12 }, 200, 'zurueck'); g.patzer('GRÖSSER hilft? Interessante Theorie.'); }
        else if (k === 'ok') { f.spiel('nein'); g.patzer('Steht doch da: Nicht OK.'); }
        else f.spiel('zitter');
      };
    };
    [[-26, -52], [22, -18], [-12, 16], [18, 50]].forEach(([x, y], i) => i ? g.nach(i * .16, () => { klang('plopp'); auf(g.mx + x, g.my + y); }) : auf(g.mx + x, g.my + y));
    b.beiTipp = () => g.sieg(b);
  },
},
/* 19 */ {
  name: '99 Prozent', ziel: 9,
  start: 'Weiter wird geladen. Dauert nur einen Moment. Oder zwei Leben.',
  tipp: 'Warten hilft nicht. Pack den orangen Griff am Balken und zieh ihn selbst ganz nach rechts.',
  sieg: 'Du kannst doch nicht einfach selber laden!',
  fehler: ['Ich lade noch. Siehst du doch.', 'Gleich! Gleich! Nein.', '99 % ist quasi fertig. Quasi.'],
  los(g) {
    g.freiTippen = true; let v = 0, fertig = false, rueck = 0;
    const L = 34, B = g.W - 68, x = p => L + 34 + (B - 68) * p / 100;
    const b = g.btn({ id: 'weiter', label: 'Lädt …', x: g.mx, y: g.H * .3, farbe: 'grau', laune: 'neutral', w: 210, h: 92 });
    const bal = g.ding({ id: 'balken', cls: 'balken', x: g.mx, y: g.H * .62, w: B, h: 56, html: '<i></i>', fest: false }), pz = g.schild('0 %', g.H * .62 + 60, { gross: true });
    const gr = g.ding({ id: 'griff', x: x(0), y: g.H * .62, w: 50, h: 76, zieh: 'x', z: 20, pad: 24, html: '<svg viewBox="0 0 50 76"><rect y="4" width="50" height="72" rx="18" fill="#C9500A"/><rect width="50" height="68" rx="18" fill="#FF7A1A"/><path d="M17 22v24M33 22v24" stroke="#FFD0A8" stroke-width="6" stroke-linecap="round"/></svg>' });
    gr.beiTipp = () => {};
    gr.beiZug = () => { gr.x = klemme(gr.x, x(0), x(100)); v = (gr.x - x(0)) / (x(100) - x(0)) * 100; if (v > 70 && !gr.rief) { gr.rief = true; b.mag('angst'); g.sag(b, 'Halt! Das ist MEIN Balken!'); } if (v >= 99.4 && !fertig) laden(); };
    gr.beiAblage = () => { if (!fertig) { b.mag('lacht'); klang('husch'); } };
    const laden = () => { fertig = true; v = 100; gr.fest = false; gr.wirdGezogen = false; gr.x = x(100); klang('stern', 2); b.text = 'Weiter'; ['--c', '--cs', '--ct'].forEach((k, i) => b.el.style.setProperty(k, ['#FF2E55', '#B00E3C', '#fff'][i])); b.mag('schock').spiel('huepf'); };
    g.takt(dt => {
      if (!fertig && !gr.wirdGezogen) { if (rueck > 0) { rueck -= dt; v = Math.max(8, v - 130 * dt); } else { v += Math.min(30, (99 - v) * .9 + 3) * dt; if (v > 97.5) { rueck = .7; b.kurz('lacht', 1); g.sag(b, wahl(['Ups, nochmal von vorn.', 'Kabel rausgerutscht.', 'War die falsche Datei.']), 1.4); } } gr.x = x(v); }
      bal.in.firstChild.style.width = Math.max(4, (gr.x - L) / B * 100) + '%'; const t = Math.floor(v) + ' %'; if (t !== pz.t) pz.setz(pz.t = t);
    });
    b.beiTipp = () => fertig ? g.sieg(b) : (b.spiel('nein'), g.patzer());
  },
},
/* 20 */ {
  name: 'Frau Doktor Druck', ziel: 25, boss: true,
  start: 'Meine Therapeutin. Sie sagt, DU bist das Problem.',
  tipp: 'Zieh die Chili an der Schleuder nach unten und lass los, wenn ihr Mund offen ist. Viermal treffen.',
  sieg: 'Sie sagt, die Sitzung ist beendet. Und dass es brennt.',
  los(g) {
    g.freiTippen = true; const hp = g.hp('Frau Doktor Druck', 4); let offen = false, t = .8, vorbei = false, fliegt = null;
    const b = g.btn({ id: 'boss', x: g.mx, y: 184, w: Math.min(290, g.W * .72), h: 144, farbe: 'orange', boss: true, laune: 'neutral', z: 6 }); b.mund('zu');
    b.dazu(ART.brille, 'width:172px;height:86px;left:50%;margin-left:-86px;top:-46px');
    const ox = g.mx, oy = g.H - 122;
    g.ding({ art: 'schleuder', x: ox, y: oy + 48, w: 110, h: 110, fest: false, z: 8 });
    const s = g.svg(9), flamme = [];
    const c = g.ding({ id: 'chili', art: 'chili', x: ox, y: oy, w: 60, h: 60, zieh: true, hoch: false, z: 20, pad: 16 });
    const zurueck = () => { fliegt = null; c.x = ox; c.y = oy; c.rot = 0; c.op = 1; c.fest = true; c.spiel('quetsch'); };
    c.beiZug = () => { const dx = c.x - ox, dy = c.y - oy, l = Math.hypot(dx, dy); if (l > 95) { c.x = ox + dx / l * 95; c.y = oy + dy / l * 95; } };
    c.beiTipp = () => { c.zu({ x: ox, y: oy }, 100); g.sag(c, 'Erst ziehen, dann loslassen!'); };
    c.beiAblage = () => {
      const dx = ox - c.x, dy = oy - c.y, l = Math.hypot(dx, dy);
      if (l < 28 || dy > -8) return void c.zu({ x: ox, y: oy }, 140);
      c.fest = false; klang('schuss'); fliegt = { x: dx / l * 950, y: dy / l * 950 };
    };
    g.takt(dt => {
      const zug = c.wirdGezogen || (c.fest && abstand(c, { x: ox, y: oy }) > 2);
      let h = '';
      if (!fliegt && c.fest) h += `<path d="M${ox - 40} ${oy + 6}L${c.x} ${c.y + 10}L${ox + 40} ${oy + 6}" fill="none" stroke="#2A0B36" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (zug) { const dx = ox - c.x, dy = oy - c.y, l = Math.hypot(dx, dy) || 1; if (l > 20) for (let i = 1; i < 9; i++) h += `<circle cx="${ox + dx / l * i * 34}" cy="${oy + dy / l * i * 34}" r="${7 - i * .5}" fill="#fff" opacity="${1 - i * .08}"/>`; }
      if (h !== s.h) s.innerHTML = s.h = h;
      if (!vorbei) {
        b.x = g.mx + Math.sin(g.t * .8) * Math.min(120, (g.W - b.w) / 2 - 4);
        if ((t -= dt) <= 0) { offen = !offen; t = offen ? 1.7 : 1; b.mund(offen ? 'auf' : 'zu'); b.el.dataset.offen = +offen; if (offen) { b.spiel('quetsch'); if (Math.random() < .5) g.sag(b, wahl(['Und wie FÜHLT sich das an?', 'Erzählen Sie mir von Ihrem Finger.', 'Aaaaaha!']), 1.3); } }
      }
      if (fliegt) {
        c.x += fliegt.x * dt; c.y += fliegt.y * dt; c.rot += 720 * dt;
        if (!vorbei && !fliegt.ab && Math.abs(c.x - b.x) < b.w / 2 + 12 && c.y < b.y + 64) {
          if (offen) {
            klang('mampf'); klang('bumm'); g.funken(b.x, b.y, 18); b.kurz('schock', .6).spiel('zitter'); offen = false; b.el.dataset.offen = 0; t = .9; b.mund('schock');
            const n = hp.minus(); b.el.style.setProperty('--c', ['#FF2E1F', '#FF4A1F', '#FF651F', '#FF7A1F'][n]);
            flamme.push(b.dazu(ART.flamme, `width:44px;height:58px;top:-52px;left:${[8, 76, 24, 60][n]}%`));
            if (!n) { vorbei = true; c.weg(); fliegt = null; hp.weg(); b.mag('muede'); b.zu({ x: g.mx, y: g.H * .4 }, 400); b.text = 'Weiter'; b.el.style.setProperty('--fs', '44px'); g.sag(b, 'WASSER! Drücken Sie, was Sie wollen!'); return; }
            zurueck();
          } else { fliegt = { x: -fliegt.x * .3 + 120, y: 420, ab: true }; klang('boing'); g.patzer(wahl(['Mund zu, Chili raus.', 'Sie hat gerade NICHT Aaah gesagt.', 'Abgeprallt. Wie mein Humor an dir.'])); }
        } else if (c.y < -40 || c.x < -40 || c.x > g.W + 40 || c.y > g.H + 40) { const ab = fliegt.ab; zurueck(); if (!ab) g.patzer('Vorbeigeschossen. Die Wand hat jetzt Sodbrennen.'); }
      }
    });
    b.beiTipp = () => vorbei ? g.sieg(b) : g.patzer('Bitte nicht die Therapeutin anfassen.');
  },
},
];
