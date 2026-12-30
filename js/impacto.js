// Impacto: a câmera leva o tranco, faíscas e pedrinhas caem, e o último golpe vira cena.
const Impacto = {
  kx: 0, kz: 0, q: 0, w: 0, tw: 0, alvo: null, l: [], calmo: window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches ? .25 : 1,
  tranco(a, f) { const k = f * this.calmo; this.kx = clamp(this.kx + Math.cos(a) * k, -26, 26); this.kz = clamp(this.kz + Math.sin(a) * k, -26, 26); this.q = Math.min(1, this.q + f / 22); },
  solta(k, x, y, z, vx, vy, vz, s, col, vida, add) { if (G.semTela || this.l.length > 90) return; this.l.push({ f: fig(k, x, y, z, s, { col, add, w: add ? .2 : .8, rot: Math.random() * 6 }), vx, vy, vz, t: vida, v0: vida, g: add ? 340 : 640, s, ch: pisoVis(x, y, z) }); },
  golpe(x, y, z, a, f) {
    const m = [1, .6, .3][G.lowRes], n = Math.round((f ? 13 : 5) * m); for (let i = 0; i < n; i++) { const b = a + rnd(-1, 1) * (f ? 1.100 : .7), v = rnd(70, f ? 290 : 180); this.solta('dot', x, y, z, Math.cos(b) * v, Math.sin(b) * v, rnd(10, f ? 190 : 110), rnd(9, f ? 21 : 14), i % 3 ? 0xffc24a : 0xfff3c4, rnd(.16, .42), 1); }
    if (f) { poeira(x, y, pisoVis(x, y, z) + 4, 5); this.pedras(x, y, 5 * m); } this.tranco(a, f ? 11 : 4.500);
  },
  pedras(x, y, n) { const z = pisoVis(x, y), c = { sand: 0xd8bf86, grass: 0x6d7f3c }[terrain(x, y)] || 0x8d8a86; for (let i = 0; i < n; i++) { const b = Math.random() * TAU, v = rnd(30, 130); this.solta('dot', x + Math.cos(b) * 6, y + Math.sin(b) * 6, z + 2, Math.cos(b) * v, Math.sin(b) * v, rnd(90, 260), rnd(3, 6.500), c, rnd(.5, .95), 0); } },
  // queda de corpo no chão
  queda(x, y, big) { const z = pisoVis(x, y); poeira(x, y, z + 4, big ? 18 : 8); this.pedras(x, y, big ? 12 : 4); if (big) { ringFx(x, y, 3, '#fff2c2', 120, 520); Snd.play('boom'); } if (dist(x, y, G.p.x, G.p.y) < 400) tremer(big ? 320 : 110, (big ? .011 : .004) * this.calmo); },
  // último de pé: chega perto e desacelera
  final(o, ch) { G.lento = ch ? 1.700 : .85; G.lentoK = ch ? .2 : .3; this.alvo = o; this.tw = ch ? 1.900 : 1; Snd.play('lento'); },
  upd(dr) {
    const e = Math.exp(-dr * 9); this.kx *= e; this.kz *= e; this.q *= Math.exp(-dr * 7); this.tw -= dr; const o = this.alvo, vai = this.tw > 0 && o && !o.dead && !G.busy && !G.p.veh && dist(o.x, o.y, G.p.x, G.p.y) < 420; this.w += ((vai ? 1 : 0) - this.w) * Math.min(1, dr * (vai ? 7 : 3)); if (this.w < .003) { this.w = 0; if (!vai) this.alvo = null; }
  },
  partes(dt) {
    let j = 0; for (const p of this.l) { p.t -= dt; const f = p.f; if (p.t <= 0) { f.destroy(); continue; } p.vz -= p.g * dt; f.x += p.vx * dt; f.y += p.vy * dt; f.z += p.vz * dt; if (f.z < p.ch + 1.500) { f.z = p.ch + 1.500; p.vz *= -.4; p.vx *= .5; p.vy *= .5; } const k = p.t / p.v0; f.a = Math.min(1, k * 2); if (f.add) { const st = Math.sin(Motor.yaw), ct = Math.cos(Motor.yaw); f.rot = Math.atan2(p.vx * ct + p.vy * st, p.vz); f.s = p.s * (.4 + k * .6); } this.l[j++] = p; } this.l.length = j;
  }
};
