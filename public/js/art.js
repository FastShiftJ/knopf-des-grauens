// Alle Zeichnungen als SVG. Licht kommt immer von oben links.
const s = (vb, inhalt) => `<svg viewBox="0 0 ${vb}" aria-hidden="true">${inhalt}</svg>`;
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const ICON = {
  gitter: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2.6"/><rect x="13" y="3" width="8" height="8" rx="2.6"/><rect x="3" y="13" width="8" height="8" rx="2.6"/><rect x="13" y="13" width="8" height="8" rx="2.6"/></svg>`,
  neu: ico('<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5"/><path d="M19.5 2.5v5h-5"/>'),
  links: ico('<path d="M15 4l-8 8 8 8"/>'),
  tonAn: ico('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.500z" fill="currentColor"/><path d="M16 9q2 3 0 6M19 6q4 6 0 12"/>'),
  tonAus: ico('<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500z" fill="currentColor"/><path d="M16.5 9.500l5 5M21.5 9.500l-5 5"/>'),
  schloss: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4" y="10.5" width="16" height="11" rx="3.5" fill="currentColor"/></svg>`,
  lampe: `<svg class="lampe" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 1a15 15 0 0 0-9 27q3 2.5 3 6h12q0-3.5 3-6A15 15 0 0 0 18 1z" fill="#FFC21A"/><path d="M18 5a11 11 0 0 0-9 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="11" y="35" width="14" height="4" rx="2" fill="#2A0B36"/><rect x="13" y="40" width="10" height="4" rx="2" fill="#2A0B36"/></svg>`,
};
export const stern = an => s('48 48', `<path d="M24 3.500c1.6 0 2.8 1 3.5 2.500l4.3 9.3 10 1.300c3.4.5 4.5 4 2.2 6.300l-7.4 7 1.9 10c.6 3.3-2.4 5.3-5.2 3.800L24 38.800l-9.3 4.900c-2.8 1.5-5.8-.5-5.2-3.800l1.9-10-7.4-7c-2.3-2.3-1.2-5.8 2.2-6.300l10-1.300L20.5 6c.7-1.5 1.9-2.5 3.5-2.500z" fill="${an ? '#FFC21A' : '#DCD5E6'}"/>${an ? '<path d="M22 9l-4 9-8 1.5" fill="none" stroke="#FFE68F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : ''}`);

const I = '#2A0B36';
export const MUND = {
  frech: `<path d="M12 8q18 14 34-4" ${str()}/>`,
  neutral: `<path d="M16 11h24" ${str()}/>`,
  lacht: `<path d="M9 2h38q-1 20-19 20T9 2z" fill="${I}"/><path d="M18 18q10-8 20 0-9 6-20 0z" fill="#FF8FA6"/><path d="M12 2h32v4H12z" fill="#fff"/>`,
  froh: `<path d="M12 5q16 18 32 0" ${str()}/>`,
  wut: `<rect x="12" y="4" width="32" height="14" rx="6" fill="${I}"/><path d="M15 7h26v8H15z" fill="#fff"/><path d="M15 11h26M21 7v8M28 7v8M35 7v8" stroke="${I}" stroke-width="1.8"/>`,
  angst: `<path d="M12 12q4-8 8 0t8 0 8 0 8 0" ${str()}/>`,
  schock: `<ellipse cx="28" cy="11" rx="8" ry="10" fill="${I}"/>`,
  schlaf: `<ellipse cx="28" cy="12" rx="5" ry="6" fill="${I}"/>`,
  blinzel: `<path d="M20 12q6-5 14 0" ${str()}/>`,
  muede: `<path d="M16 6q12-6 24 0-1 15-12 15T16 6z" fill="${I}"/><path d="M20 14h14v10q-7 5-14 0z" fill="#FF8FA6"/>`,
  traurig: `<path d="M14 17q14-16 28 0" ${str()}/>`,
  liebe: `<path d="M14 5q14 18 28 0z" fill="${I}"/>`,
  tot: `<path d="M12 9h32" ${str()}/><path d="M30 9h11v9q-5.5 6-11 0z" fill="#FF8FA6"/>`,
  auf: `<path d="M5 0h46v10q0 14-23 14T5 10z" fill="${I}"/><path d="M14 19q14-10 28 0-14 7-28 0z" fill="#FF8FA6"/>`,
  zu: `<path d="M8 11h40" ${str(6)}/>`,
};
function str(w = 4.5) { return `fill="none" stroke="#2A0B36" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`; }

export const ART = {
  keks: s('60 60', `<circle cx="30" cy="30" r="27" fill="#D98A3D"/><path d="M30 57A27 27 0 0 0 57 30q-6 18-27 20T7 44q8 13 23 13z" fill="#B0652A"/><path d="M12 22q5-10 16-12" stroke="#F0B066" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#5A2A14"><circle cx="22" cy="24" r="4.5"/><circle cx="38" cy="19" r="3.8"/><circle cx="41" cy="35" r="5"/><circle cx="26" cy="41" r="4.2"/><circle cx="15" cy="34" r="2.8"/></g>`),
  socke: s('60 60', `<path d="M20 5h20v24q0 6 7 9t8 9q0 8-10 8-13 0-20-7-5-5-5-13z" fill="#6AC4FF"/><path d="M20 5h20v9H20z" fill="#fff"/><path d="M20 20h20v5H20z" fill="#fff"/><path d="M40 55q14 1 15-8-1-5-5-7-8 3-10 15z" fill="#fff"/><path d="M8 20q4-4 0-8M10 34q-5-3-2-8" ${str(3)} opacity=".5"/>`),
  kaktus: s('60 60', `<path d="M15 42h30l-4 17H19z" fill="#E0562B"/><path d="M13 38h34v8H13z" fill="#FF7A45"/><rect x="21" y="5" width="18" height="34" rx="9" fill="#2FA84F"/><path d="M21 27h-4q-7 0-7-7v-4" fill="none" stroke="#2FA84F" stroke-width="8" stroke-linecap="round"/><path d="M39 31h4q7 0 7-7v-5" fill="none" stroke="#24863E" stroke-width="8" stroke-linecap="round"/><path d="M27 12v4M33 17v4M27 24v4M33 30v3" stroke="#D8FFD0" stroke-width="2.5" stroke-linecap="round"/>`),
  wecker: s('90 100', `<path d="M24 84l-9 12M66 84l9 12" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M9 30A17 17 0 0 1 38 14z" fill="#FFB000"/><path d="M81 30A17 17 0 0 0 52 14z" fill="#E08E00"/><rect x="41" y="4" width="8" height="16" rx="4" fill="${I}"/><circle cx="45" cy="54" r="37" fill="#2D6BFF"/><path d="M45 91A37 37 0 0 0 82 54q-4 22-37 26-20 0-34-11 9 22 34 22z" fill="#1B47B8"/><circle cx="45" cy="54" r="27" fill="#fff"/><path d="M45 38v17l11 6" ${str(5)}/>`),
  matratze: s('170 60', `<rect x="4" y="22" width="162" height="34" rx="14" fill="#7B5BD6"/><rect x="0" y="6" width="170" height="38" rx="17" fill="#fff"/><path d="M0 26q0 18 17 18h136q17 0 17-18-3 9-17 9H17Q3 35 0 26z" fill="#CFC6DC"/><path d="M34 6v29M68 6v29M102 6v29M136 6v29" stroke="#A9C8FF" stroke-width="7"/>`),
  netz: s('130 170', `<rect x="58" y="96" width="14" height="74" rx="7" fill="#8A4B22"/><rect x="58" y="96" width="5" height="74" rx="2.5" fill="#B87443"/><path d="M12 52q0 62 53 62t53-62z" fill="#fff" opacity=".6"/><path d="M26 54l22 56M46 54l12 58M65 54v60M84 54l-12 58M104 54l-22 56M18 72h94M26 90h78" stroke="#fff" stroke-width="3"/><ellipse cx="65" cy="50" rx="58" ry="40" fill="#fff" fill-opacity=".22" stroke="${I}" stroke-width="8"/>`),
  chili: s('60 60', `<path d="M33 14q19 1 17 18Q47 54 12 56q20-9 18-24-6-14 3-18z" fill="#FF2E1F"/><path d="M50 32Q47 54 12 56q24-4 30-24 4-9-1-16 10 4 9 16z" fill="#B8120B"/><path d="M29 20q0-8 9-7t8 8q-4-3-8 0-4-3-9-1z" fill="#2FA84F"/><path d="M37 14q-1-7 6-11" stroke="#24863E" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  hand: s('70 80', `<path d="M27 8q6-5 11 0v24l19 5q8 3 7 12l-4 18q-3 11-14 11H31q-7 0-11-6L7 50q-4-7 3-10 6-2 11 4l6 6z" fill="#fff"/><path d="M60 67q-3 11-14 11H31q-7 0-11-6l-3-5q24 9 46-14z" fill="#CFC6DC"/><path d="M27 8q6-5 11 0v24l19 5q8 3 7 12l-4 18q-3 11-14 11H31q-7 0-11-6L7 50q-4-7 3-10 6-2 11 4l6 6z" ${str(4)}/>`),
  becher: s('90 100', `<path d="M16 14q0-10 10-10h38q10 0 10 10l8 76H8z" fill="#FFC21A"/><path d="M54 4h10q10 0 10 10l8 76H60z" fill="#D18F00"/><rect x="0" y="84" width="90" height="15" rx="7.5" fill="#FFE08A"/><path d="M45 30q-13 0-13 11h9q0-4 4-4t4 4q0 3-4 5-5 3-5 9h9q0-3 4-5 6-4 6-10 0-10-14-10zM40 59h10v9H40z" fill="#2A0B36"/>`),
  ballon: c => s('60 76', `<path d="M30 2C13 2 4 15 4 29s13 33 26 33 26-19 26-33S47 2 30 2z" fill="${c}"/><path d="M56 29c0 14-13 33-26 33-5 0-10-3-14-7 22 3 34-18 32-42 5 4 8 10 8 16z" fill="#2A0B36" opacity=".18"/><path d="M14 24q2-10 10-13" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M24 70l6-9 6 9z" fill="${c}"/>`),
  magnet: s('110 90', `<path d="M8 86V46a47 47 0 0 1 94 0v40H72V48a17 17 0 0 0-34 0v38z" transform="matrix(1 0 0 -1 0 90)" fill="#FF2E55"/><path d="M8 4h30v20H8zM72 4h30v20H72z" fill="#fff"/><path d="M102 24v20A47 47 0 0 1 55 91q-15 0-27-8 52 8 58-34V24z" fill="#B00E3C"/>`),
  handschuh: s('120 90', `<path d="M0 34h34v24H0z" fill="#fff"/><path d="M34 26q0-20 26-22 40-2 50 14 10 20 0 44-10 18-46 18-30 0-30-20z" fill="#FF7A1A"/><path d="M34 60q50 14 80-22 1 12-4 24-10 18-46 18-30 0-30-20z" fill="#C9500A"/><path d="M58 40q22 8 34-8" ${str(5)}/>`),
  stecker: s('70 60', `<path d="M44 14h18M44 44h18" stroke="#8E84A0" stroke-width="8" stroke-linecap="round"/><path d="M8 14q0-10 12-10h28v52H20Q8 56 8 46z" fill="#FF7A1A"/><path d="M8 38v8q0 10 12 10h28V42q-30 4-40-4z" fill="#C9500A"/><path d="M22 18v18M32 18v18" stroke="#FFD0A8" stroke-width="5" stroke-linecap="round"/>`),
  dose: s('80 90', `<rect width="80" height="90" rx="18" fill="#fff"/><path d="M0 62v10q0 18 18 18h44q18 0 18-18V62q-4 14-20 14H20Q4 76 0 62z" fill="#CFC6DC"/><circle cx="40" cy="42" r="28" fill="#E6DDEF"/><circle cx="29" cy="42" r="5" fill="${I}"/><circle cx="51" cy="42" r="5" fill="${I}"/>`),
  fahne: s('60 90', `<rect x="6" y="2" width="8" height="86" rx="4" fill="#8A4B22"/><path d="M14 8q12-8 22 0t22 0v34q-12 8-22 0t-22 0z" fill="#fff"/><path d="M14 34v8q12-8 22 0t22 0v-8q-12 8-22 0t-22 0z" fill="#CFC6DC"/>`),
  muetze: s('110 80', `<path d="M8 66Q14 14 66 8q30 0 34 34-20-16-36 0 26 8 30 24z" fill="#2D6BFF"/><path d="M52 10q30-8 48 32-20-16-36 0z" fill="#1B47B8"/><circle cx="99" cy="48" r="10" fill="#fff"/><rect x="2" y="58" width="96" height="17" rx="8.5" fill="#fff"/>`),
  decke: s('200 70', `<path d="M6 14q12-14 24 0t24 0 24 0 24 0 24 0 24 0 24 0 20 0v44q0 12-14 12H20Q6 70 6 58z" fill="#2D6BFF"/><path d="M6 44v14q0 12 14 12h160q14 0 14-12V44q-90 20-188 0z" fill="#1B47B8"/><g fill="#FFC21A"><circle cx="40" cy="36" r="6"/><circle cx="84" cy="44" r="6"/><circle cx="128" cy="34" r="6"/><circle cx="168" cy="44" r="6"/></g>`),
  fluegel: s('60 70', `<path d="M58 44Q40-6 12 6-6 18 16 40q-14 20 6 26 20 2 36-22z" fill="#fff"/><path d="M58 44q-20 6-42-4-14 20 6 26 20 2 36-22z" fill="#CFE7FF"/>`),
  fuss: s('20 34', `<ellipse cx="10" cy="10" rx="8" ry="10" fill="currentColor"/><ellipse cx="10" cy="28" rx="5.5" ry="6" fill="currentColor"/>`),
  griff: s('130 44', `<rect y="0" width="130" height="44" rx="22" fill="#FF7A1A"/><path d="M0 22q0 22 22 22h86q22 0 22-22-4 11-22 11H22Q4 33 0 22z" fill="#C9500A"/><path d="M40 10v18M56 10v18M74 10v18M90 10v18" stroke="#FFD0A8" stroke-width="5" stroke-linecap="round"/>`),
  eis: s('240 150', `<path d="M10 24q6-14 24-14h170q22 0 26 20l6 88q0 24-24 26H26Q4 142 4 118z" fill="#BFEBFF" fill-opacity=".72"/><path d="M4 118q0 24 22 26h186q24-2 24-26l-1-12q-100 30-231 2z" fill="#6FC4F2" fill-opacity=".75"/><path d="M28 46q2-16 18-18h40M106 28h14" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>`),
  splat: c => s('140 130', `<path d="M66 12q14-16 22 6 6 14 24 6 18-2 10 16-6 14 8 20 12 12-8 18-16 4-12 20 0 18-18 10-16-10-26 6-14 16-20-4-4-16-22-10-20 2-12-16 6-14-6-22-10-14 10-18 18 0 14-16 0-16 14-14 14 6 22-2z" fill="${c}"/>`),
  brille: s('100 50', `<circle cx="25" cy="26" r="21" fill="none" stroke="${I}" stroke-width="6"/><circle cx="75" cy="26" r="21" fill="none" stroke="${I}" stroke-width="6"/><path d="M45 22q5-5 10 0" ${str(6)}/>`),
  krawatte: s('40 80', `<path d="M10 2h20l-5 14H15z" fill="#1B47B8"/><path d="M15 16h10l11 44-16 18L4 60z" fill="#2D6BFF"/><path d="M8 44l22-8 2 9-26 9z" fill="#FFC21A"/>`),
  antenne: s('40 60', `<rect x="17" y="16" width="6" height="44" fill="${I}"/><circle cx="20" cy="13" r="12" fill="#FFC21A"/><circle cx="16" cy="9" r="4" fill="#fff"/>`),
  krone: s('120 70', `<path d="M8 66L2 14l28 24L60 2l30 36 28-24-6 52z" fill="#FFC21A"/><path d="M8 66l-2-16q54 12 108 0l-2 16z" fill="#E08E00"/><circle cx="60" cy="42" r="8" fill="#2D6BFF"/><circle cx="2" cy="13" r="5" fill="#fff"/><circle cx="60" cy="4" r="5" fill="#fff"/><circle cx="118" cy="13" r="5" fill="#fff"/>`),
  flamme: s('60 80', `<path d="M30 2q26 26 26 48 0 28-26 28T4 50q0-14 12-24 0 12 8 14 8-16 6-38z" fill="#FF7A1A"/><path d="M31 34q14 14 14 26 0 16-15 16T16 60q0-8 6-13 2 6 6 7 4-8 3-20z" fill="#FFC21A"/>`),
  pflaster: s('90 90', `<g transform="rotate(45 45 45)"><rect x="0" y="28" width="90" height="34" rx="17" fill="#FFE0B8"/><rect x="28" y="0" width="34" height="90" rx="17" fill="#FFD09A"/><rect x="30" y="30" width="30" height="30" rx="7" fill="#fff"/><g fill="#D99A5B"><circle cx="12" cy="45" r="3"/><circle cx="78" cy="45" r="3"/><circle cx="45" cy="12" r="3"/><circle cx="45" cy="78" r="3"/></g></g>`),
  traene: s('20 28', `<path d="M10 1q9 12 9 18a9 9 0 0 1-18 0q0-6 9-18z" fill="#6AC4FF"/><path d="M6 17q0 5 4 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  schweiss: s('20 28', `<path d="M10 1q9 12 9 18a9 9 0 0 1-18 0q0-6 9-18z" fill="#8FE0FF"/>`),
  schleuder: s('110 110', `<path d="M55 108V66Q18 60 16 14M55 66q37-6 39-52" fill="none" stroke="#8A4B22" stroke-width="16" stroke-linecap="round"/><path d="M51 106V62Q18 54 13 14" fill="none" stroke="#B87443" stroke-width="5" stroke-linecap="round"/>`),
  form: { kreis: '<circle cx="24" cy="24" r="16" fill="#fff"/>', dreieck: '<path d="M24 7l19 33H5z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>', quadrat: '<rect x="8" y="8" width="32" height="32" rx="5" fill="#fff"/>', kreuz: '<path d="M11 11l26 26M37 11L11 37" stroke="#fff" stroke-width="10" stroke-linecap="round"/>' },
};
export const svg = s;
