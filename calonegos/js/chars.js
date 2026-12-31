// Estampas das camisetas e emblemas dos bonés, pintados na roupa das pessoas em 3D.
function capEmblem(c, e) {
  if (e === 'palm') for (const [x, y, k] of [[-23, -76, .72], [0, -79, .85], [22, -75, .72]]) {
    c.save(); c.translate(x, y); c.scale(k, k);
    P(c, 'M0,14C1,6 0,2 0,-4', null, '#3c3a3d', 2.4);
    P(c, 'M0,-4C-4,-10 -9,-8 -11,-3M0,-4C4,-10 9,-8 11,-3M0,-4C-3,-12 -7,-12 -9,-10M0,-4C3,-12 7,-12 9,-10', null, '#3c3a3d', 2.2);
    c.restore();
  }
  if (e === 'gira') { c.save(); c.translate(-4, -76); P(c, 'M-11,14L-9,-1C-7,-6 0,-7 3,-9L11,-23L18,-22L15,-18L9,-6C8,0 7,4 7,14L4,14L3,3L-3,4L-5,14L-7,14L-6,4L-8,14Z', '#2b3157', '#2b3157', 1.5); c.restore(); }
  if (e === 'caju') { P(c, 'M-9,-84C-12,-70 -6,-62 0,-62C7,-62 12,-70 9,-84C4,-88 -4,-88 -9,-84Z', '#f7b52d', '#6e1511', 2); P(c, 'M-3,-88C-8,-96 4,-98 5,-90Z', '#6b4a2a'); }
  if (e === 'onda') P(c, 'M-22,-72C-14,-86 -4,-86 -2,-74C4,-86 14,-86 20,-74', null, '#fff', 4);
}
function topPattern(c, T, back) {
  c.fillStyle = c.strokeStyle = T.b;
  const p = T.pat;
  if (p === 'listra') for (let y = -47; y < -20; y += 5) c.fillRect(-16, y, 32, 2.2);
  if (p === 'onda') for (let y = -46; y < -18; y += 6) { c.beginPath(); c.moveTo(-16, y); for (let x = -16; x <= 16; x += 2) c.lineTo(x, y + Math.sin(x * .6) * 1.8); c.lineWidth = 2.4; c.stroke(); }
  if (p === 'ponto') for (let y = -46; y < -20; y += 4) for (let x = -14; x < 15; x += 4) c.fillRect(x + (y / 4 & 1) * 2, y, 1.1, 1.1);
  if (p === 'folha') { c.lineWidth = 1.1; for (const [x, y, r] of [[-8, -40, .5], [6, -44, -.6], [2, -32, .9], [-6, -27, -.4], [9, -30, .3], [-12, -33, 1.2]]) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -5); for (let i = -4; i < 4; i += 2) { c.moveTo(0, i + 1); c.lineTo(3.4, i - 1.6); c.moveTo(0, i + 1); c.lineTo(-3.4, i - 1.6); } c.stroke(); c.restore(); } }
  if (p === 'flor') for (const [x, y] of [[-9, -42], [2, -45], [9, -38], [-3, -36], [-10, -31], [5, -30], [-3, -25], [11, -27]]) { for (let i = 0; i < 5; i++) E(c, x + Math.cos(i * 1.256) * 1.9, y + Math.sin(i * 1.256) * 1.9, 1.3, 1.3, i % 2 ? T.b : '#ff7f6b'); E(c, x, y, 1, 1, '#fff'); }
  if (p === 'teia') {
    R(c, -16, -31, 32, 14, T.b); c.lineWidth = .7; c.strokeStyle = '#7d1a16';
    c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(0, -44); c.lineTo(Math.cos(i * .4) * 26, -44 + Math.sin(i * .4) * 13); } for (const r of [5, 9, 13]) { c.moveTo(r, -44); for (let i = 1; i < 9; i++) c.lineTo(Math.cos(i * .4) * r, -44 + Math.sin(i * .4) * r); } c.stroke();
    if (!back) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -36.5, 3.4, .2, Math.PI - .2); c.moveTo(-3.8, -39); c.lineTo(-1, -37.4); c.moveTo(3.8, -39); c.lineTo(1, -37.4); c.stroke(); }
  }
  if (p === 'capi' && !back) { RR(c, -6, -41, 12, 9, 4, T.b); E(c, 0, -34.6, 3.4, 2, '#4d2f1e'); E(c, -3, -38, .9, .9, '#2a1a14'); E(c, 3, -38, .9, .9, '#2a1a14'); }
  if (p === 'gola') { c.lineWidth = 2.2; c.beginPath(); c.arc(0, -49.5, 5.6, .2, Math.PI - .2); c.stroke(); c.fillRect(-16, -23.4, 32, 1.8); }
}
function limb(c, pts, w, col, line) {
  c.lineCap = c.lineJoin = 'round';
  for (const [cw, cc] of [[w + 2.4, line], [w, col]]) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = cw; c.strokeStyle = cc; c.stroke(); }
}
for (const id of ORDER) CHARS[id].id = id;
