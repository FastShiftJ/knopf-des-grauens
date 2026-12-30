// Konfetti aus Mini-Knöpfen
const c = document.getElementById('konfetti'), x = c.getContext('2d');
const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
const FARBEN = ['#FF2E55', '#FFC21A', '#2D6BFF', '#12C4AC', '#FF7A1A', '#FFFFFF', '#FF8FC8'];
let t = [], an = false, vor = 0, b = 0, h = 0;
export function konfetti(px, py, n = 90, wucht = 1) {
  if (ruhig.matches) n = Math.min(n, 14);
  const r = Math.min(devicePixelRatio || 1, 2);
  b = innerWidth; h = innerHeight; c.width = b * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0);
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 6.28, v = (180 + Math.random() * 620) * wucht;
    t.push({ x: px, y: py, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 330, r: Math.random() * 6, d: (Math.random() - .5) * 12, f: FARBEN[i % 7], g: 7 + Math.random() * 9, rund: Math.random() < .4, z: 0, dreh: Math.random() * 6 });
  }
  if (t.length > 420) t.splice(0, t.length - 420);
  if (!an) { an = true; vor = performance.now(); requestAnimationFrame(malen); }
}
function malen(jetzt) {
  const dt = Math.min(.04, (jetzt - vor) / 1000); vor = jetzt;
  x.clearRect(0, 0, b, h);
  t = t.filter(p => p.y < h + 30 && p.z < 4);
  for (const p of t) {
    p.z += dt; p.vy += 900 * dt; p.vx *= 1 - 1.5 * dt; p.vy *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.d * dt; p.dreh += dt * 9;
    x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.abs(Math.cos(p.dreh)) * .8 + .2); x.fillStyle = p.f; x.beginPath();
    if (p.rund) x.arc(0, 0, p.g * .55, 0, 7); else { const q = p.g; x.moveTo(-q * .6, -q * .4); x.arcTo(q, -q * .4, q, q * .4, q * .4); x.arcTo(q, q * .4, -q, q * .4, q * .4); x.arcTo(-q, q * .4, -q, -q * .4, q * .4); x.arcTo(-q, -q * .4, q, -q * .4, q * .4); }
    x.fill(); x.restore();
  }
  if (t.length) requestAnimationFrame(malen); else { an = false; x.clearRect(0, 0, b, h); }
}
