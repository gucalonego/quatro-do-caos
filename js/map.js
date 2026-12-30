// Planta da cidade de Porto Caju: ruas, quarteirões, prédios, objetos e terreno.
const WORLD = { w: 7200, h: 5400 };
const RX = [500, 1350, 2100, 3100, 3950, 4900, 5900], RY = [1150, 1900, 2550, 3300];
const ROAD = 64, WALK = 100; // meia largura do asfalto e até a borda da calçada
const HILL = { x0: 2100, x1: 3950, y: 480 }; // rua que sobe o morro
const coast = x => x >= 5950 ? 3700 : 4080 + 60 * Math.sin(x / 520) + 25 * Math.sin(x / 170);
const ISLAND = { x: 2700, y: 4960, rx: 460, ry: 250 };
const DECKS = [[3480, 3960, 90, 600], [3300, 4470, 450, 90], [6120, 3690, 80, 460], [6480, 3690, 80, 460], [6840, 3690, 80, 460], [2660, 4640, 70, 130]];
const TRAILS = [
  [[1350, 1080], [1330, 900], [1180, 700], [1040, 560]],
  [[3100, 440], [3090, 330], [3050, 220]],
  [[5960, 1500], [6200, 1480], [6470, 1590], [6640, 1800], [6640, 1990]],
  [[4900, 1080], [4950, 900], [5250, 740], [5230, 470], [4750, 300]],
  [[440, 2200], [300, 2150], [190, 1900], [260, 1500], [330, 1200], [300, 900]],
  [[5230, 470], [5700, 380], [6200, 560], [6500, 900], [6470, 1590]]
];
const ROADS = []; // [x0,y0,x1,y1]
for (const x of RX) ROADS.push([x, RY[0], x, RY[3]]);
for (const y of RY) ROADS.push([RX[0], y, RX[6], y]);
ROADS.push([HILL.x0, HILL.y, HILL.x0, RY[0]], [HILL.x1, HILL.y, HILL.x1, RY[0]], [HILL.x0, HILL.y, HILL.x1, HILL.y], [RX[6], RY[2], 6700, RY[2]], [6700, RY[2], 6700, 3560]);
// cruzamentos por onde o trânsito circula
const NODES = [];
{ const id = {}; const add = (x, y) => { id[x + ',' + y] = NODES.length; NODES.push({ x, y, n: [] }); };
  for (const x of RX) for (const y of RY) add(x, y); add(HILL.x0, HILL.y); add(HILL.x1, HILL.y);
  const link = (a, b) => { const A = id[a.join()], B = id[b.join()]; NODES[A].n.push(B); NODES[B].n.push(A); };
  RX.forEach((x, i) => RY.forEach((y, j) => { if (i < 6) link([x, y], [RX[i + 1], y]); if (j < 3) link([x, y], [x, RY[j + 1]]); }));
  link([HILL.x0, HILL.y], [HILL.x0, RY[0]]); link([HILL.x1, HILL.y], [HILL.x1, RY[0]]); link([HILL.x0, HILL.y], [HILL.x1, HILL.y]);
}
const PLAZA = { x: 2200, y: 2000, w: 800, h: 450 };

const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
const roadDist = (x, y) => { let m = 1e9; for (const r of ROADS) { const dx = Math.max(Math.min(r[0], r[2]) - x, 0, x - Math.max(r[0], r[2])), dy = Math.max(Math.min(r[1], r[3]) - y, 0, y - Math.max(r[1], r[3])); const d = Math.max(dx, dy); if (d < m) m = d; } return m; };
const trailDist = (x, y) => { let m = 1e9; for (const t of TRAILS) for (let i = 1; i < t.length; i++) { const d = segD(x, y, t[i - 1], t[i]); if (d < m) m = d; } return m; };
const onIsland = (x, y, k = 1) => ((x - ISLAND.x) / (ISLAND.rx * k)) ** 2 + ((y - ISLAND.y) / (ISLAND.ry * k)) ** 2 < 1;
function terrain(x, y) {
  if (x > 7600) return 'floor';
  for (const d of DECKS) if (x > d[0] && x < d[0] + d[2] && y > d[1] && y < d[1] + d[3]) return 'deck';
  if (y > coast(x)) return onIsland(x, y) ? (onIsland(x, y, .74) ? 'grass' : 'sand') : 'sea';
  const r = roadDist(x, y);
  if (r < ROAD) return 'road';
  if (r < WALK) return 'walk';
  if (x > 5990 && y > 2330) return 'paver';
  if (y > RY[3]) return y < 3500 ? 'calcadao' : 'sand';
  if (x > PLAZA.x && x < PLAZA.x + PLAZA.w && y > PLAZA.y && y < PLAZA.y + PLAZA.h) return 'paver';
  if (trailDist(x, y) < 30) return 'dirt';
  return 'grass';
}
const WALKABLE = { walk: 1, sand: 1, calcadao: 1, paver: 1, dirt: 1, deck: 1 };

/* ---------- objetos ---------- */
const BLD = [], PROPS = [], SOLIDS = [], PARK = [], HIDDEN = [], ROOMS = {};
const _cells = new Map(), CS = 256;
function addSolid(s) {
  SOLIDS.push(s);
  for (let i = s.x / CS | 0; i <= (s.x + s.w) / CS; i++) for (let j = s.y / CS | 0; j <= (s.y + s.d) / CS; j++) { const k = i * 1000 + j; if (!_cells.has(k)) _cells.set(k, []); _cells.get(k).push(s); }
  return s;
}
const _near = [];
function solidsNear(x, y, r) {
  _near.length = 0;
  for (let i = (x - r) / CS | 0; i <= (x + r) / CS; i++) for (let j = (y - r) / CS | 0; j <= (y + r) / CS; j++) { const a = _cells.get(i * 1000 + j); if (a) for (const s of a) if (!s.off && s.x < x + r && s.x + s.w > x - r && s.y < y + r && s.y + s.d > y - r && !_near.includes(s)) _near.push(s); }
  return _near;
}
const blocked = (x, y, r = 12) => { for (const s of solidsNear(x, y, r)) if (x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.d + r) return true; return false; };

const ALTO = { predio: 1.5, hotel: 1.42, hospital: 1.2, shopping: 1.2, farol: 1.35, loja: 1.1, casa: 1.08, barraco: 1.12, igreja: 1.25, mansao: 1.12, garagem: 1.08 };
function bld(style, x, bottom, w, d, h, o = {}) {
  h = Math.round(h * (ALTO[style] || 1));
  const b = { style, x, y: bottom - d, w, d, h, id: BLD.length, ...o };
  BLD.push(b); b.solid = addSolid({ x, y: bottom - d, w, d, h, roof: 1, climb: 1, b });
  if (o.room) b.door = { x: x + w * (o.dx || .5), y: bottom + 8 };
  return b;
}
function prop(t, x, y, o = {}) { const p = { t, x, y, ...o }; PROPS.push(p); return p; }

(function build() {
  const R = seeded(77), rr = (a, b) => a + R() * (b - a), pk = a => a[R() * a.length | 0];
  const W1 = ['#f2d5a8', '#e9b7a0', '#bfdcd6', '#f5efe0', '#d9c6e4', '#f7cf8a', '#a9cfe0', '#eec3c3'];
  const HOT = ['#ef7d57', '#f4b942', '#4fb3a5', '#e5638a', '#5a8fd0', '#8cc063', '#c97bd0', '#f08a3c'];
  // --- faixa da praia (linha 3) ---
  let B = 3200;
  bld('hotel', 610, B, 210, 120, 330, { c: '#f7efe0', c2: '#2a8f8a', name: 'COPA CAIU HOTEL' });
  bld('loja', 850, B, 170, 110, 96, { c: '#e5533d', c2: '#f7cf2d', name: 'BAR DO ZÉ', room: 'bar' });
  bld('predio', 1050, B, 180, 120, 270, { c: '#bfdcd6', c2: '#2f6f78' });
  bld('loja', 1460, B, 190, 120, 104, { c: '#2f7f63', c2: '#f5efe0', name: 'MOQUECA QUÂNTICA', room: 'restaurante' });
  bld('predio', 1680, B, 150, 120, 350, { c: '#f2d5a8', c2: '#a8552f', v: 1 });
  bld('predio', 1850, B, 140, 110, 250, { c: '#e9b7a0', c2: '#7a3b4a', v: 2 });
  bld('loja', 2220, B, 190, 120, 100, { c: '#e5638a', c2: '#fff3da', name: 'CHITA CHIQUE', room: 'roupas' });
  bld('predio', 2440, B, 160, 120, 300, { c: '#f5efe0', c2: '#30639b', v: 2 });
  bld('predio', 2630, B, 160, 130, 400, { c: '#a9cfe0', c2: '#1f3f66', v: 1, antena: 1, name: 'ED. ANTENA' });
  bld('loja', 2820, B, 160, 110, 92, { c: '#5a8fd0', c2: '#ffe3ec', name: 'GELA GOELA', room: 'sorvete' });
  bld('predio', 3210, B, 170, 120, 290, { c: '#d9c6e4', c2: '#5b3f86', v: 0 });
  bld('loja', 3410, B, 170, 110, 100, { c: '#c97bd0', c2: '#ffe067', name: 'KARAOKÊ DA TIA', room: 'karaoke' });
  bld('predio', 3610, B, 220, 120, 230, { c: '#f7cf8a', c2: '#a8552f', v: 1 });
  bld('garagem', 4540, B, 240, 130, 110, { c: '#5b636e', c2: '#f4b942', name: 'GARAGEM DO TONHÃO', room: 'garagem' });
  bld('loja', 4070, 2860, 200, 100, 84, { c: '#f5efe0', c2: '#d8342b', name: 'IPIROUCA CONVENIÊNCIA', room: 'posto' });
  bld('hotel', 5020, B, 230, 120, 300, { c: '#f5efe0', c2: '#d85a3c', name: 'POUSADA SOL E SAL' });
  bld('loja', 5280, B, 170, 110, 98, { c: '#1f9fb0', c2: '#fff3da', name: 'SURFE OU SAIA', room: 'surfe' });
  bld('predio', 5480, B, 150, 120, 340, { c: '#eec3c3', c2: '#8c3b4f', v: 2 });
  bld('predio', 5650, B, 140, 110, 240, { c: '#bfdcd6', c2: '#2f6f78', v: 1 });
  // --- linha 2 ---
  B = 2450;
  for (let i = 0; i < 4; i++) bld('casa', 615 + i * 158, B, 128, 90, 74, { c: W1[i], c2: HOT[i] });
  for (let i = 0; i < 3; i++) bld('casa', 680 + i * 185, 2150, 128, 90, 74, { c: W1[i + 3], c2: HOT[i + 4] });
  bld('hospital', 1490, B, 400, 150, 200, { c: '#f7f7f2', c2: '#d8342b', name: 'HOSPITAL SANTA PACIÊNCIA', room: 'hospital' });
  bld('shopping', 3215, B, 470, 180, 190, { c: '#f4e7cf', c2: '#e5533d', name: 'SHOPPING CAJU', room: 'shopping' });
  bld('delegacia', 4080, B, 270, 140, 140, { c: '#dfe5ea', c2: '#1f4b8f', name: 'DELEGACIA', room: 'delegacia' });
  bld('predio', 4400, B, 160, 120, 260, { c: '#f2d5a8', c2: '#6b7d2f', v: 0 });
  bld('predio', 4600, B, 180, 120, 310, { c: '#a9cfe0', c2: '#30639b', v: 2 });
  bld('galpao', 5020, B, 260, 150, 120, { c: '#b7734a', c2: '#7c4527', name: 'FRIACA GELO LTDA' });
  bld('galpao', 5320, B, 220, 140, 110, { c: '#6f8f9b', c2: '#46616c', name: 'DEPÓSITO 7' });
  bld('predio', 5600, B, 180, 120, 220, { c: '#e9b7a0', c2: '#7a3b4a', v: 1 });
  // segunda fileira dos quarteirões: a cidade fica mais cheia
  for (const [s, x, y, w, d, h, c, c2, v, name] of [
    ['predio', 640, 2790, 150, 110, 250, 3, '#30639b', 1], ['casa', 830, 2770, 130, 90, 74, 1, '#4fb3a5'], ['predio', 1010, 2795, 160, 115, 320, 4, '#5b3f86', 0], ['predio', 1480, 2790, 150, 110, 290, 5, '#a8552f', 2], ['predio', 1670, 2790, 130, 110, 380, 6, '#1f3f66', 1], ['casa', 1845, 2770, 130, 90, 74, 7, '#e5638a'],
    ['predio', 2230, 2790, 150, 110, 340, 0, '#2a8f8a', 0], ['predio', 2420, 2795, 170, 115, 260, 2, '#7a3b4a', 2], ['predio', 2800, 2790, 160, 110, 360, 6, '#30639b', 1], ['predio', 3225, 2790, 150, 110, 300, 7, '#8c3b4f', 2], ['predio', 3415, 2795, 160, 115, 420, 3, '#2f6f78', 1], ['predio', 3640, 2790, 170, 110, 270, 5, '#6b7d2f', 0],
    ['predio', 5095, 2790, 125, 110, 310, 4, '#5b3f86', 2], ['predio', 5230, 2795, 150, 115, 230, 1, '#a8552f', 0], ['predio', 5430, 2790, 160, 110, 370, 2, '#1f3f66', 1], ['predio', 5640, 2790, 140, 110, 280, 0, '#2a8f8a', 2],
    ['predio', 3640, 2150, 170, 110, 300, 7, '#5b3f86', 0], ['predio', 4110, 2140, 150, 110, 260, 5, '#8c3b4f', 1], ['predio', 4300, 2140, 150, 110, 350, 6, '#30639b', 2], ['predio', 5030, 2140, 170, 110, 240, 1, '#2f6f78', 1], ['predio', 5250, 2140, 150, 110, 330, 3, '#a8552f', 0], ['predio', 5600, 2140, 170, 110, 290, 4, '#7a3b4a', 2],
    ['predio', 4290, 1400, 150, 110, 230, 2, '#5b3f86', 0], ['casa', 4500, 1390, 130, 90, 74, 0, '#f08a3c'], ['predio', 4650, 1400, 130, 110, 300, 5, '#2a8f8a', 1]
  ]) bld(s, x, y, w, d, h, { c: W1[c], c2, v, name });
  // --- linha 1 ---
  B = 1800;
  bld('mansao', 660, 1640, 330, 140, 116, { c: '#fbf7ec', c2: '#c08a4a', pool: [1030, 1500, 170, 110] });
  bld('mansao', 1490, 1540, 380, 150, 130, { c: '#dfe9f2', c2: '#3a5a86', name: 'MANSÃO FRIACA', pool: [1500, 1610, 180, 90] });
  for (let i = 0; i < 4; i++) bld('casa', 2215 + i * 195, B, 140, 96, 78, { c: W1[(i + 2) % 8], c2: HOT[(i + 3) % 8] });
  for (let i = 0; i < 4; i++) bld('casa', 3215 + i * 162, B, 134, 92, 76, { c: W1[(i + 5) % 8], c2: HOT[(i + 1) % 8] });
  for (let i = 0; i < 3; i++) bld('casa', 3240 + i * 205, 1450, 134, 92, 76, { c: W1[(i + 1) % 8], c2: HOT[(i + 6) % 8] });
  bld('igreja', 4080, B, 170, 150, 150, { c: '#fbf3df', c2: '#e0a53a', name: '' });
  bld('predio', 4290, B, 160, 120, 280, { c: '#eec3c3', c2: '#8c3b4f', v: 2 });
  bld('predio', 4480, B, 150, 120, 220, { c: '#f5efe0', c2: '#2a8f8a', v: 0 });
  bld('predio', 4660, B, 130, 110, 330, { c: '#d9c6e4', c2: '#5b3f86', v: 1 });
  bld('casa', 5030, B, 140, 96, 78, { c: W1[2], c2: HOT[2] });
  // --- morro do Sossego ---
  let k = 0;
  for (const [y, x0, n] of [[700, 2230, 9], [860, 2300, 8], [1035, 2230, 9]]) for (let i = 0; i < n; i++) {
    if (y === 860 && i === 4) continue;
    const w = rr(110, 145), h = pk([58, 74, 92, 116]); bld('barraco', x0 + i * 182 + rr(0, 20), y, w, rr(74, 88), h, { c: HOT[k % 8], c2: W1[k % 8], v: k % 3 }); k++;
  }
  // --- farol e porto ---
  bld('farol', 6590, 2090, 90, 80, 270, { c: '#fbf7ec', c2: '#d8342b' });
  bld('galpao', 6080, 2470, 300, 110, 130, { c: '#4f7f86', c2: '#2f545a', name: 'PORTO CAJU  A' });
  bld('galpao', 6800, 2700, 300, 150, 130, { c: '#a8552f', c2: '#6e3319', name: 'PORTO CAJU  B' });
  const CC = [0, 1, 2, 3];
  [[6080, 2780], [6200, 2780], [6320, 2780], [6080, 2900], [6320, 2900], [6450, 2900], [6080, 3080], [6200, 3080], [6440, 3080], [6200, 3240], [6320, 3240], [6440, 3240], [6820, 2880], [6950, 2880], [6950, 3010], [6820, 3190], [6950, 3190], [7060, 3190]].forEach(([x, y], i) => { const two = i % 4 === 1; bld('container', x, y, 106, 46, two ? 96 : 48, { v: CC[i % 4], two }); });
  // --- ilha ---
  bld('oca', 2500, 4950, 130, 80, 70, { c: '#c99a55', c2: '#8a6230' });
  // --- quiosques ---
  [900, 1750, 2600, 3300, 4300, 5250].forEach((x, i) => bld('quiosque', x, 3600, 124, 54, 66, { c: HOT[(i * 3 + 2) % 8], c2: '#d5a95c', name: ['SEU BIU', 'CALDO DO GIL', 'DONA CIDA', 'PEIXE FRITO', 'MATE GELADO', 'TAPIOCA TOP'][i] }));

  // postes, palmeiras e bancos
  for (let x = 580; x < 5880; x += 190) { prop('lamp', x, 3392); prop('palm', x + 95, 3505, { v: (x / 190 | 0) % 2 }); }
  for (let x = 640; x < 5800; x += 380) prop('bench', x, 3486);
  for (const y of RY.slice(0, 3)) for (let x = 610; x < 5850; x += 250) if (RX.every(r => Math.abs(r - x) > 100)) { prop('lamp', x, y - 72); if ((x / 250 | 0) % 2) prop('trash', x + 60, y + 90); else prop('hydrant', x + 60, y + 88); }
  for (let y = 1240; y < 3200; y += 230) for (const x of RX) if (RY.every(r => Math.abs(r - y) > 105)) prop('arvrua', x + 84, y, { v: (y / 230 | 0) % 3 });
  for (let x = 2250; x < 3900; x += 260) prop('lamp', x, 408);
  // praia
  for (let i = 0; i < 74; i++) { const x = rr(560, 5800), y = rr(3680, coast(x) - 70); if (Math.abs(x - 3525) < 90 || PROPS.some(p => p.y > 3640 && dist(p.x, p.y, x, y) < 95)) continue; prop('guarda', x, y, { v: R() * 5 | 0 }); if (R() < .8) prop('canga', x + pk([-46, 46]), y + 12, { v: R() * 4 | 0 }); }
  prop('rede', 1200, 3760); prop('rede', 4700, 3780); prop('salva', 2100, 3730); prop('salva', 4050, 3740);
  for (let i = 0; i < 6; i++) prop('prancha', 5290 + i * 30, 3660, { v: i % 4 });
  // praça
  prop('fonte', 2600, 2270); prop('estatua', 2600, 2075); prop('coreto', 2860, 2390);
  for (const [x, y] of [[2260, 2070], [2400, 2060], [2800, 2060], [2940, 2070], [2250, 2230], [2950, 2230], [2260, 2400], [2420, 2420]]) prop('arvore', x, y, { v: (x / 10 | 0) % 3 });
  for (const [x, y] of [[2430, 2250], [2770, 2250], [2520, 2380], [2690, 2380]]) prop('bench', x, y);
  for (const [x, y] of [[2340, 2160], [2860, 2160], [2340, 2350]]) prop('canteiro', x, y);
  // posto: bombas e cobertura
  prop('bomba', 4150, 3010); prop('bomba', 4310, 3010); prop('cobertura', 4230, 3060);
  // campinho no quarteirão das casas
  prop('gol', 2330, 1430); prop('gol', 2870, 1430, { flip: 1 });
  // obstáculos do porto
  prop('guindaste', 6420, 3640); prop('guindaste', 6990, 3640);
  for (const [x, y] of [[6250, 3440], [6300, 3460], [6780, 3420], [6560, 3300], [6900, 3480]]) prop('caixa', x, y);
  prop('cachoeira', 1000, 470); prop('barraca', 4700, 320); prop('ruina', 300, 860); prop('binoculo', 3010, 190); prop('binoculo', 3100, 190);
  // grades dos muros da mansão Friaca (dão o caminho da missão de espionagem)
  for (const [x, y, w, d] of [[1460, 1330, 480, 10], [1460, 1330, 10, 450], [1930, 1330, 10, 450], [1460, 1770, 180, 10], [1760, 1770, 180, 10]]) { addSolid({ x, y, w, d, h: 46, muro: 1 }); prop(w > d ? 'muroh' : 'murov', x + w / 2, y + d, { len: w > d ? w : d }); }

  // sólidos dos objetos
  for (const p of PROPS) { const s = PSOLID[p.t], e = escObj(p.t, p.x); if (s) p.solid = addSolid({ x: p.x - s[0] * e / 2, y: p.y - s[1] * e, w: s[0] * e, d: s[1] * e, h: s[2] * e, pole: s[3], roof: s[4], t: p.t }); }

  // mata atlântica: preenche tudo que não é rua, trilha nem construção
  const tries = (x0, y0, x1, y1, n, types) => { for (let i = 0; i < n; i++) {
    const x = rr(x0, x1), y = rr(y0, y1); if (terrain(x, y) !== 'grass' || roadDist(x, y) < 118 || trailDist(x, y) < 52 || blocked(x, y, 34)) continue;
    if (dist(x, y, 1000, 520) < 150 || dist(x, y, 3050, 220) < 120 || dist(x, y, 4720, 320) < 110 || dist(x, y, 300, 880) < 130 || dist(x, y, 6635, 2090) < 140 || dist(x, y, 2700, 4900) < 90) continue;
    const t = pk(types), s = PSOLID[t]; prop(t, x, y, { v: R() * 3 | 0, solid: s && addSolid({ x: x - s[0] / 2, y: y - s[1], w: s[0], d: s[1], h: s[2], pole: 1 }) });
  } };
  tries(30, 40, 2000, 1040, 330, ['arvore', 'arvore', 'palm', 'moita', 'samambaia', 'pedra']);
  tries(4060, 40, 7160, 1040, 520, ['arvore', 'arvore', 'palm', 'moita', 'samambaia', 'pedra']);
  tries(2050, 40, 4000, 370, 150, ['arvore', 'moita', 'samambaia', 'palm']);
  tries(6010, 1040, 7160, 2300, 260, ['arvore', 'arvore', 'moita', 'palm', 'pedra']);
  tries(30, 1050, 395, 3390, 200, ['arvore', 'palm', 'moita', 'samambaia']);
  tries(5020, 1260, 5790, 1690, 26, ['arvore', 'moita']);
  tries(2350, 4750, 3100, 5150, 60, ['palm', 'moita', 'samambaia', 'palm']);
  for (const [x0, y0, x1, y1, n] of [[610, 1260, 1230, 1480, 10], [1210, 1280, 1240, 1790, 6], [610, 2010, 1240, 2060, 8], [1470, 2010, 1980, 2280, 14], [3215, 2010, 3840, 2240, 16], [4080, 2010, 4790, 2300, 16], [5020, 2010, 5790, 2290, 12], [610, 2670, 1230, 2990, 14], [1470, 2670, 1990, 2990, 14], [2220, 2670, 2980, 2990, 18], [3220, 2670, 3840, 2990, 14], [4500, 2670, 4790, 3040, 8], [5020, 2670, 5790, 2990, 16], [2220, 1530, 2990, 1690, 8], [4080, 1270, 4790, 1620, 14], [2230, 560, 3840, 1080, 26]]) tries(x0, y0, x1, y1, n, ['arvore', 'moita', 'canteiro', 'palm']);

  // carros estacionados, motos, bicicletas e barcos: tipo, x, y, ângulo
  PARK.push(['fusca', 1130, 3222 - 0, 0], ['sedan', 1960, 3400 - 42, Math.PI], ['moto', 2470, 3225, 0], ['bike', 2540, 3440, 0], ['bike', 1560, 3440, 0], ['bike', 4120, 3440, 0], ['buggy', 2860, 3650, .3], ['buggy', 5000, 3660, 2.8], ['kombi', 3390, 3225, 0], ['pickup', 4300, 2960, 0], ['sedan', 4420, 2940, 1.57],
    ['moto', 4480, 3225, 0], ['policia', 4210, 2478, 0], ['policia', 4330, 2478, 0], ['ambulancia', 1700, 2480, 0], ['fusca', 3600, 2492, 0], ['sedan', 3420, 2480, 0], ['esporte', 1080, 1700, 0], ['esporte', 1740, 1690, 0], ['moto', 2700, 560, 0], ['bike', 3040, 560, 0], ['fusca', 3500, 560, 0], ['pickup', 5140, 2494, 0], ['kombi', 5700, 1770, 0], ['pickup', 6250, 2620, 0], ['moto', 6050, 1420, 0], ['bike', 2350, 2420, 0], ['moto', 5300, 3225, 0], ['bike', 5480, 3440, 0],
    ['lancha', 3420, 4660, 1.57], ['jet', 3630, 4640, 1.57], ['lancha', 6060, 3900, 1.57], ['lancha', 6620, 3920, 1.57], ['pesqueiro', 6980, 3930, 1.57], ['jet', 6300, 3900, 1.57], ['lancha', 2570, 4660, 0], ['jet', 1500, 4300, 0], ['jet', 5100, 4280, 0]);

  // cocos dourados escondidos: x, y, z (altura; em cima de prédio)
  const top = n => { const b = BLD.find(b => b.name === n); return [b.x + b.w / 2, b.y + b.d / 2, b.h]; };
  HIDDEN.push(top('ED. ANTENA'), top('COPA CAIU HOTEL'), top('SHOPPING CAJU'), top('POUSADA SOL E SAL'), top('HOSPITAL SANTA PACIÊNCIA'), [6635, 2050, Math.round(270 * ALTO.farol)], [1000, 540, 0], [3050, 190, 0], [4720, 380, 0], [300, 930, 0], [2700, 4900, 0], [2380, 5010, 0], [3525, 4530, 0], [7120, 2320, 0], [60, 3560, 0], [5700, 1400, 0], [2600, 2120, 0], [2960, 870, 0], [6880, 4130, 0], [4680, 2130, 0], [4560, 4500, 0], [900, 4600, 0], [1700, 1300, 0], [6200, 520, 0]);

  // interiores
  const NAMES = { bar: 'Bar do Zé', restaurante: 'Moqueca Quântica', roupas: 'Chita Chique', sorvete: 'Gela Goela', karaoke: 'Karaokê da Tia', garagem: 'Garagem do Tonhão', posto: 'Ipirouca Conveniência', surfe: 'Surfe ou Saia', hospital: 'Hospital Santa Paciência', shopping: 'Shopping Caju', delegacia: 'Delegacia' };
  const FL = { bar: ['#a8713f', '#e9c99a'], restaurante: ['#c7643f', '#f5e3c0'], roupas: ['#f0c9d4', '#e5638a'], sorvete: ['#dff0f7', '#7cc3e6'], karaoke: ['#3b2458', '#7a3fb0'], garagem: ['#8b9097', '#5b636e'], posto: ['#efe9dc', '#d8342b'], surfe: ['#e6cf9c', '#1f9fb0'], hospital: ['#eaf3f1', '#9fd0c9'], shopping: ['#f2e6cf', '#e8a24a'], delegacia: ['#c9d2d9', '#4a6a94'] };
  Object.keys(NAMES).forEach((id, i) => {
    const w = id === 'shopping' ? 900 : 560, h = id === 'shopping' ? 460 : 340, x = 8000 + i * 1200, y = 1000;
    const rm = ROOMS[id] = { id, n: NAMES[id], x, y, w, h, fl: FL[id], out: { x: x + w / 2, y: y + h - 14 }, npc: { x: x + w / 2, y: y + 58 } };
    for (const s of [[x - 40, y - 60, w + 80, 74], [x - 40, y, 40, h], [x + w, y, 40, h], [x - 40, y + h, w + 80, 40]]) addSolid({ x: s[0], y: s[1], w: s[2], d: s[3], h: 999 });
    addSolid({ x: x + w / 2 - 110, y: y + 78, w: 220, d: 26, h: 40, roof: 1 }); prop('balcao', x + w / 2, y + 104, { c: FL[id][1] });
    const put = (t, px, py, o) => { const s = PSOLID[t]; prop(t, x + px, y + py, { ...o, solid: s && addSolid({ x: x + px - s[0] / 2, y: y + py - s[1], w: s[0], d: s[1], h: s[2], roof: s[4] }) }); };
    if (['bar', 'restaurante', 'sorvete', 'karaoke', 'posto'].includes(id)) for (const [a, b] of [[100, 190], [100, 280], [460, 190], [460, 280]]) put('mesa', a, b);
    if (id === 'karaoke') put('palco', 480, 90);
    if (id === 'roupas' || id === 'surfe') for (const [a, b] of [[90, 180], [90, 270], [470, 180], [470, 270]]) put(id === 'surfe' ? 'prancha' : 'arara', a, b, { v: (a + b) % 4 });
    if (id === 'hospital') for (const [a, b] of [[90, 180], [90, 280], [470, 180], [470, 280]]) put('maca', a, b);
    if (id === 'garagem') for (const [a, b] of [[80, 180], [110, 260], [480, 200]]) put('pneus', a, b);
    if (id === 'delegacia') { put('grade', 460, 170); for (const [a, b] of [[90, 190], [90, 280]]) put('mesa', a, b); }
    if (id === 'shopping') { put('fonte', 660, 260); for (const [a, b] of [[110, 200], [110, 320], [790, 200], [790, 320]]) put('arara', a, b, { v: b % 4 }); for (const [a, b] of [[280, 380], [620, 380]]) put('mesa', a, b); }
    const o = BLD.find(b => b.room === id); rm.door = o.door;
  });
})();
