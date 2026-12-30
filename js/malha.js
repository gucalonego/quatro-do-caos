// Construtor de malhas 3D e texturas. Toda peça do jogo nasce aqui, por código.
// Eixos: x = leste, y = altura, z = sul (o "y" do mapa).
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color();
const corCache = new Map();
const lin = h => { let c = corCache.get(h); if (!c) { c = new THREE.Color(h); corCache.set(h, c); } return c; };
const mat4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
const _prim = {};
const PRIM = {
  box: () => new THREE.BoxGeometry(1, 1, 1), cil: () => new THREE.CylinderGeometry(1, 1, 1, 14), cil6: () => new THREE.CylinderGeometry(1, 1, 1, 7), cone: () => new THREE.ConeGeometry(1, 1, 14), esf: () => new THREE.SphereGeometry(1, 14, 10), esf6: () => new THREE.SphereGeometry(1, 8, 6), ico: () => new THREE.IcosahedronGeometry(1, 1), esfb: () => new THREE.SphereGeometry(1, 6, 4), plano: () => new THREE.PlaneGeometry(1, 1), disco: () => new THREE.CircleGeometry(1, 20), toro: () => new THREE.TorusGeometry(1, .16, 8, 18)
};
const prim = k => _prim[k] || (_prim[k] = PRIM[k]());

class Malha {
  constructor(pele) { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.pele = pele; this.si = []; this.sw = []; this.M = null; this.osso = 0; }
  get k() { return this.p.length / 3; }
  vert(x, y, z, nx, ny, nz, u, v, c, b) {
    if (this.M) { _v.set(x, y, z).applyMatrix4(this.M); x = _v.x; y = _v.y; z = _v.z; _n.set(nx, ny, nz).transformDirection(this.M); nx = _n.x; ny = _n.y; nz = _n.z; }
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(c.r, c.g, c.b);
    if (this.pele) { const q = b === undefined ? this.osso : b; if (typeof q === 'number') { this.si.push(q, 0, 0, 0); this.sw.push(1, 0, 0, 0); } else { this.si.push(q[0], q[1], 0, 0); this.sw.push(1 - q[2], q[2], 0, 0); } }
  }
  // junta uma geometria pronta; uv = [u0, v0, u1, v1] recorta uma parte da textura
  geo(g, m, cor = '#fff', uv) {
    if (this.det && g === _prim.esf) g = prim('esf6'); if (this.det && g === _prim.cil) g = prim('cil6');
    const P_ = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, o = this.k, c = typeof cor === 'string' ? lin(cor) : cor, W = this.M; this.M = W ? W.clone().multiply(m) : m; const inv = m.determinant() < 0;
    for (let i = 0; i < P_.count; i++) { let u = U ? U.getX(i) : 0, v = U ? U.getY(i) : 0; if (this.uvF && !uv) { u = this.uvF[0]; v = this.uvF[1]; } else if (uv) { u = lerp(uv[0], uv[2], u); v = lerp(uv[1], uv[3], v); } this.vert(P_.getX(i), P_.getY(i), P_.getZ(i), N.getX(i), N.getY(i), N.getZ(i), u, v, c); }
    const I = g.index; if (I) for (let i = 0; i < I.count; i += 3) { const a = I.getX(i) + o, b = I.getX(i + 1) + o, d = I.getX(i + 2) + o; inv ? this.i.push(a, d, b) : this.i.push(a, b, d); } else for (let i = 0; i < P_.count; i += 3) this.i.push(o + i, o + i + 1, o + i + 2);
    this.M = W; return this;
  }
  box(x, y, z, w, h, d, cor, uv) { return this.geo(prim('box'), mat4(x, y + h / 2, z, 0, 0, 0, w, h, d), cor, uv); }
  boxr(x, y, z, w, h, d, ry, cor, rx = 0, rz = 0) { return this.geo(prim('box'), mat4(x, y, z, rx, ry, rz, w, h, d), cor); }
  esf(x, y, z, rx, ry, rz, cor, k = 'esf') { return this.geo(prim(k), mat4(x, y, z, 0, 0, 0, rx, ry, rz), cor); }
  cil(x, y, z, r, h, cor, k = 'cil') { return this.geo(prim(k), mat4(x, y + h / 2, z, 0, 0, 0, r, h, r), cor); }
  vara(a, b, r, cor, k = 'cil6') { // cilindro entre dois pontos
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.geo(prim(k), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(r, L, r)), cor);
  }
  quad(a, b, c, d, cor, uv = [0, 0, 1, 1]) { // a b embaixo, c d em cima (sentido anti-horário visto de fora)
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0]; const l = Math.hypot(nx, ny, nz) || 1, o = this.k, C = lin(cor); nx /= l; ny /= l; nz /= l;
    this.vert(...a, nx, ny, nz, uv[0], uv[1], C); this.vert(...b, nx, ny, nz, uv[2], uv[1], C); this.vert(...c, nx, ny, nz, uv[2], uv[3], C); this.vert(...d, nx, ny, nz, uv[0], uv[3], C); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); return this;
  }
  // caixa com textura em escala de mundo (t = unidades por repetição); faces: conjunto opcional 'nslotb'
  bloco(x0, y0, z0, w, h, d, cor, t = 64, f = 'nslot') {
    const x1 = x0 + w, y1 = y0 + h, z1 = z0 + d, q = 1 / t;
    if (f.includes('s')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cor, [x0 * q, y0 * q, x1 * q, y1 * q]);
    if (f.includes('n')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cor, [-x1 * q, y0 * q, -x0 * q, y1 * q]);
    if (f.includes('l')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cor, [-z1 * q, y0 * q, -z0 * q, y1 * q]);
    if (f.includes('o')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cor, [z0 * q, y0 * q, z1 * q, y1 * q]);
    if (f.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], cor, [x0 * q, -z1 * q, x1 * q, -z0 * q]);
    if (f.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], cor, [x0 * q, z0 * q, x1 * q, z1 * q]);
    return this;
  }
  // anéis empilhados: cada um { y, x, z, rx, rz, e (quadratura), cor, b (osso) }. Faz corpo, pernas, cabeça e carroceria.
  aneis(R_, seg = 14, uvf, tampa = 3, a0 = 0) {
    if (this.det) seg = Math.max(6, Math.round(seg * this.det)); const o = this.k, n = R_.length, pos = [];
    for (const r of R_) { const row = []; for (let j = 0; j <= seg; j++) { const a = a0 + j / seg * TAU, s = Math.sin(a), c = Math.cos(a), e = r.e || 1, X = Math.sign(s) * Math.pow(Math.abs(s), e), Z = Math.sign(c) * Math.pow(Math.abs(c), e); row.push([(r.x || 0) + X * r.rx, r.y, (r.z || 0) + Z * r.rz]); } pos.push(row); }
    for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) {
      const p = pos[i][j], a = pos[i][(j + 1) % seg], b = pos[i][(j + seg - 1) % seg]; let i0 = i, i1 = i; if (i > 0 && Math.hypot(pos[i - 1][j][0] - p[0], pos[i - 1][j][1] - p[1], pos[i - 1][j][2] - p[2]) > .001) i0 = i - 1; if (i < n - 1 && Math.hypot(pos[i + 1][j][0] - p[0], pos[i + 1][j][1] - p[1], pos[i + 1][j][2] - p[2]) > .001) i1 = i + 1;
      const A = pos[i1][j], B = pos[i0][j], ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = A[0] - B[0], vy = A[1] - B[1], vz = A[2] - B[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const s = R_[n - 1].y > R_[0].y ? -1 : 1; let l = Math.hypot(nx, ny, nz); if (l < 1e-6) { nx = 0; ny = i > n / 2 ? -s : s; nz = 0; l = 1; } nx *= s / l; ny *= s / l; nz *= s / l;
      // garante normal para fora
      const ox = p[0] - (R_[i].x || 0), oz = p[2] - (R_[i].z || 0); if (nx * ox + nz * oz < -1e-4) { nx = -nx; ny = -ny; nz = -nz; }
      const uv = uvf ? uvf(p, j / seg, i, nz) : [0, 0]; this.vert(p[0], p[1], p[2], nx, ny, nz, uv[0], uv[1], lin(R_[i].cor || '#fff'), R_[i].b);
    }
    const up = R_[n - 1].y >= R_[0].y; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = o + i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; up ? this.i.push(a, b, d, a, d, c) : this.i.push(a, d, b, a, c, d); }
    const cap = (i, ny) => { const r = R_[i], k = this.k, uv = uvf ? uvf([r.x || 0, r.y, r.z || 0], 0, i, -1) : [0, 0]; this.vert(r.x || 0, r.y, r.z || 0, 0, ny, 0, uv[0], uv[1], lin(r.cor || '#fff'), r.b); for (let j = 0; j <= seg; j++) { const p = pos[i][j]; this.vert(p[0], p[1], p[2], 0, ny, 0, uv[0], uv[1], lin(r.cor || '#fff'), r.b); } for (let j = 0; j < seg; j++) ny > 0 ? this.i.push(k, k + 1 + j, k + 2 + j) : this.i.push(k, k + 2 + j, k + 1 + j); };
    if (tampa & 1) cap(0, up ? -1 : 1); if (tampa & 2) cap(n - 1, up ? 1 : -1); return this;
  }
  // mecha/tubo afinando ao longo de pontos
  mecha(pts, r0, r1, cor, ach = 1, seg = 6, uv = [0, 0], oss) {
    if (this.det) seg = Math.max(3, Math.round(seg * this.det)); const n = pts.length, o = this.k, C = lin(cor), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let ref = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < n; i++) { const p = pts[i], q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(n - 1, i + 1)]; t.set(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]).normalize(); if (Math.abs(t.dot(ref)) > .95) ref = new THREE.Vector3(1, 0, 0); a.crossVectors(ref, t).normalize(); b.crossVectors(t, a); const k = i / (n - 1), r = lerp(r0, r1, k * k) * (i === 0 ? .7 : 1);
      for (let j = 0; j <= seg; j++) { const g = j / seg * TAU, s = Math.sin(g), c = Math.cos(g), nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s; this.vert(p[0] + a.x * c * r + b.x * s * r * ach, p[1] + a.y * c * r + b.y * s * r * ach, p[2] + a.z * c * r + b.z * s * r * ach, nx, ny, nz, uv[0] + (uv[2] || 0) * j / seg, uv[1] + (uv[3] || 0) * k, C, oss ? oss(p) : undefined); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const q = o + i * (seg + 1) + j; this.i.push(q, q + 1, q + seg + 2, q, q + seg + 2, q + seg + 1); } return this;
  }
  fim() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.pele) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); }
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}

/* ---------- texturas ---------- */
const TX = {};
function tela(w, h, f) { const c = mkCanvas(w, h); f(c.getContext('2d'), w, h); return c; }
function textura(cv, rep = 1, srgb = 1) { const t = new THREE.CanvasTexture(cv); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = G.aniso || 4; return t; }
// ruído suave que emenda nas bordas
function ruido(s, cel, sem) { const r = seeded(sem), g = new Float32Array(cel * cel).map(() => r()), o = new Float32Array(s * s), q = t => t * t * (3 - 2 * t); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const fx = x / s * cel, fy = y / s * cel, i = fx | 0, j = fy | 0, u = q(fx - i), v = q(fy - j), a = g[j * cel + i], b = g[j * cel + (i + 1) % cel], c = g[(j + 1) % cel * cel + i], d = g[(j + 1) % cel * cel + (i + 1) % cel]; o[y * s + x] = lerp(lerp(a, b, u), lerp(c, d, u), v); } return o; }
function fbm(s, cel, sem, oit = 4) { const o = new Float32Array(s * s); let a = .5, t = 0; for (let k = 0; k < oit; k++) { const n = ruido(s, cel << k, sem + k * 7); for (let i = 0; i < o.length; i++) o[i] += n[i] * a; t += a; a *= .5; } for (let i = 0; i < o.length; i++) o[i] /= t; return o; }
// aplica ruído multiplicando a pintura que já está na tela
function granula(c, w, h, forca, cel = 8, sem = 3, fino = .06) { const d = c.getImageData(0, 0, w, h), n = fbm(w, cel, sem, 4), r = seeded(sem + 90); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = 1 + (n[(y % w) * w + x] - .5) * 2 * forca + (r() - .5) * 2 * fino, i = (y * w + x) * 4; d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; } c.putImageData(d, 0, 0); }
function criaTexturas() {
  const S = 256, T = (k, f, forca = .12, cel = 8, fino = .05) => TX[k] = textura(tela(S, S, (c, w, h) => { f(c, w, h); if (forca) granula(c, w, h, forca, cel, k.length * 5 + k.charCodeAt(0), fino); }));
  T('reboco', c => R(c, 0, 0, S, S, '#eeeeee'), .1, 4, .05);
  T('concreto', c => { R(c, 0, 0, S, S, '#d8d8d6'); c.strokeStyle = '#b8b8b4'; c.lineWidth = 2; c.strokeRect(0, 0, 128, 128); c.strokeRect(128, 128, 128, 128); }, .16, 8, .08);
  T('tijolo', c => { R(c, 0, 0, S, S, '#cfc4b4'); const r = seeded(4); for (let y = 0; y < 16; y++) for (let x = -1; x < 6; x++) R(c, x * 51.2 + (y & 1) * 25 + 2, y * 16 + 2, 47, 12, shade('#c2754c', (r() - .5) * .3)); }, .12);
  T('telha', c => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const g = c.createLinearGradient(x * 32, 0, x * 32 + 32, 0); g.addColorStop(0, '#9a9a9a'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, '#8a8a8a'); c.fillStyle = g; c.fillRect(x * 32, y * 32, 32, 32); const s = c.createLinearGradient(0, y * 32, 0, y * 32 + 32); s.addColorStop(0, 'rgba(40,10,10,.55)'); s.addColorStop(.25, 'rgba(40,10,10,0)'); c.fillStyle = s; c.fillRect(x * 32, y * 32, 32, 32); } }, .2, 8, .07);
  T('madeira', c => { for (let i = 0; i < 4; i++) { R(c, 0, i * 64, S, 64, ['#e8e0d4', '#d9cfc0', '#efe8dc', '#dcd2c2'][i]); c.strokeStyle = 'rgba(90,60,30,.28)'; c.lineWidth = 1.4; for (let k = 0; k < 7; k++) { c.beginPath(); for (let x = 0; x <= S; x += 8) c.lineTo(x, i * 64 + 6 + k * 8 + Math.sin(x / S * TAU + k + i) * 3); c.stroke(); } R(c, 0, i * 64, S, 3, '#8a7a66'); R(c, i * 70 + 20, i * 64, 3, 64, '#8a7a66'); } }, .1);
  T('metal', c => { for (let x = 0; x < 16; x++) { const g = c.createLinearGradient(x * 16, 0, x * 16 + 16, 0); g.addColorStop(0, '#a8a8a8'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#a0a0a0'); c.fillStyle = g; c.fillRect(x * 16, 0, 16, S); } }, .14, 4, .04);
  T('palha', c => { R(c, 0, 0, S, S, '#c9b080'); const r = seeded(6); for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S; c.strokeStyle = shade('#d8bf8a', (r() - .5) * .7); c.lineWidth = 1.5; for (const dy of [0, -S]) { c.beginPath(); c.moveTo(x, y + dy); c.lineTo(x + (r() - .5) * 8, y + dy + 34); c.stroke(); } } for (let i = 0; i < 4; i++) { const g = c.createLinearGradient(0, i * 64, 0, i * 64 + 20); g.addColorStop(0, 'rgba(60,35,5,.5)'); g.addColorStop(1, 'rgba(60,35,5,0)'); c.fillStyle = g; c.fillRect(0, i * 64, S, 20); } }, .08);
  T('pedra', c => R(c, 0, 0, S, S, '#dddddd'), .5, 6, .1);
  T('tronco', c => { R(c, 0, 0, S, S, '#cdbba6'); const r = seeded(8); for (let y = 0; y < S; y += 22) { const g = c.createLinearGradient(0, y, 0, y + 22); g.addColorStop(0, 'rgba(50,25,5,.6)'); g.addColorStop(.4, 'rgba(50,25,5,0)'); c.fillStyle = g; c.fillRect(0, y, S, 22); } for (let i = 0; i < 90; i++) R(c, r() * S, r() * S, 2, 26, 'rgba(60,35,15,.35)'); }, .2);
  T('folhas', c => { R(c, 0, 0, S, S, '#7d7d7d'); const r = seeded(12); for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, a = r() * TAU, l = i / 900; for (const dx of [0, -S, S]) for (const dy of [0, -S, S]) if (x + dx > -20 && x + dx < S + 20 && y + dy > -20 && y + dy < S + 20) E(c, x + dx, y + dy, 10, 5, shade('#d8d8d8', -.62 + l * .75 + (r() - .5) * .2), null, 0, a); } }, .1);
  T('toldo', c => { for (let i = 0; i < 8; i++) R(c, i * 32, 0, 32, S, i % 2 ? '#ffffff' : '#ff5a4a'); }, .06);
  T('liso', c => R(c, 0, 0, S, S, '#ffffff'), 0);
  // folhas recortadas: cartão de copa, folha de palmeira, capim
  const cut = (k, w, h, f) => { TX[k] = textura(tela(w, h, f), 0); };
  cut('copa', 256, 256, c => { const r = seeded(33); for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 100, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; c.save(); c.translate(x, y); c.rotate(a + (r() - .5) * 2); const k = shade('#e6e6e6', -.5 + i / 260 * .55 - (y / 256) * .2); P(c, 'M0,0C8,-9 20,-8 26,0C20,8 8,9 0,0Z', k); P(c, 'M2,0L22,0', null, shade(k, -.2), 1); c.restore(); } });
  cut('palma', 256, 128, c => { P(c, 'M0,64C90,50 180,54 254,74', null, '#c9c07a', 6); for (let i = 0; i < 42; i++) { const t = i / 42, x = 6 + t * 240, y = 64 - Math.sin(t * 2.6) * 9 + t * 8, L = 58 * Math.sin(.35 + t * 2.5); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x + 16, y + s * L * .6, x + 30, y + s * L); c.quadraticCurveTo(x + 4, y + s * L * .5, x - 4, y + 2); c.fillStyle = shade('#e2e2e2', -(i % 3) * .14 - (s < 0 ? .12 : 0)); c.fill(); } } });
  cut('capim', 128, 128, c => { const r = seeded(5); for (let i = 0; i < 46; i++) { const x = 14 + r() * 100, h = 50 + r() * 70, l = (r() - .5) * 44; c.beginPath(); c.moveTo(x - 4, 128); c.quadraticCurveTo(x + l * .3, 128 - h * .6, x + l, 128 - h); c.quadraticCurveTo(x + l * .3 + 4, 128 - h * .5, x + 4, 128); c.fillStyle = shade('#e0e0e0', -.45 + r() * .5); c.fill(); } });
  // janelas: 4 vãos x 4 andares; a segunda tela guarda as luzes acesas
  const jan = (k, f) => { const a = mkCanvas(512, 512), b = mkCanvas(256, 256), c = a.getContext('2d'), e = b.getContext('2d'), r = seeded(k.charCodeAt(1) * 9 + 1); R(c, 0, 0, 512, 512, '#ffffff'); R(e, 0, 0, 256, 256, '#000'); e.scale(.5, .5); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.save(); e.save(); c.translate(x * 128, y * 128); e.translate(x * 128, y * 128); f(c, e, r() < .5, r); c.restore(); e.restore(); } granula(c, 512, 512, .07, 6, 9, .035); TX[k] = textura(a); TX[k + 'L'] = textura(b); };
  const vid = (c, e, x, y, w, h, lit, r) => { R(c, x - 5, y - 5, w + 10, h + 10, '#f7f7f4'); const g = c.createLinearGradient(x, y, x + w * .4, y + h); g.addColorStop(0, '#9fd4ea'); g.addColorStop(.45, '#4d8bab'); g.addColorStop(1, '#23465c'); c.fillStyle = g; c.fillRect(x, y, w, h); P(c, `M${x + 4},${y + h}L${x + w * .5},${y}L${x + w * .72},${y}L${x + w * .22},${y + h}Z`, 'rgba(255,255,255,.28)'); if (r() < .4) R(c, x, y, w * .3, h, ['#f4e7cc', '#e8c9b8', '#d3e0e8'][r() * 3 | 0]); R(c, x + w / 2 - 2, y, 4, h, '#f2f2ee'); R(c, x - 5, y - 9, w + 10, 5, 'rgba(0,0,0,.18)'); R(c, x - 8, y + h + 5, w + 16, 7, '#d6d6d0'); R(c, x - 8, y + h + 12, w + 16, 5, 'rgba(0,0,0,.2)'); if (lit) R(e, x, y, w, h, ['#ffcf7a', '#ffe0a8', '#ffb95e', '#bfe0ff'][r() * 4 | 0]); };
  jan('j0', (c, e, l, r) => { vid(c, e, 22, 14, 84, 92, l, r); });
  jan('j1', (c, e, l, r) => { R(c, 0, 0, 10, 128, '#dcdcd8'); R(c, 118, 0, 10, 128, '#cfcfca'); vid(c, e, 30, 24, 68, 62, l, r); R(c, 30, 96, 68, 14, '#d9d9d4'); });
  jan('j2', (c, e, l, r) => { R(c, 0, 106, 128, 22, '#c8c8c4'); R(c, 0, 104, 128, 3, 'rgba(0,0,0,.25)'); vid(c, e, 8, 28, 112, 58, l, r); });
  jan('j3', (c, e, l, r) => { const g = c.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#b8e2f0'); g.addColorStop(1, '#3d7592'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); R(c, 0, 0, 128, 5, '#e8eef0'); R(c, 0, 0, 5, 128, '#e8eef0'); P(c, 'M10,120L70,8L96,8L36,120Z', 'rgba(255,255,255,.25)'); if (l || r() < .6) R(e, 6, 6, 116, 116, '#ffdca0'); });
  // vitrine: 2 repetições
  { const a = mkCanvas(1024, 512), b = mkCanvas(512, 256), c = a.getContext('2d'), e = b.getContext('2d'), r = seeded(41), K = ['#e5533d', '#f7cf2d', '#4fb3a5', '#e5638a', '#f3efe6', '#5a8fd0', '#8cc063']; const pinta = c => { for (let i = 0; i < 2; i++) { const X = i * 512, k = () => K[r() * 7 | 0]; let g = c.createLinearGradient(X, 0, X, 512); g.addColorStop(0, '#6b5a4a'); g.addColorStop(.6, '#a8896a'); g.addColorStop(1, '#5d4836'); c.fillStyle = g; c.fillRect(X, 0, 512, 512); for (const x of [90, 256, 420]) { g = c.createRadialGradient(X + x, 24, 4, X + x, 90, 170); g.addColorStop(0, 'rgba(255,236,190,.95)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(X, 0, 512, 300); }
      if (i === 0) { for (const x of [100, 256, 412]) { const t = k(), b_ = k(); c.save(); c.translate(X + x, 440); E(c, 0, -300, 21, 27, '#e8d8c4'); R(c, -7, -280, 14, 26, '#d9c6ae'); P(c, 'M-40,-256C-20,-268 20,-268 40,-256L58,-170L36,-160L34,-130L-34,-130L-36,-160L-58,-170Z', t, shade(t, -.3), 3); P(c, 'M-34,-130L34,-130L38,-40L6,-40L0,-96L-6,-40L-38,-40Z', b_, shade(b_, -.3), 3); R(c, -28, -40, 10, 40, '#d9c6ae'); R(c, 18, -40, 10, 40, '#d9c6ae'); R(c, -34, 0, 68, 8, '#3a332e'); c.restore(); } }
      else { for (let p = 0; p < 3; p++) { const y = 190 + p * 104; R(c, X + 30, y, 452, 10, '#e8d2ae'); R(c, X + 30, y + 10, 452, 6, '#00000044'); let x = X + 42; while (x < X + 460) { const w = 24 + r() * 30, h = 38 + r() * 42, q = k(); if (r() < .5) RR(c, x, y - h, w, h, 5, q, shade(q, -.3), 2); else { E(c, x + w / 2, y - h * .42, w / 2, h * .42, q, shade(q, -.3), 2); } R(c, x + 3, y - h * .5, w - 6, 5, '#ffffff66'); x += w + 9; } } }
      R(c, X, 446, 512, 66, '#4a3b30'); R(c, X, 446, 512, 5, '#8a6f56'); for (let q = 0; q < 4; q++) RR(c, X + 60 + q * 110, 420, 42, 24, 4, '#fff8e6', '#5d4836', 2); } }; pinta(c); e.scale(.5, .5); e.drawImage(a, 0, 0);
    for (let i = 0; i < 2; i++) { const X = i * 512; c.fillStyle = 'rgba(70,130,160,.34)'; c.fillRect(X, 0, 512, 512); P(c, `M${X + 60},420L${X + 240},28L${X + 320},28L${X + 140},420Z`, 'rgba(200,235,255,.2)'); for (const q of [c, e]) { q.lineWidth = 22; q.strokeStyle = q === c ? '#f4f2ec' : '#000'; q.strokeRect(X + 8, 8, 496, 496); } } TX.vitrine = textura(a); TX.vitrineL = textura(b); }
  // mapa de brilho das ondas
  TX.onda = textura(tela(256, 256, c => { const n = fbm(256, 6, 71, 4), d = c.createImageData(256, 256), H = (x, y) => n[(y & 255) * 256 + (x & 255)]; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4; d.data[i] = 128 + (H(x + 1, y) - H(x - 1, y)) * 1400; d.data[i + 1] = 128 + (H(x, y + 1) - H(x, y - 1)) * 1400; d.data[i + 2] = H(x, y) * 255; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }), 1, 0);
}
