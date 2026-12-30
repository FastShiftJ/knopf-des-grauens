import { stern } from './art.js';
export const KAPITEL = ['Nur ein Knopf', 'Er hat dazugelernt', 'Alles kaputt', 'Das Grauen'];
// Gleiche Karte für echte und (in Level 36) sehr unechte Siege
export function karteHTML({ titel, sterne, zeit, fehler, spruch, regel, weiter, guck = -1 }) {
  return `<div class="karte" role="dialog" aria-label="${titel}"><h2>${titel}</h2>
  <div class="sterne">${[0, 1, 2].map(i => `<span class="${i === guck ? 'guck' : ''}" ${i < sterne ? `data-stern="${i}"` : ''}><div class="${i < sterne ? 'stern-an' : ''}" style="animation-delay:${.15 + i * .2}s">${stern(i < sterne)}</div>${i === guck ? '<i></i><i></i>' : ''}</span>`).join('')}</div>
  <p class="werte"><span>${zeit.toFixed(1).replace('.', ',')} s</span><span>${fehler} ${fehler === 1 ? 'Fehlklick' : 'Fehlklicks'}</span></p>
  ${spruch ? `<p>„${spruch}“</p>` : ''}${regel ? `<p class="regel">${regel}</p>` : ''}
  <button class="taste" data-k="weiter" tabindex="0">${weiter}</button>
  <div class="reihe"><button class="taste klein hell" data-k="nochmal">Nochmal</button><button class="taste klein hell" data-k="auswahl">Auswahl</button></div></div>`;
}
