// Fortschritt im Browser des Spielers. Funktioniert auch, wenn der Speicher gesperrt ist.
const KEY = 'knopf-des-grauens';
let d = { v: 1, ton: true, level: {} };
try {
  const alt = JSON.parse(localStorage.getItem(KEY));
  if (alt && typeof alt === 'object' && alt.level) d = { ...d, ...alt };
} catch { /* privater Modus oder kaputte Daten: neu anfangen */ }
const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* egal */ } };

export const speicher = {
  get ton() { return d.ton !== false; },
  set ton(v) { d.ton = v; sichern(); },
  level: n => d.level[n],
  geschafft(n, sterne, zeit, fehler) {
    const a = d.level[n];
    d.level[n] = { s: Math.max(sterne, a?.s || 0), t: Math.min(zeit, a?.t ?? Infinity), m: Math.min(fehler, a?.m ?? Infinity) };
    sichern();
  },
  offen: n => n === 1 || !!d.level[n - 1] || !!d.level[n],
  naechstes(max) { for (let n = 1; n <= max; n++) if (!d.level[n]) return n; return 0; },
  sterne: () => Object.values(d.level).reduce((a, l) => a + (l.s || 0), 0),
  alle: () => Object.values(d.level),
  loeschen() { d.level = {}; sichern(); },
};
