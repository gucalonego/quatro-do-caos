// Som todo sintetizado na hora (WebAudio): nada para baixar, funciona offline.
const Snd = {
  ctx: null, on: true, music: true, eng: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.ctx = new A(); } catch (e) { return; }
    const x = this.ctx; this.out = x.createDynamicsCompressor(); this.out.connect(x.destination);
    this.sfx = x.createGain(); this.sfx.gain.value = .5; this.sfx.connect(this.out);
    this.mus = x.createGain(); this.mus.gain.value = this.music ? .2 : 0; this.mus.connect(this.out);
    const n = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    // mar
    const s = x.createBufferSource(); s.buffer = n; s.loop = true; const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; this.sea = x.createGain(); this.sea.gain.value = 0; s.connect(f); f.connect(this.sea); this.sea.connect(this.sfx); s.start();
    // motor
    this.eng = x.createOscillator(); this.eng.type = 'sawtooth'; this.eng.frequency.value = 50; const ef = x.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 420; this.engG = x.createGain(); this.engG.gain.value = 0; this.eng.connect(ef); ef.connect(this.engG); this.engG.connect(this.sfx); this.eng.start();
    this.next = x.currentTime + .1; this.step = 0; this.apply();
  },
  apply() { if (!this.ctx) return; this.sfx.gain.value = this.on ? .5 : 0; this.mus.gain.value = this.music ? .2 : 0; },
  tone(f0, f1, t, type = 'sine', v = .3, at = 0, dst) {
    if (!this.ctx) return; const x = this.ctx, o = x.createOscillator(), g = x.createGain(), s = x.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + Math.min(.02, t * .2)); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g); g.connect(dst || this.sfx); o.start(s); o.stop(s + t + .03);
  },
  hiss(t, f0, f1, v = .3, at = 0, q = 1, dst) {
    if (!this.ctx) return; const x = this.ctx, b = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), s = x.currentTime + at;
    b.buffer = this.noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(f1, s + t); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); b.connect(f); f.connect(g); g.connect(dst || this.sfx); b.start(s, Math.random()); b.stop(s + t + .03);
  },
  // moedas seguidas sobem de nota
  moeda() { if (!this.ctx || !this.on) return; const t = this.ctx.currentTime; this.mn = t - (this.mt || 0) < .7 ? Math.min(12, (this.mn || 0) + 1) : 0; this.mt = t; const f = 784 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][this.mn] / 12); this.tone(f, f, .06, 'square', .07); this.tone(f * 1.5, f * 1.5, .14, 'triangle', .13, .04); },
  play(k) {
    if (!this.ctx || !this.on) return; const T = this.tone.bind(this), H = this.hiss.bind(this);
    ({
      jump: () => T(260, 520, .16, 'triangle', .3), land: () => H(.1, 300, 120, .3), step: () => H(.04, 900, 500, .06), coin: () => { T(990, 990, .07, 'square', .12); T(1480, 1480, .16, 'square', .12, .07); },
      web: () => { H(.16, 5200, 900, .45, 0, 3); T(1400, 300, .14, 'triangle', .16); }, zoom: () => { H(.45, 400, 3200, .4); T(120, 700, .4, 'sawtooth', .1); }, zoomoff: () => H(.3, 2600, 300, .3),
      inv: () => [0, 1, 2, 3, 4].forEach(i => T(700 + i * 210, 760 + i * 210, .3, 'sine', .12, i * .05)), invoff: () => [4, 3, 2, 1, 0].forEach((i, j) => T(700 + i * 210, 660 + i * 210, .25, 'sine', .12, j * .05)),
      om: () => { for (const f of [110, 165, 220, 277]) T(f, f * .99, 2.2, 'sine', .2); T(1320, 1310, 2, 'sine', .07); }, slap: () => { H(.09, 1800, 600, .7); T(320, 120, .09, 'square', .12); }, throw: () => H(.12, 700, 1900, .25),
      crash: () => { H(.35, 900, 120, .8); T(140, 50, .25, 'square', .2); }, horn: () => { T(392, 392, .35, 'square', .12); T(494, 494, .35, 'square', .12); }, bell: () => { T(2100, 2100, .3, 'sine', .2); T(2100, 2100, .3, 'sine', .2, .16); },
      door: () => { T(200, 140, .12, 'triangle', .3); T(300, 210, .14, 'triangle', .2, .1); }, talk: () => T(rnd(240, 420), rnd(220, 460), .06, 'triangle', .13), ui: () => T(620, 760, .06, 'triangle', .16), bad: () => { T(300, 200, .2, 'square', .12); T(200, 110, .35, 'square', .12, .18); },
      troca: () => H(.09, 700, 2100, .16), agarrao: () => { H(.14, 500, 160, .7); T(210, 90, .22, 'square', .16); T(1900, 2300, .16, 'square', .1, .2); }, rola: () => H(.22, 500, 1400, .3), bloqueio: () => { T(1500, 900, .12, 'square', .14); T(2300, 1500, .1, 'triangle', .2); H(.08, 3000, 1500, .4); }, aviso: () => T(880, 1180, .1, 'square', .09), corrente: () => { for (let i = 0; i < 6; i++) T(1500 + rnd(-300, 500), 900, .05, 'square', .06, i * .028); H(.25, 700, 2600, .4); }, sirene: () => { T(700, 1150, .32, 'triangle', .16); T(1150, 700, .32, 'triangle', .16, .32); }, helice: () => { for (let i = 0; i < 4; i++) H(.05, 260, 200, .22, i * .07); }, lento: () => T(520, 90, .5, 'sine', .3),
      soco: () => { H(.08, 1300, 300, .7); T(170, 70, .11, 'sine', .5); }, socao: () => { H(.2, 900, 90, .9); T(130, 38, .3, 'sine', .7); }, estica: () => { T(180, 760, .16, 'sine', .3); T(760, 240, .16, 'sine', .2, .15); }, brabo: () => { T(70, 150, .6, 'sawtooth', .28); T(95, 60, .7, 'square', .12, .1); H(.6, 200, 900, .4); }, inferno: () => { H(.9, 300, 2600, .55); T(55, 110, .5, 'sawtooth', .28); T(60, 180, .7, 'sawtooth', .22, .35); },
      win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => T(f, f, .2, 'square', .13, i * .11)), step1: () => { T(660, 660, .1, 'square', .11); T(880, 880, .16, 'square', .11, .09); }, splash: () => H(.4, 1400, 300, .5), whistle: () => { T(1900, 2300, .16, 'square', .1); T(2300, 1900, .25, 'square', .1, .16); }, boom: () => { H(.7, 1200, 80, .7); T(90, 40, .5, 'sine', .4); }, gull: () => { T(1100, 700, .18, 'sawtooth', .06); T(1200, 720, .22, 'sawtooth', .06, .2); }, bark: () => { T(420, 240, .09, 'sawtooth', .16); T(430, 230, .1, 'sawtooth', .16, .16); }, swap: () => { H(.2, 500, 2500, .25); T(500, 900, .15, 'triangle', .2); }
    }[k] || (() => {}))();
  },
  /* ---------- trilha: quatro músicas que trocam conforme o jogo (rua, estrada, noite, briga) ---------- */
  mesa() { // ganho por música, eco e sala
    const x = this.ctx, g = v => { const n = x.createGain(); n.gain.value = v; return n; }; this.faixa = g(1); this.sala = g(.34); const n = x.sampleRate * 1.600 | 0, ir = x.createBuffer(2, n, x.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.200); } const cv = x.createConvolver(); cv.buffer = ir; const co = x.createBiquadFilter(); co.type = 'highpass'; co.frequency.value = 260; const eq = (tp, fr, db, q) => { const e = x.createBiquadFilter(); e.type = tp; e.frequency.value = fr; e.gain.value = db; e.Q.value = q || .7; return e; }, e1 = eq('lowshelf', 170, -8), e2 = eq('peaking', 900, 7), e3 = eq('highshelf', 3500, 8), e0 = x.createGain(); e0.gain.value = 1.5; this.faixa.connect(e1); e1.connect(e2); e2.connect(e3); e3.connect(e0); e0.connect(this.mus); this.sala.connect(co); co.connect(cv); cv.connect(this.mus);
    const ws = this.sujo = x.createWaveShaper(), k = new Float32Array(512); for (let i = 0; i < 512; i++) { const v = i / 256 - 1; k[i] = Math.tanh(v * 5) * .55; } ws.curve = k; const lp = x.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; ws.connect(lp); lp.connect(this.faixa);
  },
  // uma nota: ondas afinadas, filtro que fecha e volume que cai
  nota(fr, at, t, o = {}) {
    const x = this.ctx, s = x.currentTime + at, g = x.createGain(), f = x.createBiquadFilter(), v = o.v || .2, a = o.a || .006; f.type = o.ft || 'lowpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f0 || 1600, s); f.frequency.exponentialRampToValueAtTime(o.f1 || 500, s + t); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); if (o.seg) g.gain.setValueAtTime(v, s + t * o.seg); g.gain.exponentialRampToValueAtTime(.0001, s + t); f.connect(g); g.connect(o.dst || this.faixa); if (o.eco) { const e = x.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(this.sala); }
    for (const [tp, mult, vol, det] of o.w || [['sawtooth', 1, 1, 0]]) { const q = x.createOscillator(), h = x.createGain(); q.type = tp; q.frequency.setValueAtTime(fr * mult * (o.de || 1), s); if (o.de) q.frequency.exponentialRampToValueAtTime(fr * mult, s + (o.dt || .06)); q.detune.value = det || 0; h.gain.value = vol; q.connect(h); h.connect(f); q.start(s); q.stop(s + t + .02); }
  },
  bumbo(at, v = 1, fundo = 44) { const x = this.ctx, s = x.currentTime + at, o = x.createOscillator(), g = x.createGain(); o.frequency.setValueAtTime(155, s); o.frequency.exponentialRampToValueAtTime(fundo, s + .09); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + .34); o.connect(g); g.connect(this.faixa); o.start(s); o.stop(s + .36); this.ruido(at, .012, 3200, .25 * v, 'lowpass'); },
  ruido(at, t, fr, v, tp = 'highpass', eco = 0) { const x = this.ctx, s = x.currentTime + at, b = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); b.buffer = this.noise; f.type = tp; f.frequency.value = fr; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); b.connect(f); f.connect(g); g.connect(this.faixa); if (eco) { const e = x.createGain(); e.gain.value = eco; g.connect(e); e.connect(this.sala); } b.start(s, Math.random()); b.stop(s + t + .02); },
  caixa(at, v = 1, eco = .3) { this.ruido(at, .19, 1500, .5 * v, 'highpass', eco); this.nota(188, at, .13, { w: [['triangle', 1, 1]], v: .5 * v, f0: 2200, f1: 700, de: 1.300, dt: .03 }); },
  palma(at, v = 1) { for (const d of [0, .011, .024]) this.ruido(at + d, d ? .16 : .02, 1300, .3 * v, 'bandpass', .5); },
  teclas(l, at, t, v = .1) { v *= 1.7; for (const m of l) { const f = MI(m); this.nota(f, at + Math.random() * .012, t, { w: [['sine', 1, 1, -4], ['sine', 2, .22, 3], ['triangle', 1, .3, 5]], v, f0: 2600, f1: 700, eco: .5 }); } },
  almofada(l, at, t, v = .05) { for (const m of l) this.nota(MI(m), at, t, { w: [['sawtooth', 1, .5, -9], ['sawtooth', 1, .5, 9]], v: v * 1.7, a: .12, seg: .6, f0: 520, f1: 1150, eco: .5 }); },
  baixo(m, at, t, v = .5, sujo) { this.nota(MI(m), at, t, { w: sujo ? [['sawtooth', 1, .7], ['sine', .5, .8]] : [['triangle', 1, 1], ['sine', 1, .6], ['sawtooth', 1, .13]], v, f0: sujo ? 900 : 750, f1: sujo ? 260 : 220, seg: .55, dst: sujo ? this.sujo : this.faixa }); },
  guitarra(m, at, t, v = .12, de) { this.nota(MI(m), at, t, { w: [['sawtooth', 1, .6, -3], ['square', 1, .25, 4]], v: v * 2, f0: 2300, f1: 620, q: 1.600, eco: .7, de: de || 0, dt: .07 }); },
  // qual música cabe agora
  qual() { return Cor.est === 'corre' ? Cor.poder ? 'briga' : G.night > .55 ? 'noite' : 'estrada' : 'rua'; },
  tick(sea, eng) {
    if (!this.ctx || this.ctx.state !== 'running') return; const x = this.ctx, t = x.currentTime; if (!this.faixa) this.mesa();
    this.sea.gain.setTargetAtTime(sea * (.22 + .12 * Math.sin(t * .7)), t, .3);
    this.engG.gain.setTargetAtTime(eng > 0 ? .1 : 0, t, .08); this.eng.frequency.setTargetAtTime(42 + eng * 95, t, .08);
    if (!this.music || document.hidden) { this.next = t + .1; return; }
    if (!this.tema) { this.tema = this.qual(); this.step = 0; } const quer = this.qual(); if (quer !== this.tema && (quer === 'briga' ? (this.step & 3) === 0 : (this.step & 15) === 0)) { if (quer !== 'briga') this.troca = (this.troca || 0) + 1; if (quer === 'briga' || this.troca > 1) { this.tema = quer; this.step = 0; this.troca = 0; } }
    if (this.next < t) this.next = t + .05;
    while (this.next < t + .25) { const M = TEMAS[this.tema], S = 15 / M.bpm, s = this.step, at = Math.max(0, this.next - t + (s & 1 ? S * M.sw : 0)); M.f(this, s & 15, s >> 4, at, S); this.next += S; this.step++; if (this.step & 15) continue; if (this.qual() !== this.tema) break; }
  }
};
const MI = m => 440 * Math.pow(2, (m - 69) / 12);
const em = (t, i) => t[i] === 'x' ? 1 : t[i] === 'o' ? .5 : 0;
const TEMAS = {
  // hip hop de rua, balançado, com piano elétrico e guitarra seca
  rua: { bpm: 88, sw: .3, f(A, i, b, at, S) {
    const H = [[45, [60, 64, 67, 71]], [45, [60, 64, 67, 71]], [38, [60, 64, 65, 69]], [43, [59, 64, 65, 69]], [41, [57, 60, 64, 67]], [41, [57, 60, 64, 67]], [38, [57, 60, 65, 69]], [40, [56, 62, 67, 71]]][b % 8], v = b % 4 === 3, cheio = b % 16 > 1;
    if (cheio) { const k = em(v ? 'x.....x.x.x...o.' : 'x......x..x.....', i); if (k) A.bumbo(at, .85 * k); if (i === 4 || i === 12) A.caixa(at, .62); if (v && (i === 15 || i === 9)) A.caixa(at, .2, .1); if (i % 2 === 0) A.ruido(at, i % 4 === 2 ? .07 : .035, 7800, i % 4 === 2 ? .1 : .13); else if (Math.random() < .25) A.ruido(at, .025, 9000, .05); }
    if (i === 0) A.teclas(H[1], at, S * 7, .085); if (i === 10) A.teclas(H[1], at, S * 3, .055); const B = { 0: 0, 3: 0, 7: 12, 10: 7, 13: v ? 5 : 0 }; if (cheio && B[i] !== undefined) A.baixo(H[0] - 12 + B[i] + 12, at, S * (i === 0 ? 2.800 : 1.800), .42);
    const g = b % 16 >= 8 && { 8: { 2: 76, 4: 74, 6: 72, 8: 69 }, 9: { 6: 67, 8: 69 }, 10: { 2: 72, 4: 74, 7: 77, 10: 76 }, 11: { 0: 74, 3: 71 }, 12: { 2: 76, 4: 79, 6: 76, 8: 72 }, 13: { 6: 69, 8: 72 }, 14: { 0: 74, 4: 72, 8: 69 }, 15: { 0: 68, 4: 71, 8: 74 } }[b % 16]; if (g && g[i]) A.guitarra(g[i], at, S * 3, .075, i % 8 === 2 ? .943 : 0);
    if (i % 4 === 2 && b % 2) A.nota(MI(H[1][1]), at, .07, { w: [['sawtooth', 1, .6], ['sawtooth', 1.498, .4]], v: .035, f0: 3200, f1: 1400, ft: 'bandpass', q: 1.500, eco: .3 });
  } },
  // estrada: batida reta, baixo pulsando, arpejo
  estrada: { bpm: 112, sw: 0, f(A, i, b, at, S) {
    const H = [[45, [57, 60, 64, 71]], [45, [57, 60, 64, 69]], [41, [57, 60, 65, 72]], [41, [57, 60, 65, 69]], [48, [55, 60, 64, 71]], [48, [55, 60, 64, 67]], [43, [55, 59, 62, 69]], [40, [56, 59, 62, 68]]][b % 8];
    if (i % 4 === 0) A.bumbo(at, .85, 48); if (i === 4 || i === 12) { A.caixa(at, .5, .6); A.palma(at, .5); } if (i % 4 === 2) A.ruido(at, .09, 7000, .14); else A.ruido(at, .025, 9500, .06); if (b % 8 === 7 && i > 11) A.caixa(at, .25 + (i - 11) * .08, .3);
    if (i % 2 === 0 && i % 4 !== 0 || i % 4 === 3) A.baixo(H[0] + (i % 8 === 7 ? 12 : 0), at, S * 1.300, .4); if (i === 0) A.almofada(H[1], at, S * 16, .032);
    if (b % 16 >= 4) { const n = [0, 1, 2, 3, 2, 1, 3, 2][(i + (b & 1)) % 8]; A.nota(MI(H[1][n] + 12), at, S * 1.800, { w: [['square', 1, .5, -5], ['sawtooth', 1, .4, 5]], v: .034, f0: 900 + 1500 * Math.abs(Math.sin(b * .4 + i * .03)), f1: 500, q: 3, eco: .6 }); }
    const g = b % 16 >= 8 && { 8: { 0: 76, 6: 74, 12: 72 }, 9: { 0: 69 }, 10: { 0: 77, 6: 76, 12: 72 }, 11: { 0: 74 }, 12: { 0: 79, 6: 76, 12: 74 }, 13: { 0: 72, 8: 71 }, 14: { 0: 74, 8: 71 }, 15: { 0: 68, 8: 71 } }[b % 16]; if (g && g[i]) A.guitarra(g[i], at, S * 6, .07, .94);
  } },
  // noite: lenta, grave e espaçada
  noite: { bpm: 72, sw: .22, f(A, i, b, at, S) {
    const H = [[33, [57, 60, 64, 71]], [33, [57, 60, 64, 71]], [41, [57, 60, 64, 67]], [41, [55, 57, 60, 64]], [38, [57, 60, 64, 65]], [38, [57, 60, 62, 65]], [40, [56, 59, 62, 65]], [40, [56, 59, 62, 67]]][b % 8];
    if (b % 16 > 1) { if (em(b % 2 ? 'x.........x.....' : 'x.......o..x....', i)) A.bumbo(at, .75, 40); if (i === 8) A.caixa(at, .5, 1); if (i % 4 === 2) A.ruido(at, .05, 8200, .07); if (i === 14 && b % 4 === 3) A.ruido(at, .3, 6000, .06, 'highpass', .8); }
    if (i === 0) { A.almofada(H[1], at, S * 16, .036); A.baixo(H[0], at, S * 9, .5); } if (i === 11) A.baixo(H[0] + 12, at, S * 2, .3); if (i === 4 && b % 2 === 0) A.teclas(H[1].slice(1), at, S * 8, .06);
    const g = { 2: { 6: 76, 8: 74, 11: 72 }, 3: { 0: 69 }, 6: { 4: 74, 8: 71 }, 7: { 0: 68, 8: 76 }, 11: { 6: 72, 10: 69 }, 14: { 6: 77, 8: 76, 12: 74 }, 15: { 4: 71 } }[b % 16]; if (g && g[i]) A.nota(MI(g[i]), at, S * 7, { w: [['sine', 1, 1], ['sine', 3, .12]], v: .07, f0: 3000, f1: 900, eco: 1.200 });
  } },
  // briga e perseguição: tambores de baile e baixo rasgado
  briga: { bpm: 132, sw: 0, f(A, i, b, at, S) {
    const alto = typeof G === 'object' && (G.stars > 2 || typeof Luta === 'object' && Luta.chefe), R0 = [33, 33, 36, 33, 33, 33, 39, 38][b % 8];
    const k = em(b % 4 === 3 ? 'x..x..x...x.x...' : 'x..x....x..x....', i); if (k) A.bumbo(at, 1, 46); if (em('....x..o....x.o.', i)) A.caixa(at, em('....x..o....x.o.', i) * .8, .25); if (em('...x..x....x..x.', i)) A.nota(i % 8 === 3 ? 128 : 98, at, .16, { w: [['sine', 1, 1], ['triangle', 1, .4]], v: .4, f0: 1400, f1: 300, de: 1.500, dt: .05 });
    A.ruido(at, i % 4 === 2 ? .06 : .022, 8800, i % 4 === 2 ? .12 : .065); const riff = { 0: 0, 3: 0, 6: 3, 8: 0, 11: 0, 13: b % 2 ? 6 : -2, 14: b % 2 ? 5 : 0 }; if (riff[i] !== undefined) A.baixo(R0 + riff[i], at, S * 1.700, .5, 1);
    if (b % 4 === 0 && i === 0) A.ruido(at, .9, 5200, .16, 'highpass', .5); if (i === 0 && b % 2 === 0) A.almofada([R0 + 24, R0 + 27, R0 + 31], at, S * 28, .03);
    if (alto && b % 2) { if (i === 0 || i === 3 || i === 6) for (const q of [36, 39, 43]) A.nota(MI(R0 + q), at, S * 1.600, { w: [['sawtooth', 1, .5, -8], ['sawtooth', 1, .5, 8]], v: .05, f0: 3400, f1: 900, eco: .5 }); } if (b % 8 >= 4 && i % 2 === 0) A.nota(MI(R0 + 36 + [0, 3, 7, 10, 7, 3, 6, 5][i / 2]), at, S * 1.300, { w: [['square', 1, .6]], v: .03, f0: 1800, f1: 700, q: 4, eco: .4 });
  } }
};
