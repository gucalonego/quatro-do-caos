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
