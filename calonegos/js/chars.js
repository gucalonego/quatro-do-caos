// Desenho dos personagens. As cabeças foram traçadas a partir das fotos.
// O mesmo desenho serve para retrato, diálogo, prévia e boneco no mapa.
const NOLINE = '#2a1a14';

function facePath(hw, jw, jy, cy) {
  return `M${-hw},-36C${-hw - 3},0 ${-hw},${jy - 26} ${-jw},${jy}C${-jw + 12},${cy - 14} ${-20},${cy} 0,${cy}C20,${cy} ${jw - 12},${cy - 14} ${jw},${jy}C${hw},${jy - 26} ${hw + 3},0 ${hw},-36C${hw - 6},-84 ${-hw + 6},-84 ${-hw},-36Z`;
}
const FACES = {
  felipe: { hw: 58, jw: 44, jy: 64, cy: 102 },
  gustavo: { hw: 60, jw: 50, jy: 58, cy: 93 },
  julia: { hw: 56, jw: 41, jy: 60, cy: 94 },
  giovana: { hw: 55, jw: 38, jy: 55, cy: 88 },
  angelo: { hw: 63, jw: 55, jy: 58, cy: 98 },
  lelo: { hw: 61, jw: 53, jy: 62, cy: 100 }
};

function drawGlasses(c, id) {
  const g = CLOTHES.gls[id]; if (!g || !g.t) return;
  const shapes = {
    hexa: 'M8,-17L20,-20L46,-20L57,-14L54,8L44,19L20,19L10,8Z',
    quad: 'M8,-16C22,-21 46,-20 58,-15C60,0 56,14 47,19C36,22 20,20 13,14C8,6 7,-6 8,-16Z',
    oval: 'M7,0C9,-11 20,-15 33,-15C48,-15 58,-9 60,-2C58,9 46,15 32,15C18,15 8,10 7,0Z',
    avi: 'M9,-14C24,-19 46,-19 57,-13C59,4 50,24 34,24C18,24 8,6 9,-14Z',
    cor: 'M33,24C14,10 6,0 8,-9C11,-21 27,-21 33,-10C39,-21 56,-21 58,-9C59,0 52,10 33,24Z',
    esp: 'M7,-17C22,-21 48,-21 60,-15C61,2 56,17 46,19C32,21 18,20 11,14C7,6 6,-6 7,-17Z',
    red: 'M9,0C9,-28 57,-28 57,0C57,27 9,27 9,0Z'
  };
  const d = shapes[g.t];
  c.save();
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    P(c, 'M55,-9L68,-6', null, g.a, 7);
    P(c, d, g.l, g.a, g.t === 'avi' ? 3 : g.t === 'red' ? 4 : 6);
    if (g.t === 'oval') { P(c, 'M12,-8C22,-14 40,-15 54,-9', null, '#9a5c2b', 1.6); P(c, 'M14,9C24,13 40,14 52,7', null, '#84491f', 1.3); }
    c.restore();
    if (g.t !== 'red') { c.save(); c.scale(s, 1); c.globalAlpha = .28; P(c, s > 0 ? 'M16,-13L30,-15L20,8L14,2Z' : 'M50,-13L38,-15L46,8L52,2Z', '#fff'); c.restore(); }
  }
  P(c, g.t === 'oval' ? 'M-8,-3C-4,-8 4,-8 8,-3' : 'M-9,-11C-4,-15 4,-15 9,-11', null, g.a, g.t === 'avi' ? 3 : 6);
  c.restore();
}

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
function drawCap(c, id, view) {
  const k = CLOTHES.cap[id]; if (!k || !k.a) return;
  const ln = '#6d5c4a';
  if (k.palha) {
    if (view !== 'back') { P(c, 'M-50,-44C-48,-112 48,-112 50,-44Z', k.a, ln, 3); P(c, 'M-51,-52C-20,-62 20,-62 51,-52L50,-40C20,-50 -20,-50 -50,-40Z', '#b23b2c'); E(c, 0, -38, 98, 17, k.a, ln, 3); P(c, 'M-80,-38C-40,-28 40,-28 80,-38M-66,-44C-30,-50 30,-50 66,-44', null, k.s, 2); P(c, 'M-47,-47C-20,-56 20,-56 47,-47L47,-42C20,-49 -20,-49 -47,-42Z', '#b23b2c'); }
    else { E(c, 0, -34, 98, 19, k.a, ln, 3); P(c, 'M-50,-38C-48,-112 48,-112 50,-38Z', k.a, ln, 3); P(c, 'M-51,-50C-20,-42 20,-42 51,-50L50,-38C20,-30 -20,-30 -50,-38Z', '#b23b2c'); }
    return;
  }
  if (view === 'back') {
    P(c, 'M-66,-14C-72,-74 -44,-108 0,-108C44,-108 72,-74 66,-14C40,-6 -40,-6 -66,-14Z', k.a, ln, 3);
    P(c, 'M0,-108L0,-34M-36,-98C-46,-70 -46,-40 -42,-12M36,-98C46,-70 46,-40 42,-12', null, k.s, 2.5);
    P(c, 'M-20,-10C-20,-38 20,-38 20,-10Z', '#2b1d19', ln, 2.5); return;
  }
  P(c, 'M-65,-30C-72,-80 -44,-110 0,-110C44,-110 72,-80 65,-30C30,-46 -30,-46 -65,-30Z', k.a, ln, 3);
  P(c, 'M30,-105C52,-92 64,-66 64,-32C58,-36 50,-38 44,-40C48,-66 44,-90 30,-105Z', k.s);
  P(c, 'M0,-109L0,-92M-34,-102C-46,-84 -50,-62 -49,-40M34,-102C46,-84 50,-62 49,-40', null, k.s, 2.2);
  capEmblem(c, k.e);
  P(c, 'M-66,-32C-40,-54 40,-54 66,-32C74,-24 74,-15 66,-14C36,-34 -36,-34 -66,-14C-74,-15 -74,-24 -66,-32Z', k.a, ln, 3);
  P(c, 'M-64,-18C-36,-36 36,-36 64,-18', null, k.s, 4);
  E(c, 0, -110, 5, 3, k.s);
}

function eye(c, x, col, sk, blink, lash) {
  if (blink) { P(c, `M${x - 13},2C${x - 5},9 ${x + 5},9 ${x + 13},2`, null, NOLINE, 4); return; }
  P(c, `M${x - 14},3C${x - 8},-8 ${x + 8},-8 ${x + 14},2C${x + 8},9 ${x - 8},9 ${x - 14},3Z`, '#fffaf4');
  E(c, x, 0, 7, 7.5, col); E(c, x, 0, 3.6, 3.8, '#1a100c'); E(c, x + 2.4, -2.6, 2, 2, '#fff');
  P(c, `M${x - 15},3C${x - 8},-9 ${x + 8},-9 ${x + 15},1`, null, NOLINE, lash ? 4.4 : 3.6);
  P(c, `M${x - 10},9C${x - 4},12 ${x + 4},12 ${x + 10},8`, null, sk.s, 2);
}
function mouth(c, y, w, talk, sk, lip, gum) { // sorriso com dentes, como nas fotos
  const h = talk ? 24 : 17;
  P(c, `M${-w},${y - 4}C${-w * .5},${y + 1} ${w * .5},${y + 1} ${w},${y - 4}C${w * .8},${y + h - 4} ${w * .35},${y + h} 0,${y + h}C${-w * .35},${y + h} ${-w * .8},${y + h - 4} ${-w},${y - 4}Z`, '#6e2320', lip, 4.5);
  P(c, `M${-w * .88},${y - 2}C${-w * .45},${y + 2} ${w * .45},${y + 2} ${w * .88},${y - 2}C${w * .72},${y + 9} ${w * .35},${y + 11} 0,${y + 11}C${-w * .35},${y + 11} ${-w * .72},${y + 9} ${-w * .88},${y - 2}Z`, '#fffdf6');
  P(c, `M${-w - 5},${y - 8}C${-w - 3},${y - 4} ${-w - 1},${y - 3} ${-w + 1},${y - 3}M${w + 5},${y - 8}C${w + 3},${y - 4} ${w + 1},${y - 3} ${w - 1},${y - 3}`, null, sk.s, 2.6);
}

// Penteados dos quatro
const HAIR = {
  felipe: {
    back: 'M-60,20C-80,8 -80,-30 -78,-52C-70,-100 70,-104 80,-52C88,-20 84,14 66,26C40,36 -40,40 -60,20Z',
    front: 'M-61,8C-72,2 -76,-14 -72,-26C-82,-32 -90,-46 -90,-64C-84,-58 -80,-56 -76,-56C-80,-78 -62,-96 -46,-98C-40,-114 -14,-122 4,-116C22,-124 46,-114 52,-102C70,-100 80,-84 78,-70C94,-62 94,-40 86,-30C94,-20 88,-4 78,2C82,8 84,10 90,8C84,18 72,18 64,10C66,-8 64,-24 57,-34C52,-28 46,-24 38,-23C44,-27 46,-31 45,-35C30,-34 16,-44 10,-60C-4,-70 -26,-68 -38,-58C-50,-48 -56,-26 -56,-4Z',
    hi: 'M-60,-60C-50,-84 -20,-98 8,-94M-34,-72C-14,-88 24,-90 44,-74M14,-62C26,-74 48,-72 62,-58M22,-50C36,-56 56,-52 70,-38M56,-86C66,-78 72,-66 72,-56M-74,-40C-72,-54 -66,-64 -58,-70M70,-26C76,-18 74,-8 70,-4M20,-106C34,-106 44,-98 50,-92',
    side: 'M-62,14C-76,2 -78,-24 -68,-40L-52,-36C-56,-20 -56,-6 -55,6ZM62,14C80,6 80,-24 68,-40L52,-36C58,-20 57,-6 56,6ZM72,8C78,14 84,12 88,8C82,2 78,0 72,-2Z'
  },
  gustavo: {
    back: 'M-66,42C-80,26 -78,-30 -72,-52C-60,-96 60,-96 72,-52C80,-20 78,10 70,28C40,46 -40,54 -58,60C-56,54 -60,48 -66,42Z',
    front: 'M-60,10C-70,6 -76,-10 -74,-34C-80,-60 -66,-84 -46,-90C-36,-104 -12,-110 2,-104C22,-108 46,-96 54,-84C70,-76 80,-54 76,-30C80,-8 74,16 64,24C62,8 63,-14 58,-30C50,-34 40,-36 32,-34C18,-32 8,-38 2,-42C-8,-40 -14,-40 -20,-34C-24,-40 -28,-42 -32,-42C-36,-36 -44,-32 -52,-30C-57,-16 -57,-2 -56,8Z',
    hi: 'M-58,-52C-50,-72 -34,-84 -14,-88M-40,-50C-34,-66 -18,-78 2,-82M-14,-48C-8,-64 8,-76 26,-78M10,-44C16,-58 32,-68 48,-64M34,-42C44,-52 56,-52 64,-44M4,-98C18,-98 32,-92 42,-82M-64,-36C-64,-24 -64,-14 -62,-6M68,-34C70,-20 68,-6 66,6',
    side: 'M-60,14C-74,2 -76,-24 -68,-42L-53,-38C-57,-20 -57,-6 -56,8ZM62,22C78,6 78,-24 68,-42L53,-38C58,-20 58,-4 58,10ZM-62,40C-72,48 -70,60 -64,70C-62,62 -56,56 -52,54Z'
  },
  julia: {
    back: 'M-58,-50C-80,-20 -76,20 -84,54C-92,84 -98,104 -90,130C-80,150 -58,152 -44,140L-30,60L30,60L42,140C58,154 82,148 90,128C96,104 88,80 80,50C74,20 80,-20 58,-50C36,-84 -36,-84 -58,-50Z',
    front: 'M0,-96C-44,-98 -70,-70 -68,-30C-70,10 -78,44 -82,70C-72,60 -58,30 -54,4C-50,-24 -34,-46 0,-66C34,-46 50,-24 54,4C58,30 72,60 82,70C78,44 70,10 68,-30C70,-70 44,-98 0,-96Z',
    hi: 'M-10,-86C-36,-80 -54,-58 -58,-26M10,-86C36,-80 54,-58 58,-26M-14,-72C-32,-62 -44,-46 -50,-26M14,-72C32,-62 44,-46 50,-26',
    locks: 'M-60,-24C-68,10 -66,30 -74,60C-82,90 -84,110 -76,128C-62,112 -56,70 -56,40C-54,20 -54,0 -55,-16ZM60,-24C68,10 66,30 74,60C82,90 84,110 76,128C62,112 56,70 56,40C54,20 54,0 55,-16Z',
    lockhi: 'M-65,10C-64,40 -76,66 -76,100M-60,30C-60,60 -68,86 -70,110M65,10C64,40 76,66 76,100M60,30C60,60 68,86 70,110'
  },
  giovana: {
    back: 'M-58,-50C-84,-22 -80,16 -88,48C-98,82 -86,100 -96,128C-100,152 -78,168 -58,160C-46,156 -40,146 -36,132L-30,60L30,60L36,132C40,146 46,156 58,160C78,168 100,152 96,128C86,100 98,82 88,48C80,16 84,-22 58,-50C36,-84 -36,-84 -58,-50Z',
    front: 'M-12,-95C-50,-94 -70,-66 -67,-28C-68,8 -76,30 -80,58C-68,48 -58,26 -55,2C-52,-24 -38,-44 -12,-62C22,-48 48,-28 55,2C58,26 68,48 80,58C76,30 68,8 67,-28C70,-70 36,-98 -12,-95Z',
    hi: 'M-18,-86C-42,-78 -56,-56 -59,-24M2,-86C36,-82 54,-60 59,-26M4,-70C28,-62 44,-46 50,-26',
    locks: 'M-60,-24C-72,4 -64,26 -76,52C-90,78 -76,98 -86,122C-90,140 -80,152 -68,152C-54,146 -60,122 -56,104C-50,82 -60,62 -56,40C-53,20 -54,0 -55,-16ZM60,-24C72,4 64,26 76,52C90,78 76,98 86,122C90,140 80,152 68,152C54,146 60,122 56,104C50,82 60,62 56,40C53,20 54,0 55,-16Z',
    lockhi: 'M-65,8C-62,34 -78,56 -76,82C-74,102 -80,116 -76,138M-60,34C-58,58 -68,74 -66,96C-64,112 -70,124 -66,140M65,8C62,34 78,56 76,82C74,102 80,116 76,138M60,34C58,58 68,74 66,96C64,112 70,124 66,140'
  },
  angelo: {
    back: 'M-66,20C-78,-10 -74,-48 -58,-66C-30,-90 30,-90 58,-66C74,-48 78,-10 66,20C40,40 -40,40 -66,20Z',
    front: 'M-63,2C-76,-18 -74,-48 -56,-64C-34,-88 34,-88 56,-64C74,-48 76,-18 63,2C62,-18 58,-34 48,-44C40,-62 24,-72 0,-73C-24,-72 -40,-62 -48,-44C-58,-34 -62,-18 -63,2Z',
    hi: 'M-60,-44C-56,-54 -48,-62 -40,-66M60,-44C56,-54 48,-62 40,-66M-66,-22C-66,-32 -62,-40 -58,-46M66,-22C66,-32 62,-40 58,-46',
    side: 'M-63,8C-74,-8 -74,-30 -66,-42L-53,-38C-57,-22 -58,-8 -57,6ZM63,8C74,-8 74,-30 66,-42L53,-38C57,-22 58,-8 57,6Z'
  },
  lelo: { // careca
    back: 'M0,0Z', front: '', hi: 'M-30,-66C-18,-74 -4,-76 8,-75', side: ''
  }
};

// Sobrancelhas, olhos, nariz, boca e barba: usado no retrato e no rosto 3D
function feicoes(c, H, o) {
  const id = H.id, sk = H.skin, hr = H.hair;
  const brow = hr.d;
  if (o.semSob) { /* no boneco 3D a sobrancelha é uma peça que mexe */ }
  else if (id === 'felipe') { P(c, 'M-48,-24C-38,-31 -22,-30 -11,-24M48,-24C38,-31 22,-30 11,-24', null, brow, 6.5); }
  else if (id === 'gustavo') { P(c, 'M-50,-22C-40,-31 -22,-30 -10,-22M50,-22C40,-31 22,-30 10,-22', null, brow, 8); }
  else if (id === 'julia') P(c, 'M-46,-15C-36,-22 -22,-22 -12,-17M46,-15C36,-22 22,-22 12,-17', null, '#4a3126', 5);
  else if (id === 'angelo') P(c, 'M-50,-24C-40,-32 -22,-30 -11,-24M50,-24C40,-32 22,-30 11,-24', null, '#b9b3aa', 7);
  else if (id === 'lelo') P(c, 'M-50,-19C-42,-29 -24,-27 -11,-19M50,-19C42,-29 24,-27 11,-19', null, '#4a3a33', 7);
  else if (id === 'giovana') P(c, 'M-47,-16C-37,-26 -23,-25 -12,-19M47,-16C37,-26 23,-25 12,-19', null, '#3a251d', 4);
  else P(c, H.brave ? 'M-46,-24L-12,-14M46,-24L12,-14' : 'M-44,-20C-36,-26 -22,-25 -14,-20M44,-20C36,-26 22,-25 14,-20', null, H.browc || brow, 6);
  const ec = id === 'julia' ? '#6b4a2a' : id === 'giovana' ? '#3e2718' : H.eye || '#3a2417';
  eye(c, -29, ec, sk, o.blink, id === 'julia' || id === 'giovana'); eye(c, 29, ec, sk, o.blink, id === 'julia' || id === 'giovana');
  if (o.semSob) for (const x of [-29, 29]) { c.lineWidth = 1; c.strokeStyle = '#0008'; c.beginPath(); c.arc(x, 0, 6.800, 0, TAU); c.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.strokeStyle = i % 2 ? '#ffffff30' : '#00000030'; c.beginPath(); c.moveTo(x + Math.cos(a) * 3.800, Math.sin(a) * 3.800); c.lineTo(x + Math.cos(a) * 6.300, Math.sin(a) * 6.300); c.stroke(); } E(c, x - 2, 2.800, 1.100, 1.100, '#ffffffaa'); P(c, `M${x - 13},-1C${x - 7},-8 ${x + 7},-8 ${x + 13},-2C${x + 7},-5 ${x - 7},-5 ${x - 13},-1Z`, '#00000038'); }
  // nariz
  const ny = id === 'felipe' ? 39 : id === 'angelo' ? 36 : id === 'lelo' ? 38 : id === 'gustavo' ? 35 : id === 'giovana' ? 30 : 34, nw = id === 'angelo' || id === 'lelo' ? 15 : id === 'gustavo' ? 13 : id === 'felipe' ? 12 : 11;
  P(c, `M5,6C7,18 ${nw + 1},${ny - 12} ${nw},${ny - 5}C${nw - 2},${ny + 1} 4,${ny + 1} 0,${ny + 2}C-4,${ny + 1} ${-nw + 2},${ny + 1} ${-nw},${ny - 5}`, null, sk.s, 3.6);
  P(c, `M-3,8C-4,18 -4,${ny - 12} -3,${ny - 8}`, null, sk.l, 4);
  // boca, bigode e cavanhaque
  if (id === 'felipe') {
    P(c, 'M-28,76C-26,98 -14,107 0,107C14,107 26,98 28,76C22,84 12,82 0,82C-12,82 -22,84 -28,76Z', '#33241de8');
    P(c, 'M-26,72C-27,78 -26,82 -24,86M26,72C27,78 26,82 24,86', null, '#33241d99', 3);
    mouth(c, 59, 24, o.talk, sk, '#b25a51');
    P(c, 'M-31,59C-28,51 -17,45.5 -4,47L0,49L4,47C17,45.5 28,51 31,59C23,54.5 12,52.5 0,53.5C-12,52.5 -23,54.5 -31,59Z', '#2c1e19');
  } else if (id === 'gustavo') {
    mouth(c, 55, 31, o.talk, sk, '#b0584e');
    P(c, 'M-41,58C-37,46 -22,37 -5,40L0,43L5,40C22,37 37,46 41,58C32,55 14,50 0,51C-14,50 -32,55 -41,58Z', '#17120f', '#17120f', 1.5);
  } else if (id === 'julia') { mouth(c, 54, 28, o.talk, sk, '#cc6259'); }
  else if (id === 'giovana') { mouth(c, 50, 27, o.talk, sk, '#cf4f58'); }
  else if (id === 'angelo') {
    P(c, 'M-62,8C-66,52 -58,92 -34,112C-14,126 14,126 34,112C58,92 66,52 62,8C56,30 48,40 34,42C22,40 12,40 0,42C-12,40 -22,40 -34,42C-48,40 -56,30 -62,8Z', '#e9e6df', '#a8a297', 2.4);
    P(c, 'M-50,50C-48,74 -40,92 -30,102M-30,74C-26,92 -20,104 -12,112M50,50C48,74 40,92 30,102M30,74C26,92 20,104 12,112M0,80L0,114M-14,78L-10,104M14,78L10,104', null, '#c9c3b7', 3);
    if (o.talk) P(c, 'M-20,60C-8,56 8,56 20,60C14,76 -14,76 -20,60Z', '#6e2320', '#a85a50', 3); else P(c, 'M-22,63C-8,58 8,58 22,62', null, '#a34f46', 5);
    P(c, 'M-36,62C-36,46 -20,39 -5,42L0,45L5,42C20,39 36,46 36,62C26,56 14,53 0,55C-14,53 -26,56 -36,62Z', '#cfc9be', '#8f887b', 2);
  } else if (id === 'lelo') {
    P(c, 'M-34,58C-38,84 -26,120 0,124C26,120 38,84 34,58C24,50 -24,50 -34,58Z', '#ece9e2', '#a39d92', 2.2);
    P(c, 'M-22,86C-18,102 -12,112 -6,118M22,86C18,102 12,112 6,118M0,88L0,120M-11,88L-8,112M11,88L8,112', null, '#cbc5b9', 3);
    mouth(c, 60, 23, o.talk, sk, '#b8695c');
    P(c, 'M-37,74C-41,56 -26,40 -5,43L0,46L5,43C26,40 41,56 37,74C32,66 30,60 24,57C12,53 -12,53 -24,57C-30,60 -32,66 -37,74Z', '#5d544e', '#3a322d', 2);
    P(c, 'M-30,58C-24,50 -14,47 -6,48M30,58C24,50 14,47 6,48', null, '#8d857d', 2.6);
  }
  else {
    if (H.must) P(c, 'M-28,54C-22,40 -6,40 0,44C6,40 22,40 28,54C14,50 -14,50 -28,54Z', H.must);
    if (H.grin === 0) P(c, o.talk ? 'M-14,60C-6,54 6,54 14,60C8,74 -8,74 -14,60Z' : 'M-15,62C-5,56 5,56 15,62', o.talk ? '#6e2320' : null, sk.line, 4); else mouth(c, 56, 22, o.talk, sk, '#a8564b');
  }
  if (id === 'giovana') P(c, 'M-43,2L-51,-5M-40,-3L-46,-10M43,2L51,-5M40,-3L46,-10', null, NOLINE, 3);
}

// Cabeça: x centralizado, olhos em y=0, queixo perto de y=95
function drawHead(c, H, o = {}) {
  const id = H.id, sk = H.skin, hr = H.hair, view = o.view || 'front';
  const four = !!HAIR[id], hd = HAIR[id], F = FACES[id] || H.face || { hw: 57, jw: 46, jy: 58, cy: 92 };
  const cap = o.cap && o.cap !== 'nada' ? o.cap : null, lw = 3.4;
  const s34 = view === 'side', fx = s34 ? 17 : 0, bx = s34 ? -7 : 0;
  c.save(); c.lineJoin = c.lineCap = 'round';
  if (view === 'back') {
    for (const s of [-1, 1]) E(c, s * (F.hw + 3), 12, 10, 16, sk.b, sk.line, lw);
    if (four) {
      P(c, hd.back, hr.b, hr.d, lw);
      P(c, facePath(F.hw + 9, F.jw + 10, 26, id === 'julia' || id === 'giovana' ? 96 : 52), hr.b);
      if (id === 'lelo') P(c, facePath(F.hw + 3, F.jw + 6, 24, 56), sk.b, sk.line, lw);
      if (id === 'felipe' || id === 'gustavo') P(c, hd.front.split('Z')[0].replace(/^/, ''), hr.b, hr.d, lw);
      P(c, facePath(F.hw + 6, F.jw + 8, 22, id === 'julia' || id === 'giovana' ? 110 : id === 'gustavo' ? 60 : 50), hr.b);
      P(c, 'M-44,-70C-50,-40 -48,-6 -36,22M-22,-84C-26,-40 -22,0 -14,34M8,-86C6,-40 8,0 12,34M34,-78C38,-40 38,-6 32,24', null, hr.l, 4);
      if (id === 'julia' || id === 'giovana') P(c, 'M-60,60C-66,90 -70,110 -66,128M-30,60C-34,90 -36,110 -34,126M4,60C2,90 2,110 4,124M36,60C38,90 40,110 40,126M64,60C68,90 72,110 70,126', null, hr.l, 4);
    } else npcHair(c, H, 'back', cap);
    if (cap) drawCap(c, cap, 'back');
    c.restore(); return;
  }
  // cabelo de trás
  c.save(); c.translate(bx, 0);
  if (four) P(c, hd.back, id === 'julia' || id === 'giovana' ? hr.d : hr.b, hr.d, lw); else npcHair(c, H, 'behind', cap);
  c.restore();
  // orelhas
  for (const s of s34 ? [-1] : [-1, 1]) {
    E(c, s * (F.hw + 3) + (s34 ? 12 : 0), 12, 11, 18, sk.b, sk.line, lw); P(c, `M${s * (F.hw + 6) + (s34 ? 12 : 0)},4C${s * (F.hw - 1) + (s34 ? 12 : 0)},8 ${s * (F.hw + 6) + (s34 ? 12 : 0)},16 ${s * (F.hw + 1) + (s34 ? 12 : 0)},20`, null, sk.s, 3);
    if (o.acc === 'argola' || id === 'giovana') E(c, s * (F.hw + 3) + (s34 ? 12 : 0), 36, 6, 9, null, '#e3b23a', 3.5);
  }
  // rosto
  const fp = facePath(F.hw, F.jw, F.jy, F.cy);
  P(c, fp, sk.b, sk.line, lw);
  c.save(); c.clip(new Path2D(fp));
  P(c, `M${F.hw + 8},-60L${F.hw + 8},${F.cy + 8}L-6,${F.cy + 8}C30,${F.cy - 12} ${F.hw - 16},50 ${F.hw - 9},-60Z`, sk.s + '88');
  E(c, -22, -44, 34, 14, sk.l + 'aa'); E(c, -36 + fx, 26, 15, 9, sk.l + '88');
  if (cap) R(c, -90, -40, 180, 28, sk.s + 'aa');
  c.translate(fx, 0);
  const bl = id === 'julia' ? '#e2625fb0' : id === 'giovana' ? '#e0605c90' : id === 'angelo' || id === 'lelo' ? '#d8483a70' : '#d8604a40';
  for (const x of [-35, 35]) { const g = c.createRadialGradient(x, 28, 2, x, 28, 21); g.addColorStop(0, bl); g.addColorStop(1, bl.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(x - 22, 6, 44, 44); }
  if (id === 'gustavo') P(c, 'M-46,48C-40,84 -18,96 0,96C18,96 40,84 46,48C38,66 26,76 0,77C-26,76 -38,66 -46,48Z', '#3a2a2433');
  if (H.beard) P(c, 'M-62,10C-60,80 -30,110 0,110C30,110 60,80 62,10C50,34 40,38 24,38C10,32 -10,32 -24,38C-40,38 -50,34 -62,10Z', H.beard);
  c.restore();
  // feições (deslocam no 3/4)
  c.save(); c.translate(fx, 0); if (s34) c.scale(.94, 1);
  feicoes(c, H, o);
  if (o.gls && o.gls !== 'nada') drawGlasses(c, o.gls);
  c.restore();
  // cabelo da frente
  c.save(); c.translate(s34 ? 5 : 0, 0);
  if (four) {
    if (!cap) { if (hd.front) P(c, hd.front, hr.b, hr.d, lw); P(c, hd.hi, null, id === 'lelo' ? '#ffffff66' : hr.l, 4); }
    else if (hd.side) P(c, hd.side, hr.b, hr.d, 2.4);
    if (hd.locks) { P(c, hd.locks, hr.b, hr.d, 2.6); P(c, hd.lockhi, null, hr.l, 3.6); }
  } else npcHair(c, H, 'front', cap);
  if (cap) { c.translate(s34 ? 5 : 0, 0); drawCap(c, cap, view); }
  c.restore(); c.restore();
}

function npcHair(c, H, layer, cap) {
  const h = H.hair, st = H.hs;
  if (layer === 'behind') {
    if (st === 'longo') P(c, 'M-60,-40C-82,0 -76,60 -78,96L78,96C76,60 82,0 60,-40Z', h.b, h.d, 3);
    if (st === 'black') E(c, 0, -34, 88, 78, h.b, h.d, 3);
    if (st === 'coque') E(c, 0, -104, 26, 22, h.b, h.d, 3);
    return;
  }
  if (layer === 'back') {
    if (st === 'careca') { P(c, facePath(58, 46, 30, 60), H.skin.b, H.skin.line, 3); P(c, 'M-60,-6C-60,40 60,40 60,-6C40,6 -40,6 -60,-6Z', h.b); return; }
    P(c, facePath(63, 52, 28, st === 'longo' ? 98 : 54), h.b, h.d, 3);
    if (st === 'black') E(c, 0, -34, 88, 78, h.b, h.d, 3); if (st === 'coque') E(c, 0, -92, 26, 22, h.b, h.d, 3);
    P(c, 'M-30,-60C-34,-20 -30,10 -24,30M4,-64C2,-20 4,10 6,32M34,-58C36,-20 32,10 28,28', null, h.l, 4); return;
  }
  if (cap) { P(c, 'M-60,4C-66,-14 -64,-30 -60,-40L-50,-38C-54,-22 -55,-8 -55,2ZM60,4C66,-14 64,-30 60,-40L50,-38C54,-22 55,-8 55,2Z', h.b); return; }
  if (st === 'careca') { P(c, 'M-60,6C-68,-10 -66,-26 -60,-34L-53,-26ZM60,6C68,-10 66,-26 60,-34L53,-26Z', h.b); E(c, -18, -62, 14, 6, '#ffffff55'); return; }
  const f = {
    curto: 'M-62,-4C-72,-50 -52,-92 0,-94C52,-92 72,-50 62,-4C58,-22 54,-34 46,-42C16,-34 -20,-38 -44,-48C-54,-36 -58,-22 -62,-4Z',
    topete: 'M-62,-4C-72,-50 -56,-88 -20,-92C0,-116 56,-110 58,-76C70,-50 66,-24 62,-4C58,-22 56,-36 50,-46C20,-52 -20,-44 -46,-48C-56,-36 -58,-22 -62,-4Z',
    black: 'M-66,-6C-88,-60 -52,-112 0,-112C52,-112 88,-60 66,-6C58,-26 46,-46 0,-48C-46,-46 -58,-26 -66,-6Z',
    longo: 'M-64,40C-78,-40 -54,-94 0,-94C54,-94 78,-40 64,40C58,10 60,-30 30,-54C0,-40 -40,-40 -54,-10C-58,10 -60,26 -64,40Z',
    coque: 'M-62,-4C-70,-54 -48,-90 0,-90C48,-90 70,-54 62,-4C54,-36 36,-56 0,-58C-36,-56 -54,-36 -62,-4Z'
  }[st || 'curto'];
  P(c, f, h.b, h.d, 3); P(c, 'M-44,-60C-30,-76 -10,-82 8,-82M10,-70C26,-74 40,-66 48,-56', null, h.l, 4);
}

/* ---------- corpo ---------- */
function limb(c, pts, w, col, line) {
  c.lineCap = c.lineJoin = 'round';
  for (const [cw, cc] of [[w + 2.4, line], [w, col]]) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = cw; c.strokeStyle = cc; c.stroke(); }
}
const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function drawShoe(c, x, y, S, side, k, rot) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot);
  if (S.aberto) {
    if (side) { RR(c, -4, -2.6, 12, 4, 2, k.b, k.line, 1); R(c, -4, .2, 12, 1.8, S.a); P(c, 'M1,-2.4L4.5,-.4', null, S.b, 1.4); }
    else { RR(c, -4, -3, 8, 6.4, 3, k.b, k.line, 1); R(c, -4, 2, 8, 1.6, S.a); P(c, 'M-2.4,-1L0,1.4L2.4,-1', null, S.b, 1.3); }
  } else {
    if (S.alto) RR(c, side ? -4 : -3.8, -7, side ? 7 : 7.6, 7, 2, S.a, '#2a2a33', 1);
    if (side) { P(c, 'M-4.4,-4L1,-4.4C4,-2.6 9,-2.4 9,1L9,2.6L-4.6,2.6Z', S.a, '#2a2a33', 1); R(c, -4.4, 1, 13.2, 1.7, S.b); }
    else { RR(c, -4.4, -4, 8.8, 7, 3, S.a, '#2a2a33', 1); R(c, -4, 1.4, 8, 1.7, S.b); P(c, 'M-1.6,-2L1.6,-2M-1.6,-.2L1.6,-.2', null, S.b, .8); }
  }
  c.restore();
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

// pose: {v:'front|back|side', leg, arm, lift, kind, bob}
function drawBody(c, H, o, pose) {
  const T = CLOTHES.top[o.top] || o.topRaw, B = CLOTHES.bot[o.bot] || o.botRaw, S = CLOTHES.shoe[o.shoe] || o.shoeRaw;
  const sk = H.skin, k = { b: sk.b, line: sk.line }, v = pose.v, side = v === 'side', back = v === 'back';
  const sw = pose.sw || 0, kind = pose.kind || 'walk', oc = '#241d22', ln = sk.line;
  const HS = .172 * (H.big || 1);
  c.save(); c.scale(1, H.alt || 1); c.translate(0, -(pose.bob || 0));
  const shY = -45, hipY = -25;
  const legw = 7.6, armw = 5.6;
  const drawLeg = (hx, kx, ky, fx, fy, rot) => {
    const h = [hx, hipY + 1], kn = [kx, ky], f = [fx, fy - 3];
    limb(c, [h, kn, f], legw - 1.4, sk.b, ln);
    if (o.acc === 'tornozeleira' && hx <= 0) limb(c, [[fx - 2.6, fy - 6], [fx + 2.6, fy - 6]], 1, '#20222a', '#20222a');
    if (B.longa) limb(c, [h, kn, [fx, fy - 5]], legw, B.a, oc); else limb(c, [h, mid(h, kn, .98)], legw + 1.2, B.a, oc);
    if (!B.longa) { const e = mid(h, kn, 1.1), a = Math.atan2(kn[1] - h[1], kn[0] - h[0]); c.save(); c.translate(e[0], e[1]); c.rotate(a); R(c, .6, -3.9, 1.5, 7.8, B.b); c.restore(); }
    drawShoe(c, fx, fy - 1, S, side, k, rot);
  };
  const arm = (sx, ex, ey, hx, hy) => {
    const s = [sx, shY + 2.4], e = [ex, ey], h = [hx, hy];
    limb(c, [s, e, h], armw - .6, sk.b, ln); E(c, hx, hy, 3.1, 3.1, sk.b, ln, 1);
    if (T.sem) return; if (T.longa) limb(c, [s, e, mid(e, h, .8)], armw + .6, T.a, oc); else limb(c, [s, mid(s, e, .8)], armw + 1.4, T.pat === 'teia' ? T.a : T.a, oc);
  };
  const torso = () => {
    const d = H.fem && !side ? 'M-11,-46C-11,-41 -7.4,-36 -7.2,-32C-7.4,-28 -10.4,-26 -10.2,-23L10.2,-23C10.4,-26 7.4,-28 7.2,-32C7.4,-36 11,-41 11,-46C6,-49.6 -6,-49.6 -11,-46Z' : side ? 'M-7,-47C-9,-40 -8.6,-30 -8,-23L8,-23C9,-30 9,-40 7,-47C3,-49 -3,-49 -7,-47Z' : 'M-12.6,-46C-11,-38 -9.8,-30 -9.6,-23L9.6,-23C9.8,-30 11,-38 12.6,-46C7,-49.6 -7,-49.6 -12.6,-46Z';
    P(c, d, T.a, oc, 1.6);
    c.save(); c.clip(new Path2D(d)); if (side) c.translate(3, 0); topPattern(c, T, back); if (side) c.translate(-3, 0);
    R(c, side ? 3 : 6, -50, 12, 30, '#00000022'); c.restore();
    P(c, side ? 'M-8,-24L8,-24L8.2,-21L-8.2,-21Z' : 'M-9.7,-24L9.7,-24L10,-21L-10,-21Z', B.a, oc, 1.2);
    if (!side && !back && !B.longa) P(c, 'M-1,-23L-2,-19M1,-23L2.4,-19', null, B.b, .9);
    if (o.acc === 'corrente' && !back) { P(c, side ? 'M-1,-47C2,-42 5,-42 7,-46' : 'M-5,-48C-3,-41 3,-41 5,-48', null, '#eec24a', 1.3); E(c, side ? 4 : 0, -41.6, 1.4, 1.6, '#eec24a'); }
  };
  const packF = () => { if (o.acc === 'mochila') P(c, 'M-9,-47L-8.4,-29M9,-47L8.4,-29', null, '#f0b429', 2.6); };
  const packB = () => { if (o.acc === 'mochila') { RR(c, -9.5, -47, 19, 21, 6, '#f0b429', oc, 1.5); RR(c, -6.5, -36, 13, 8, 3, '#d8901a', oc, 1); } };
  const cape = () => { if (o.acc === 'capa') { const f = Math.abs(sw) * 5; if (side) P(c, `M-4,-47C-14,-38 ${-17 - f},-22 ${-21 - f},-9L-7,-9L0,-46Z`, '#c5322b', oc, 1.4); else P(c, `M-11,-47C-16,-34 -17,-20 ${-17 - f / 2},-7C-6,-4 6,-4 ${17 + f / 2},-7C17,-20 16,-34 11,-47Z`, '#c5322b', oc, 1.4); } };
  const boia = front => { if (o.acc !== 'boia') return; c.save(); c.beginPath(); c.rect(-40, front ? -25 : -60, 80, front ? 40 : 35); c.clip(); E(c, 0, -25, side ? 16 : 18, 7.4, null, oc, 9.4); E(c, 0, -25, side ? 16 : 18, 7.4, null, '#ff86ac', 7); if (front) { const x = side ? 15 : 13; P(c, `M${x},-24C${x + 9},-30 ${x + 1},-38 ${x + 6},-44`, null, oc, 7.4); P(c, `M${x},-24C${x + 9},-30 ${x + 1},-38 ${x + 6},-44`, null, '#ff86ac', 5); P(c, `M${x + 6},-46L${x + 13},-43L${x + 7},-41Z`, '#2a2a33'); } c.restore(); if (front) { const x = side ? 15 : 13; E(c, x + 6, -44, 3.6, 3.2, '#ff86ac', oc, 1); P(c, `M${x + 9},-45L${x + 13},-42L${x + 8},-42Z`, '#2a2a33'); } };
  const head = (dy = 0, rot = 0) => {
    // pescoço
    if (!back) limb(c, [[side ? 1 : 0, -51 + dy], [0, -46]], 7, sk.s, ln);
    else limb(c, [[0, -61], [0, -47]], 7.4, sk.b, ln);
    c.save(); c.translate(side ? 1.5 : 0, -50 + dy); if (rot) c.rotate(rot); c.scale(HS, HS); c.translate(0, -(H.face ? H.face.cy : (FACES[H.id] || { cy: 92 }).cy) + 4);
    drawHead(c, H, { view: v === 'front' ? 'front' : v, cap: o.cap, gls: o.gls, acc: o.acc, blink: pose.blink, talk: pose.talk }); c.restore();
  };
  if (kind === 'lotus') {
    cape(); if (back) packF(); else packB();
    limb(c, [[-6, -24], [-17, -17], [3, -13]], legw + .6, B.a, oc); limb(c, [[6, -24], [17, -17], [-3, -13]], legw + .6, B.a, oc);
    E(c, 5, -12.6, 4.6, 3, sk.b, ln, 1); E(c, -5, -12.6, 4.6, 3, sk.b, ln, 1);
    torso(); arm(-11, -17, -33, -16, -22); arm(11, 17, -33, 16, -22); head();
  } else if (kind === 'sit') {
    cape();
    if (side) { drawLeg(-1, 9, -21, 9, -6); torso(); packB(); arm(1, 6, -36, 14, -34); head(); }
    else { drawLeg(-4.6, -8, -15, -7, -3); drawLeg(4.6, 8, -15, 7, -3); if (back) { arm(-11, -15, -36, -13, -32); arm(11, 15, -36, 13, -32); } torso(); if (back) packB(); else { packF(); arm(-11, -15, -36, -12, -30); arm(11, 15, -36, 12, -30); } head(); }
  } else if (kind === 'swing') {
    if (side) { cape(); limb(c, [[0, hipY], [-9, -18], [-18, -20]], legw, B.a, oc); drawShoe(c, -20, -19, S, 1, k, 1.2); limb(c, [[1, hipY], [9, -20], [3, -11]], legw, B.a, oc); drawShoe(c, 4, -8, S, 1, k, .3); torso(); arm(0, -8, -42, -15, -36); head(); arm(3, 14, -56, 20, -74); }
    else { if (!back) cape(); drawLeg(-4.6, -9, -17, -5, -7); drawLeg(4.6, 9, -16, 8, -4); if (back) { arm(12, 18, -58, 13, -80); arm(-11, -17, -36, -20, -28); } torso(); if (back) cape(); head(); if (!back) { arm(12, 19, -58, 17, -80); arm(-11, -17, -36, -20, -28); } }
  } else if (kind === 'climb') {
    const a = sw > 0 ? 1 : -1; drawLeg(-4.6, -11, -19 - a * 3, -9, -8 - a * 4); drawLeg(4.6, 11, -19 + a * 3, 9, -8 + a * 4);
    arm(-11, -17, -52 - a * 4, -14, -64 - a * 6); arm(11, 17, -52 + a * 4, 14, -64 + a * 6); torso(); cape(); packB(); head();
  } else if (side) {
    const f = (s, lift) => { const a = s * .72; const kx = Math.sin(a) * 11 + 1.4 * lift, ky = hipY + Math.cos(a) * 11; const b = a - lift * .95; return [kx, ky, kx + Math.sin(b) * 13, ky + Math.cos(b) * 13]; };
    const run = pose.run ? 1.35 : 1, L = pose.jump ? [f(.9, .9), f(-.7, .8)] : [f(sw * run, Math.max(0, pose.l1 || 0) * run), f(-sw * run, Math.max(0, pose.l2 || 0) * run)];
    cape(); if (o.acc === 'mochila') { RR(c, -15, -46, 10, 20, 5, '#f0b429', oc, 1.5); }
    const aa = pose.jump ? .9 : -sw * .8 * run;
    const A = (a, e) => { const ex = Math.sin(a) * 9, ey = shY + 2.4 + Math.cos(a) * 9; return [ex, ey, ex + Math.sin(a + e) * 9, ey + Math.cos(a + e) * 9]; };
    const el = pose.run ? 1.5 : .35;
    const a2 = A(-aa, el); boia(0); arm(1, a2[0] + 1, a2[1], a2[2] + 1, a2[3]);
    drawLeg(.6, L[1][0], L[1][1], L[1][2], L[1][3], pose.l2 > .2 ? .4 : 0); drawLeg(-.6, L[0][0], L[0][1], L[0][2], L[0][3], pose.l1 > .2 ? .4 : 0);
    torso(); boia(1); head();
    if (kind === 'throw') arm(0, 9, -48, 19, -52); else { const a1 = A(aa, el); arm(-1, a1[0] - 1, a1[1], a1[2] - 1, a1[3]); }
  } else {
    const l1 = Math.max(0, sw), l2 = Math.max(0, -sw), g = pose.run ? 9 : 5.4;
    if (!back) { cape(); packB(); }
    boia(0);
    const J = pose.jump ? 1 : 0;
    drawLeg(-4.7, -5.2 - J * 3, -13 - l1 * 3 - J * 3, -5 - J * 2, -l1 * g - J * 6); drawLeg(4.7, 5.2 + J * 3, -13 - l2 * 3, 5 + J, -l2 * g - J * 2);
    const ar = back ? -1 : 1, AY = (s, q) => J ? [s * 19, -44, s * 21, -55] : [s * 15, -35 - q * 2, s * (14.5 - Math.abs(q) * 2), -26 - q * (pose.run ? 9 : 5)];
    const aL = AY(-1, -sw * ar * ar), aR = AY(1, sw);
    if (back) { arm(-11.6, ...aL); arm(11.6, ...aR); torso(); packB(); cape(); boia(1); head(); if (kind === 'throw') arm(11.6, 17, -50, 12, -62); }
    else { torso(); packF(); boia(1); arm(-11.6, ...aL); if (kind === 'throw') arm(11.6, 16, -40, 6, -30); else arm(11.6, ...aR); head(); }
  }
  c.restore();
}

// Folha de quadros do boneco
const FW = 72, FH = 112, FEET = 100;
const FRAMES = [
  { k: 'idle0' }, { k: 'idle1', bob: .9 }, { k: 'walk0', sw: 0 }, { k: 'walk1', sw: .85, l1: .1, bob: 1 }, { k: 'walk2', sw: .5, l2: .7, bob: 1.6 }, { k: 'walk3', sw: 0 }, { k: 'walk4', sw: -.85, l2: .1, bob: 1 }, { k: 'walk5', sw: -.5, l1: .7, bob: 1.6 },
  { k: 'run0', run: 1, sw: .9, l1: .2, bob: 2 }, { k: 'run1', run: 1, sw: .1, l2: 1, bob: 4 }, { k: 'run2', run: 1, sw: -.9, l2: .2, bob: 2 }, { k: 'run3', run: 1, sw: -.1, l1: 1, bob: 4 },
  { k: 'jump', jump: 1, sw: .3 }, { k: 'throw', kind: 'throw' }, { k: 'sit', kind: 'sit' }, { k: 'lotus', kind: 'lotus', blink: 1 }, { k: 'swing', kind: 'swing' }, { k: 'climb0', kind: 'climb', sw: 1 }, { k: 'climb1', kind: 'climb', sw: -1 }, { k: 'sleep', blink: 1 }
];
const NPCFR = ['idle0', 'idle1', 'walk1', 'walk2', 'walk4', 'walk5', 'jump', 'sleep'];
function makeSheet(H, outfit, sc, only) {
  const fr = only ? FRAMES.filter(f => only.includes(f.k)) : FRAMES, V = ['front', 'back', 'side'];
  const cv = mkCanvas(FW * sc * fr.length, FH * sc * 3), c = cv.getContext('2d'), idx = [];
  V.forEach((v, r) => fr.forEach((f, i) => {
    c.save(); c.beginPath(); c.rect(i * FW * sc, r * FH * sc, FW * sc, FH * sc); c.clip();
    c.translate((i + .5) * FW * sc, (r * FH + FEET) * sc); c.scale(sc, sc);
    drawBody(c, H, outfit, { ...f, v }); c.restore();
    idx.push([`${v}_${f.k}`, Math.round(i * FW * sc), Math.round(r * FH * sc), Math.round(FW * sc), Math.round(FH * sc)]);
  }));
  return { cv, idx };
}
function drawPortrait(cv, H, o, opt = {}) { // busto para seleção, HUD e diálogo
  const c = cv.getContext('2d'), w = cv.width, h = cv.height, F = H.face || FACES[H.id] || { cy: 92 };
  c.clearRect(0, 0, w, h);
  c.save(); const z = h / (opt.span || 290); c.translate(w / 2, h * (opt.cy || .5)); c.scale(z, z);
  if (!opt.noBody) { // ombros
    const T = CLOTHES.top[o.top] || o.topRaw; c.save(); c.translate(0, F.cy + 252); c.scale(5.4, 5.4);
    P(c, 'M-21,-30C-22,-42 -18,-46 -8,-48L8,-48C18,-46 22,-42 21,-30L21,0L-21,0Z', T.sem ? H.skin.b : T.a, '#241d22', .7);
    if (T.sem) P(c, 'M-10,-48L-12,0L12,0L10,-48L6,-48C5,-40 -5,-40 -6,-48Z', T.a);
    c.save(); c.clip(new Path2D('M-21,-30C-22,-42 -18,-46 -8,-48L8,-48C18,-46 22,-42 21,-30L21,0L-21,0Z')); if (!T.sem) topPattern(c, T); R(c, 9, -50, 14, 50, '#00000022'); c.restore();
    P(c, 'M-5,-56L-6,-48C-4,-41 4,-41 6,-48L5,-56Z', H.skin.b, H.skin.line, .6); P(c, 'M-5,-54C-2,-48 4,-49 5,-54L5.4,-50C3,-46 -3,-46 -5.4,-50Z', H.skin.s);
    if (o.acc === 'corrente') { P(c, 'M-6,-48C-4,-38 4,-38 6,-48', null, '#eec24a', .8); E(c, 0, -39.6, 1, 1.2, '#eec24a'); }
    c.restore();
  }
  drawHead(c, H, { cap: o.cap, gls: o.gls, acc: o.acc, talk: opt.talk, blink: opt.blink });
  c.restore();
}
for (const id of ORDER) CHARS[id].id = id;
