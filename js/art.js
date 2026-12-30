// Pintura do cenário: chão, prédios e objetos. Tudo é desenhado por código, sem imagens externas.
const _pat = {};
// texturas do chão: 256 unidades de mundo em 512 pixels, com ruído em várias escalas
function pattern(c, k) {
  if (!_pat[k]) {
    const s = 512, v = mkCanvas(s, s), g = v.getContext('2d'), r = seeded(k.length * 31 + k.charCodeAt(0)), W = f => { for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) f(dx, dy); };
    R(g, 0, 0, s, s, { grass: '#74b04c', sand: '#f0d59c', road: '#5b5f69', walk: '#d6cfc1', paver: '#cdb78f', dirt: '#c39a66', lot: '#c3bdb0', floor: '#fff' }[k]);
    if (k === 'grass') { for (let i = 0; i < 2600; i++) { const x = r() * s, y = r() * s, h = 5 + r() * 9; g.strokeStyle = shade('#74b04c', (r() - .5) * .5); g.lineWidth = 1.5; W((dx, dy) => { if (x + dx > -9 && x + dx < s + 9 && y + dy > -9 && y + dy < s + 14) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + (r() - .5) * 5, y + dy - h); g.stroke(); } }); } for (let i = 0; i < 26; i++) E(g, r() * s, r() * s, 2, 2, r() < .5 ? '#fff6d0' : '#ffe067'); }
    if (k === 'sand') { g.lineWidth = 5; for (let i = 0; i < 16; i++) { const y = 16 + i * 32; g.strokeStyle = i % 2 ? '#e6c888' : '#f8e3b4'; g.beginPath(); for (let x = -8; x <= s + 8; x += 8) g.lineTo(x, y + Math.sin(x / s * TAU * 2 + i) * 6 + Math.sin(x / s * TAU * 5 + i * 3) * 3); g.stroke(); } for (let i = 0; i < 160; i++) R(g, r() * s, r() * s, 2, 2, r() < .5 ? '#cba868' : '#fff6de'); }
    if (k === 'road') { for (let i = 0; i < 2600; i++) R(g, r() * s, r() * s, 2, 2, shade('#5b5f69', (r() - .5) * .5)); g.strokeStyle = '#4a4e57'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { let x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (r() - .5) * 60; y += r() * 36; g.lineTo(x, y); } g.stroke(); } }
    if (k === 'walk') for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { R(g, x * 64, y * 64, 64, 64, shade('#d6cfc1', (r() - .5) * .14)); R(g, x * 64, y * 64, 64, 2.500, '#aaa293'); R(g, x * 64, y * 64, 2.500, 64, '#aaa293'); }
    if (k === 'paver') for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) RR(g, x * 64 + (y & 1) * 32 + 1.500, y * 32 + 1.500, 61, 29, 4, shade('#dcc9a6', (r() - .5) * .22));
    if (k === 'dirt') for (let i = 0; i < 420; i++) E(g, r() * s, r() * s, 1.500 + r() * 5, 1 + r() * 3, shade('#c39a66', (r() - .5) * .4));
    if (k === 'lot') { for (let i = 0; i < 500; i++) R(g, r() * s, r() * s, 2.500, 2.500, shade('#c3bdb0', (r() - .5) * .3)); g.strokeStyle = '#aaa496'; g.lineWidth = 3; for (const q of [0, 256]) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q, s); g.moveTo(0, q); g.lineTo(s, q); g.stroke(); } }
    granula(g, s, s, { grass: .3, sand: .14, road: .16, dirt: .26, lot: .16 }[k] || .13, 4, k.length + 20, .05); _pat[k] = v;
  }
  const p = c.createPattern(_pat[k], 'repeat'); if (p.setTransform) try { p.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, 0])); } catch (e) {} return p;
}
const DARK_WAVE = '#23242b';
// c já está transladado para coordenadas do mundo
function paintGround(c, x0, y0, x1, y1, mini) {
  const box = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  const fill = (k, x, y, w, h) => { if (box(x, y, w, h)) { c.fillStyle = pattern(c, k); c.fillRect(x, y, w, h); } };
  if (x0 > 7500) return paintRooms(c, x0, y0, x1, y1);
  // areia até a linha d'água
  const lx0 = Math.max(-80, x0 - 40), lx1 = Math.min(5950, x1 + 40);
  if (y1 > 3300 && lx0 < lx1) {
    const line = off => { c.beginPath(); c.moveTo(lx0, 3300); for (let x = lx0; x < lx1; x += 20) c.lineTo(x, coast(x) + off); c.lineTo(lx1, coast(lx1 - 1) + off); c.lineTo(lx1, 3300); c.closePath(); };
    if (mini === 1) { line(26); c.fillStyle = '#7fd6d0'; c.fill(); } else { R(c, lx0, 3300, lx1 - lx0, 2100, '#c8a970'); }
    line(6); c.fillStyle = '#c9a873'; c.fill(); line(-14); c.fillStyle = '#d2b078'; c.fill(); line(-30); c.fillStyle = '#e0c288'; c.fill(); line(-48); c.fillStyle = pattern(c, 'sand'); c.fill();
  }
  if (box(ISLAND.x - 520, ISLAND.y - 320, 1040, 640)) {
    const e = (k, f, a = 1) => { c.globalAlpha = a; c.fillStyle = f; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, w = 1 + .03 * Math.sin(t * 5); c.lineTo(ISLAND.x + Math.cos(t) * ISLAND.rx * k * w, ISLAND.y + Math.sin(t) * ISLAND.ry * k * w); } c.fill(); c.globalAlpha = 1; };
    if (mini === 1) e(1.1, '#7fd6d0', .55); e(1.02, '#c9a873'); e(.97, pattern(c, 'sand')); e(.74, pattern(c, 'grass'));
  }
  fill('grass', 0, 0, WORLD.w, 3300); fill('grass', 0, 3290, 400, 80);
  if (box(5950, 2330, 1300, 1370)) {
    fill('lot', 5990, 2330, 1250, 1370); R(c, 5950, 3300, 50, 400, '#c9c3b6');
    R(c, 5950, 3684, 1250, 16, '#8f897d'); R(c, 5950, 3678, 1250, 6, '#f4c22b');
    c.strokeStyle = '#ffffff88'; c.lineWidth = 3; for (let x = 6070; x < 7150; x += 125) c.strokeRect(x, 3330, 110, 60);
  }
  // trilhas
  if (!mini || 1) for (const [w, f] of [[66, '#5f9a3e'], [56, null]]) for (const t of TRAILS) { c.beginPath(); t.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = f || pattern(c, 'dirt'); c.stroke(); }
  // clareiras
  for (const [x, y, r] of [[1000, 540, 130], [3050, 215, 95], [4720, 350, 90], [300, 890, 110], [6635, 2060, 105]]) if (box(x - r, y - r, r * 2, r * 2)) E(c, x, y, r, r * .72, pattern(c, 'dirt'));
  if (box(860, 440, 300, 220)) { E(c, 1000, 540, 96, 52, '#3aa7b8'); E(c, 1000, 536, 84, 42, '#63cbd2'); }
  // pisos especiais
  fill('paver', PLAZA.x - 6, PLAZA.y - 6, PLAZA.w + 12, PLAZA.h + 12);
  if (box(PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h)) for (const [r, f] of [[170, '#c9ae7f'], [150, '#efe0c2'], [128, '#c9ae7f'], [108, '#efe0c2']]) E(c, 2600, 2262, r, r * .8, f);
  fill('lot', 4050, 2660, 420, 540); fill('lot', 4500, 3040, 300, 160); fill('lot', 4060, 2310, 740, 150); fill('lot', 3200, 2260, 660, 200); fill('lot', 5000, 2290, 800, 170); fill('lot', 1470, 2290, 440, 170); fill('lot', 2200, 560, 1660, 520);
  // campinho
  if (box(2300, 1270, 600, 260)) { R(c, 2310, 1280, 580, 220, '#5fa53f'); for (let i = 0; i < 6; i += 2) R(c, 2310 + i * 97, 1280, 97, 220, '#69b047'); c.strokeStyle = '#f5f9ee'; c.lineWidth = 4; c.strokeRect(2320, 1290, 560, 200); c.beginPath(); c.moveTo(2600, 1290); c.lineTo(2600, 1490); c.stroke(); c.beginPath(); c.arc(2600, 1390, 42, 0, TAU); c.stroke(); c.strokeRect(2320, 1340, 70, 100); c.strokeRect(2810, 1340, 70, 100); }
  // piscinas e jardins
  for (const b of BLD) if (b.pool && box(...b.pool)) { const [x, y, w, h] = b.pool; RR(c, x - 14, y - 14, w + 28, h + 28, 18, '#f0e4cc'); RR(c, x, y, w, h, 16, '#38b6cf', '#fff', 5); RR(c, x + 12, y + 14, w - 24, h - 26, 12, '#5fd0e0'); }
  // calçadão de ondas
  if (box(0, 3364, 5950, 140)) {
    fill('walk', 0, 3364, 5950, 40); R(c, Math.max(x0, 0), 3400, Math.min(x1, 5950) - Math.max(x0, 0), 96, '#f4f0e6');
    c.fillStyle = DARK_WAVE; for (let r = 0; r < 4; r++) { const y = 3412 + r * 24; c.beginPath(); const a = Math.floor(Math.max(x0 - 60, 0) / 10) * 10, b = Math.min(x1 + 60, 5950); for (let x = a; x <= b; x += 10) c.lineTo(x, y + Math.sin(x / 38 * Math.PI) * 9); for (let x = b; x >= a; x -= 10) c.lineTo(x, y + 9 + Math.sin(x / 38 * Math.PI) * 9); c.fill(); }
    R(c, Math.max(x0, 0), 3494, Math.min(x1, 5950) - Math.max(x0, 0), 7, '#b7ad99');
  }
  // calçadas e ruas
  const seg = (r, w) => [Math.min(r[0], r[2]) - w, Math.min(r[1], r[3]) - w, Math.abs(r[2] - r[0]) + 2 * w, Math.abs(r[3] - r[1]) + 2 * w];
  const vis = ROADS.filter(r => box(...seg(r, WALK)));
  for (const r of vis) fill('walk', ...seg(r, WALK));
  for (const r of vis) { const s = seg(r, ROAD + 5); R(c, ...s, '#b4ab9a'); }
  for (const r of vis) fill('road', ...seg(r, ROAD));
  if (mini !== 1) for (const r of vis) {
    const v = r[0] === r[2], a = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), b = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]), f = v ? r[0] : r[1];
    const cross = NODES.filter(n => (v ? n.x === f && n.y >= a && n.y <= b : n.y === f && n.x >= a && n.x <= b)).map(n => v ? n.y : n.x);
    c.fillStyle = '#f4c22b';
    for (let p = a + 80; p < b - 80; p += 46) if (cross.every(q => Math.abs(q - p) > 104)) v ? c.fillRect(f - 2.5, p, 5, 26) : c.fillRect(p, f - 2.5, 26, 5);
    c.fillStyle = '#f1efe8';
    for (const q of cross) for (const s of [-1, 1]) { const p = q + s * 82; if (p < a || p > b) continue; for (let k = -56; k < 56; k += 18) v ? c.fillRect(f + k, p - 11, 10, 22) : c.fillRect(p - 11, f + k, 22, 10); }
  }
  // decks
  if (mini === 1) for (const [x, y, w, h] of DECKS) if (box(x, y, w, h + 24)) { R(c, x + 4, y + h, w - 8, 18, '#4b3423aa'); R(c, x, y, w, h, '#b98452'); c.fillStyle = '#9d6b3e'; if (h > w) for (let p = y; p < y + h; p += 16) c.fillRect(x, p, w, 3); else for (let p = x; p < x + w; p += 16) c.fillRect(p, y, 3, h); c.strokeStyle = '#7d5230'; c.lineWidth = 5; c.strokeRect(x + 2, y + 2, w - 4, h - 4); }
  if (mini === 1) return;
  // encontro da parede com o chão um pouco mais escuro
  for (const b of BLD) if (box(b.x - 14, b.y - 14, b.w + 28, b.d + 28)) for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(30,22,40,.09)'; const e = 3 + i * 3.500; RR(c, b.x - e, b.y - e, b.w + e * 2, b.d + e * 2, e, 'rgba(30,22,40,.09)'); }
}
function paintRooms(c, x0, y0, x1, y1) {
  R(c, x0, y0, x1 - x0, y1 - y0, '#17151f');
  for (const k in ROOMS) {
    const r = ROOMS[k]; if (r.x - 40 > x1 || r.x + r.w + 40 < x0 || r.y - 180 > y1 || r.y + r.h + 40 < y0) continue;
    RR(c, r.x - 16, r.y - 150, r.w + 32, r.h + 172, 10, '#2b2734');
    R(c, r.x, r.y, r.w, r.h, r.fl[0]); c.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < r.h; y += 40) for (let x = (y / 40 & 1) * 40; x < r.w; x += 80) c.fillRect(r.x + x, r.y + y, Math.min(40, r.w - x), Math.min(40, r.h - y));
    R(c, r.x, r.y - 136, r.w, 150, r.fl[1]); R(c, r.x, r.y - 136, r.w, 46, shade(r.fl[1], .25)); R(c, r.x, r.y + 4, r.w, 10, shade(r.fl[1], -.35));
    c.font = '34px Lilita, sans-serif'; c.textAlign = 'center'; c.fillStyle = shade(r.fl[1], -.55); c.fillText(r.n, r.x + r.w / 2, r.y - 100);
    for (let i = 0; i < r.w / 140 - 1; i++) { const x = r.x + 40 + i * 140; if (Math.abs(x + 45 - r.x - r.w / 2) < 60) continue; RR(c, x, r.y - 76, 90, 58, 5, '#fff8ea', '#3b2f2a', 4); const kk = i % 3; if (kk === 0) { R(c, x + 4, r.y - 44, 82, 24, '#38b6cf'); E(c, x + 62, r.y - 56, 9, 9, '#f4b942'); } else if (kk === 1) { P(c, `M${x + 6},${r.y - 24}L${x + 32},${r.y - 62}L${x + 50},${r.y - 38}L${x + 64},${r.y - 54}L${x + 84},${r.y - 24}Z`, '#5fa53f'); } else for (let q = 0; q < 3; q++) RR(c, x + 12 + q * 24, r.y - 62, 16, 34, 6, ['#e5533d', '#2f7f63', '#f4b942'][q]); }
    RR(c, r.out.x - 44, r.y + r.h - 34, 88, 30, 6, '#8c3b2f', '#5e241b', 3); c.font = '16px Lilita, sans-serif'; c.fillStyle = '#ffe9c9'; c.fillText('SAÍDA', r.out.x, r.y + r.h - 13); c.textAlign = 'left';
  }
}

const LINE = '#3a2a30';
/* ---------- objetos ---------- */
// colisão: largura, profundidade, altura, é poste/tronco, dá para subir
const PSOLID = { palm: [14, 10, 130, 1], arvore: [20, 12, 110, 1], arvrua: [14, 10, 96, 1], lamp: [10, 8, 120, 1], bench: [58, 14, 20, 0, 1], trash: [18, 12, 26, 0, 1], hydrant: [14, 10, 24, 0, 1], guarda: [8, 6, 60, 1], fonte: [150, 96, 26, 0, 1], estatua: [56, 34, 100, 0, 1], coreto: [0, 0, 0], rede: [0, 0, 0], salva: [54, 34, 74, 0, 1], bomba: [30, 22, 50, 0, 1], guindaste: [70, 40, 230, 0, 1], caixa: [36, 28, 34, 0, 1], cachoeira: [170, 60, 150, 0, 1], barraca: [70, 40, 40], ruina: [120, 50, 70, 0, 1], binoculo: [12, 10, 40], pedra: [44, 26, 26, 0, 1], mesa: [56, 34, 28, 0, 1], arara: [70, 24, 50], prancha: [16, 10, 60], maca: [74, 40, 28, 0, 1], pneus: [40, 30, 40, 0, 1], palco: [120, 60, 16, 0, 1], grade: [120, 14, 80], gol: [16, 90, 50] };
delete PSOLID.coreto; delete PSOLID.rede;
const UMB = [['#e5533d', '#fff8ea'], ['#f4b942', '#fff8ea'], ['#1f9fb0', '#fff8ea'], ['#e5638a', '#ffe067'], ['#4f9a45', '#f7cf2d']];
