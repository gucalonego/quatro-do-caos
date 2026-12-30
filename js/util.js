// Utilidades compartilhadas por todos os módulos.
const TAU = Math.PI * 2;
// escala: gente, veículos e objetos pequenos em relação à cidade. Dentro das salas tudo volta ao tamanho antigo
const EP = .72, EV = .78, EO = { bench: .76, trash: .78, hydrant: .76, guarda: .8, canga: .74, prancha: .76, bomba: .82, caixa: .84, salva: .86, binoculo: .78, canteiro: .85, barraca: .8 };
const escObj = (t, x) => x > 7600 ? 1 : EO[t] || 1, escSala = x => x > 7600 ? 1 / EP : 1;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const pick = a => a[Math.random() * a.length | 0];
const rnd = (a, b) => a + Math.random() * (b - a);
// Sorteio com semente: a cidade sai sempre igual.
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function shade(hex, f) { // f<0 escurece, f>0 clareia
  const n = parseInt(hex.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
  const m = v => Math.round((t - v) * p + v);
  return '#' + ((1 << 24) + (m(n >> 16) << 16) + (m(n >> 8 & 255) << 8) + m(n & 255)).toString(16).slice(1);
}
// Safari antigo não tem roundRect
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { const a = Array.isArray(r) ? r : [r, r, r, r], m = Math.min(w, h) / 2, q = a.map(v => Math.max(0, Math.min(v || 0, m))); this.moveTo(x + q[0], y); this.arcTo(x + w, y, x + w, y + h, q[1]); this.arcTo(x + w, y + h, x, y + h, q[2]); this.arcTo(x, y + h, x, y, q[3]); this.arcTo(x, y, x + w, y, q[0]); this.closePath(); };
const _paths = new Map();
function P(c, d, fill, stroke, lw) { // desenha um caminho SVG no canvas
  let p = _paths.get(d); if (!p) { p = new Path2D(d); if (_paths.size < 3000) _paths.set(d, p); }
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
}
function E(c, x, y, rx, ry, fill, stroke, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
function RR(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
function R(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
