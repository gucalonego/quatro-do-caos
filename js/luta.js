// Briga: golpes do jogador, inimigos que lutam de volta, chefões e nível de procurado.
const TIPOS = { // vida, dano, velocidade, intervalo entre ataques, alcance
  civil: { hp: 30, dano: 4, vel: 165, ritmo: 1.700, alc: 30 }, guarda: { hp: 58, dano: 6, vel: 205, ritmo: 1.250, alc: 36, arma: 'vara' }, choque: { hp: 95, dano: 9, vel: 160, ritmo: 1.600, alc: 34, escudo: 1, arma: 'forte' },
  fiscal: { hp: 44, dano: 5, vel: 190, ritmo: 1.300, alc: 31 }, capanga: { hp: 52, dano: 6, vel: 185, ritmo: 1.300, alc: 31 },
  pamonha: { hp: 240, dano: 10, vel: 175, ritmo: 1.150, alc: 40, arma: 'vara', chefe: 1 }, catraca: { hp: 400, dano: 13, vel: 130, ritmo: 1.500, alc: 46, chefe: 1, arma: 'forte' },
  pix: { hp: 190, dano: 6, vel: 260, ritmo: .950, alc: 32, chefe: 1 }, boleto: { hp: 210, dano: 9, vel: 150, ritmo: 1.500, alc: 38, chefe: 1, arma: 'forte' }, barao: { hp: 680, dano: 12, vel: 175, ritmo: 1.200, alc: 52, chefe: 1, arma: 'vara' }
};
const GOLPES = { // duração, instante do acerto, dano, alcance, empurrão, subida
  jab: { d: .24, h: .09, dano: 8, r: 36, kb: 90 }, cruz: { d: .27, h: .1, dano: 9, r: 37, kb: 110 }, chute: { d: .4, h: .14, dano: 13, r: 44, kb: 190, area: 1 }, gancho: { d: .46, h: .15, dano: 17, r: 40, kb: 130, vz: 330, area: 1 },
  forte: { d: .5, h: .17, dano: 27, r: 52, kb: 380, vz: 240, area: 1, quebra: 1 }, voa: { d: .5, h: .06, dano: 16, r: 42, kb: 300, vz: 190, area: 1, contato: 1 }, ombro: { d: .4, h: .04, dano: 15, r: 38, kb: 330, vz: 210, area: 1, contato: 1, quebra: 1 }, corr: { d: .46, h: .15, dano: 14, r: 132, kb: 240, vz: 160, area: 1, giro: 1, quebra: 1 }
};
const GRITO = { guarda: ['Mão na cabeça!', 'Desacato!', 'Isso vai pro relatório!', 'Parado aí, cidadão!'], choque: ['Formação!', 'Daqui não passa!', 'O escudo é novo!'], fiscal: ['Cadê o carnê da areia?', 'Areia premium é paga!', 'Guarda-sol sem alvará!'], capanga: ['Gelado o soco, né?', 'O Doutor não paga hora extra!'], civil: ['Vem pra cima!', 'Você mexeu com o cara errado!', 'Eu faço muay thai no YouTube!'], pamonha: ['Eu larguei a minha pamonha por isso!', 'Agora é pessoal!'], catraca: ['GIRA!', 'Uma pessoa por vez!'], pix: ['Caiu na hora!', 'Chave aleatória!'], boleto: ['Venceu ontem!', 'Tem juros!'], barao: ['Tudo tem preço!', 'A brisa também é minha!'] };
const Luta = {
  quente: 0, combo: 0, comboT: 0, chefe: null, ondas: [], tiros: [], vez: 0,
  // quem está no meio de um ataque
  atacando() { let n = 0; for (const o of G.npcs) if (o.hostil && o.st === 'luta' && (o.fa === 'prep' || o.fa === 'bate' || o.fa === 'agarra')) n++; return n; },
  zera() { this.quente = 0; this.combo = 0; this.chefe = null; for (const f of [...this.ondas, ...this.tiros]) f.im && f.im.destroy(); this.ondas = []; this.tiros = []; },
  upd(dt) {
    const P = G.p; this.quente = Math.max(0, this.quente - dt); this.vez -= dt; if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    for (let i = this.ondas.length - 1; i >= 0; i--) { const w = this.ondas[i], r0 = w.r; w.r += w.v * dt; w.im.s = w.r * 2.200; w.im.a = clamp(1.400 - w.r / w.max, 0, 1); const d = dist(P.x, P.y, w.x, w.y); if (!w.ok && d > r0 - 8 && d < w.r + 8 && P.z < 16 && !P.veh) { w.ok = 1; fereP(w.dano, Math.atan2(P.y - w.y, P.x - w.x), w.o, 1); } if (w.r > w.max) { w.im.destroy(); this.ondas.splice(i, 1); } }
    for (let i = this.tiros.length - 1; i >= 0; i--) { const s = this.tiros[i]; s.t += dt; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; s.im.x = s.x; s.im.y = s.y; s.im.z = s.z; s.im.rot = s.t * 9; let fim = s.t > 1.700 || blocked(s.x, s.y, 3); if (!fim && dist(s.x, s.y, P.x, P.y) < 17 && Math.abs(P.z + 16 - s.z) < 26 && !P.veh) { fim = 1; fereP(s.dano, s.a, s.o); } if (fim) { s.im.destroy(); this.tiros.splice(i, 1); } }
    const c = this.chefe; if (c && c.dead) this.chefe = null;
  },
  onda(o, dano, max = 210) { ringFx(o.x, o.y, 3, '#ff7a2a', 60, 300); poeira(o.x, o.y, 4, 12); tremer(300, .010); Snd.play('boom'); this.ondas.push({ x: o.x, y: o.y, r: 10, v: 250, max, dano, o, im: fig('ring', o.x, o.y, pisoVis(o.x, o.y) + 3, 20, { chao: 1, add: 1, col: 0xff7a2a }) }); }
};
// transforma alguém em lutador
function vestePara(o, t) { o.tipo = t; o.T = TIPOS[t]; o.mhp = o.hp = o.T.hp; o.hostil = 1; o.cd = rnd(.3, 1); o.lado = Math.random() < .5 ? 1 : -1; o.esc = o.T.escudo ? 1 : 0; return o; }
function encara(o, t) { if (!o.hostil) vestePara(o, t || (o.guard ? 'guarda' : 'civil')); if (o.st !== 'tumble' && o.st !== 'ko') { o.st = 'luta'; o.fa = null; } o.zzz && o.zzz(0); if (Math.random() < .7) say(o, pick(GRITO[o.tipo])); return o; }
function novoInimigo(t, x, y, ex = {}) { const H = CAST[{ guarda: 'guarda', choque: 'choque', fiscal: 'fiscal', capanga: 'capanga' }[t] || t]; const o = new Npc(G.sc, H, x, y, { st: 'luta', ...ex }); vestePara(o, t); if (H.big) o.big = H.big; if (o.T.chefe) { Luta.chefe = o; o.alt *= H.big || 1; } return o; }

/* ---------- quando alguém apanha ---------- */
function fere(o, dano, a, g = {}) {
  const P = G.p; if (o.dead || o.st === 'ko' || o.st === 'fly') return 0; const cx = Math.cos(a), cy = Math.sin(a), z = o.z + 24 * (o.big || 1); if (P.contra > 0 && !g.outro) { dano *= 1.800; }
  if (o.onHit && o.alvo) { o.onHit(o); return 1; }
  if (o.H.bicho === 'drone') { o.hp -= dano; efeitoGolpe(o, a, z, g.forte); if (o.hp <= 0) derrubaDrone(o); return 1; }
  if (o.H.bicho) { o.st = 'flee'; o.t = 3; say(o, 'Au?!'); return 1; }
  if (o.fixo) { efeitoGolpe(o, a, z); if (o.agit) o.tomba(cx, cy); else say(o, pick(['Ei! Eu dou missão!', 'Isso doeu na alma.', 'Bate no boleto, não em mim!'])); o.treme = .5; return 1; }
  if (o.patrol) { efeitoGolpe(o, a, z, 1); o.dorme(P.char === 'giovana' ? 9 : 7); return 1; }
  if (!o.hostil) { const br = o.bravo === undefined ? o.bravo = Math.random() < .34 : o.bravo; if (o.guard || br) encara(o); else { o.hp = o.hp === undefined ? 24 : o.hp; o.mhp = 24; o.T = TIPOS.civil; o.tipo = 'civil'; } if (!o.keep) addChaos(o.guard ? 2.100 : .8); if (o.st === 'sleep') { o.zzz(0); o.st = 'flee'; } }
  Luta.quente = 5; const frente = o.esc && o.st === 'luta' && Math.abs(angDiff(o.yaw, Math.atan2(-cx, -cy))) < 1.200;
  if (frente && !g.quebra) { Snd.play('bloqueio'); fig2('soco', o.x - cx * 12, o.y - cy * 12, z, 12, { s: 26, a: 0 }, 160, { col: 0xbfe0ff }); o.vx = cx * 60; o.vy = cy * 60; o.cd = Math.min(o.cd, .3); if (!G.dcEsc) { G.dcEsc = 1; toast('Escudo! Segure Soco para um golpe forte ou ataque pelas costas.', 4200); } return 0; }
  if (frente) { o.esc = 0; Snd.play('bloqueio'); Snd.play('crash'); o.hpEsc = 1; tonteia(o, 2.200); if (o.at && o.H.id === 'choque') o.at.veste({ ...o.H.outfit, escudo: 0 }); dano *= .5; }
  const ch = o.T.chefe; if (ch && o.st === 'tonto') dano *= 1.500; o.hp -= dano; o.hpT = 4; Snd.play(g.forte || dano > 14 ? 'socao' : 'soco'); efeitoGolpe(o, a, z, g.forte || dano > 14);
  if (!g.outro) { Luta.combo++; Luta.comboT = 2.200; G.trava = Math.max(G.trava || 0, g.forte ? .09 : .045); if (Luta.combo > 0 && Luta.combo % 10 === 0) { P.en = Math.min(100, P.en + 15); P.hp = Math.min(100, P.hp + 6); toast(`Combo de ${Luta.combo}! Fôlego de volta.`, 1500); } }
  if (o.hp <= 0) return nocaute(o, cx, cy, g), 1;
  if (ch) { o.dano = (o.dano || 0) + dano; if (o.st !== 'tonto' && o.fa !== 'carga' && !(o.imune > G.t) && (g.quebra || o.dano > 40)) { o.dano = 0; o.imune = G.t + 3.500; o.cd = Math.min(o.cd, .25); o.st = 'dor'; o.t = .3; o.dT = .3; o.vx = cx * 80; o.vy = cy * 80; o.fa = null; } }
  else if (g.vz) { o.fa = null; o.st = 'tumble'; o.vz = g.vz; o.dx = cx * g.kb; o.dy = cy * g.kb; o.gir = 0; o.t = 1 + g.vz / 700; }
  else { o.fa = null; o.st = 'dor'; o.dT = o.t = .34; o.vx = cx * (g.kb || 80); o.vy = cy * (g.kb || 80); }
  if (Math.random() < .22) say(o, pick(o.tipo === 'civil' ? ['Ai, minha maquiagem!', 'Golpe baixo!', 'Eu só vim comprar pão!', 'Isso vai pro grupo da família!', 'Meu dente de leite!'] : ['Ai!', 'Essa doeu!', 'Meu plano não cobre isso!', 'Sorte sua que eu tô de folga!'])); return 1;
}
function efeitoGolpe(o, a, z, f) { const x = o.x - Math.cos(a) * 6, y = o.y - Math.sin(a) * 6; fig2('soco', x, y, z, f ? 22 : 13, { s: f ? 58 : 32, a: 0 }, f ? 260 : 180, { rot: rnd(-1, 1) }); puff(x, y, z, '#fff6d8', f ? 9 : 4); tremer(f ? 130 : 60, f ? .005 : .002); if (o.at) o.brilho = .09; }
function tonteia(o, t) { o.fa = null; o.st = 'tonto'; o.t = t; Snd.play('land'); }
function nocaute(o, cx, cy, g) {
  const P = G.p, ch = o.T.chefe; o.hp = 0; o.fa = null; o.st = 'ko'; o.t = o.mis || ch ? 3.200 : 11; o.vz = ch ? 170 : Math.max(210, g.vz || 0); o.dx = cx * Math.max(150, g.kb || 0); o.dy = cy * Math.max(150, g.kb || 0); if (P.preso && P.preso.o === o) solta(); if (o.im1) { o.im1.destroy(); o.im1 = null; }
  Snd.play('socao'); G.trava = .1; if (o.hostil && !Luta.atacandoOutro(o)) G.lento = Math.max(G.lento || 0, .35); say(o, pick(['Vou deitar um pouquinho.', 'Avisa que eu lutei bem.', 'Tô vendo capivaras...', 'Chama a minha mãe.'])); if (o.guard && !ch) addChaos(1); G.nocs = (G.nocs || 0) + 1; if (Math.random() < .5 && !o.mis) { G.coins += 3; toast('Caíram 3 moedas do bolso dele.', 1400); } if (ch) { if (Luta.chefe === o) Luta.chefe = null; G.lento = .9; tremer(400, .012); if (o.tipo === 'pamonha') { G.chaos = Math.min(G.chaos, 7); G.stars = 3; G.dpT = G.t + 90; toast('O Delegado Pamonha pediu um intervalo.', 3500); G.coins += 40; } } if (o.onKO) o.onKO(o);
}
Luta.atacandoOutro = q => G.npcs.some(o => o !== q && o.hostil && o.st !== 'ko' && dist(o.x, o.y, G.p.x, G.p.y) < 260);

/* ---------- quando o jogador apanha ---------- */
function fereP(n, a, o, forte) {
  const P = G.p; if (P.hp <= 0 || G.busy || P.mode === 'tumble' || P.mode === 'lotus') return 0;
  if (P.mode === 'rola') { if (!(P.contra > 0) && P.roT > .18) { P.contra = 1.600; G.lento = .55; Snd.play('lento'); toast('Esquiva perfeita! Contra-ataque mais forte.', 1500); P.en = Math.min(100, P.en + 8); } return 0; } if (P.inv > 0) return 0;
  if (P.brabo) { n *= .35; forte = 0; } if (P.fogo) n *= .6; Luta.quente = 6; Luta.combo = 0; Snd.play(forte ? 'socao' : 'soco'); fig2('soco', P.x, P.y, P.z + 24, 12, { s: 34, a: 0 }, 200); G.trava = .05; hurt(n); if (P.hp <= 0) return 1; P.gp = null; P.carga = 0;
  if (forte && !P.preso) { P.mode = 'tumble'; P.tT = .62; P.vz = 200; P.vx = Math.cos(a) * 230; P.vy = Math.sin(a) * 230; P.inv = 1.250; P.lev = 1; } else { P.dor = .26; P.vx = Math.cos(a) * 130; P.vy = Math.sin(a) * 130; P.inv = .28; } if (P.fast || P.fogo && !P.veh) P.en = Math.max(0, P.en - 4); return 1;
}
function solta(emp) { const P = G.p, q = P.preso; if (!q) return; P.preso = null; UI.pulsaSoco(0); if (q.o && !q.o.dead) { q.o.fa = null; q.o.cd = 1.600; if (emp) { const a = Math.atan2(q.o.y - P.y, q.o.x - P.x); fere(q.o, 12, a, { kb: 220, vz: 230, quebra: 1, forte: 1 }); } } P.inv = .5; }

/* ---------- golpes do jogador ---------- */
function alvoPerto(r, a, ang = 1.250) { const P = G.p; let b = null, bs = 1e9; for (const o of G.npcs) { if (o.dead || o.st === 'ko' || o.st === 'fly' && !(o.alvo || o.H.bicho === 'drone') || o.st === 'sleep' && !o.onHit && !o.patrol || o.st === 'follow') continue; if (o.z > P.z + 70) continue; const d = dist(o.x, o.y, P.x, P.y) - 8 * ((o.big || 1) - 1); if (d > r) continue; const e = Math.abs(angDiff(a, Math.atan2(o.y - P.y, o.x - P.x))); if (e > ang && d > 24) continue; const s = d + e * 34 - (o.hostil ? 50 : 0) + (o.fixo ? 60 : 0) + (o.H.bicho && !o.hostil ? 60 : 0); if (s < bs) { bs = s; b = o; } } return b; }
function soco() { // toque no botão de soco: escolhe o golpe pela situação
  const P = G.p; G.I.socT = G.t; if (P.preso) { P.preso.n++; Snd.play('throw'); tremer(40, .002); if (P.preso.n >= 5) { say(P, pick(['Larga!', 'Sai, carrapato!'])); solta(1); } return; }
  if (P.veh || P.mode !== 'foot' && P.mode !== 'estica' && P.mode !== 'rola') return; if (P.mode === 'rola') { P.buf = .35; return; } if (P.gp && P.gp.t < P.gp.g.d * .72) { P.buf = .3; return; } iniciaGolpe();
}
function iniciaGolpe(nome) {
  const P = G.p, gi = P.char === 'giovana', I = G.I, ar = P.z > floorAt(P.x, P.y, P.z) + 6 && P.mode === 'foot', v = Math.hypot(P.vx, P.vy); P.buf = 0; P.carga = 0; if (I.m > .3 && !nome) { const l = Math.hypot(I.x, I.y) || 1; P.fx = I.x / l; P.fy = I.y / l; }
  let a = Math.atan2(P.fy, P.fx); if (!nome) { if (ar) nome = 'voa'; else if (I.run && v > 215 && !P.fast) nome = 'ombro'; else { P.cb = G.t - (P.cbT || -9) < .9 ? (P.cb || 0) + 1 : 1; nome = ['gancho', 'jab', 'cruz', 'chute'][P.cb % 4]; } } P.cbT = G.t;
  const g = GOLPES[nome], longo = gi && (nome === 'jab' || nome === 'cruz' || nome === 'forte'), k = P.brabo ? 1.450 : 1, r = longo ? 205 : g.r * k; let tg = alvoPerto(longo ? r + 10 : nome === 'corr' ? r : 100 * k, a, longo ? 1 : 1.300), tv = null;
  if (longo && tg && nome !== 'forte' && dist(tg.x, tg.y, P.x, P.y) < 40) { /* de perto o braço não precisa esticar */ } if (!tg || !tg.hostil) { let bd = tg ? Math.min(78 * k, dist(tg.x, tg.y, P.x, P.y)) : 78 * k; for (const v of G.vehs) { const d = dist(v.x, v.y, P.x, P.y) - v.V.W * .5; if (d < bd && Math.abs(angDiff(a, Math.atan2(v.y - P.y, v.x - P.x))) < 1.100) { bd = d; tv = v; } } if (tv) tg = null; }
  const q = tg || tv; if (q) { a = Math.atan2(q.y - P.y, q.x - P.x); P.fx = Math.cos(a); P.fy = Math.sin(a); } P.lado = nome === 'cruz' ? -1 : 1; P.gp = { n: nome, g, t: 0, a, tg, tv, r, longo, feito: 0, ja: new Set() }; const dq = q ? dist(q.x, q.y, P.x, P.y) : 0; P.scT = P.scD = g.d; P.scL = longo ? (tg ? Math.max(26, dq) : 180) : 0; P.thT = 0;
  // avança até encostar no alvo
  const imp = nome === 'ombro' ? 430 : nome === 'voa' ? Math.max(v, 230) : longo ? 0 : q ? clamp((dq - 25) * 7.500, 0, 430) : P.z < 1 ? 95 : 0; P.gp.imp = imp; if (nome === 'voa' && P.vz < 60) P.vz = 60; Snd.play(longo ? 'estica' : nome === 'corr' ? 'corrente' : 'throw'); if (nome === 'corr') P.elo = { t: 0, a }; if (nome === 'forte' && !longo) ringFx(P.x, P.y, P.z + 4, CHARS[P.char].cor, 46, 260);
}
function golpeUpd(dt) { // chamado a cada quadro com o jogador a pé
  const P = G.p, I = G.I; P.inv = Math.max(0, (P.inv || 0) - dt); P.contra = Math.max(0, (P.contra || 0) - dt); P.dor = Math.max(0, (P.dor || 0) - dt); if (P.buf > 0) P.buf -= dt; const gp = P.gp;
  if (P.preso) { const o = P.preso.o; P.preso.t += dt; P.vx = P.vy = 0; if (o.dead || o.st !== 'luta' || o.fa !== 'agarra') solta(); else { o.x = P.x - P.fx * 11; o.y = P.y - P.fy * 11; o.dx = P.fx; o.dy = P.fy; if (P.preso.t > 3.200) { hurt(7); solta(); } } return; }
  if (gp) { gp.t += dt; const g = gp.g; if (gp.t >= g.h && (!gp.feito || g.contato && gp.t < g.d * .85)) { gp.feito = 1; acerta(gp); } if (gp.t >= g.d) { P.gp = null; if (P.buf > 0) iniciaGolpe(); } }
  else if (P.buf > 0 && P.mode === 'foot') iniciaGolpe();
  // segurar o botão carrega o golpe forte
  if (I.soc && !P.gp && P.mode === 'foot' && !P.veh && P.z <= floorAt(P.x, P.y, P.z) + 1) { P.carga = (P.carga || 0) + dt; if (P.carga > .16 && !P.cgS) { P.cgS = 1; Snd.play('estica'); } if (P.carga > .55 && Math.random() < dt * 26) fig2('glow', P.x + rnd(-9, 9), P.y + rnd(-9, 9), P.z + rnd(10, 34), 10, { s: 2, z: P.z + 40, a: 0 }, 300, { add: 1, col: 0xffc23a }); } else if (P.carga > 0) { const c = P.carga; P.carga = 0; P.cgS = 0; if (c > .2 && P.mode === 'foot') iniciaGolpe('forte'); }
}
function acerta(gp) {
  const P = G.p, g = gp.g, mult = P.brabo ? 2.600 : P.fogo ? 1.500 : 1, forte = gp.n === 'forte' || gp.n === 'gancho' || P.brabo, op = { kb: g.kb * (P.brabo ? 1.700 : 1), vz: g.vz ? g.vz * (P.brabo ? 1.350 : 1) : P.brabo ? 260 : 0, forte, quebra: g.quebra || P.brabo }; let ok = 0;
  const l = g.area ? G.npcs.filter(o => { if (o.dead || o.st === 'ko' || o.st === 'follow' || o.fixo && o !== gp.tg || o.st === 'fly' && !o.alvo && o.H.bicho !== 'drone' || o.st === 'sleep' && !o.patrol || o.H.bicho && !o.hostil && !o.alvo && o !== gp.tg) return 0; if (o.keep && !o.hostil && !o.alvo && o !== gp.tg && !o.patrol) return 0; const d = dist(o.x, o.y, P.x, P.y) - 9 * ((o.big || 1) - 1); return d < gp.r && Math.abs(o.z - P.z) < 46 && (d < 20 || Math.abs(angDiff(gp.a, Math.atan2(o.y - P.y, o.x - P.x))) < (g.giro ? 1.900 : 1.150)); }) : gp.tg && !gp.tg.dead && gp.tg.st !== 'ko' && dist(gp.tg.x, gp.tg.y, P.x, P.y) < gp.r + 16 * (gp.tg.big || 1) ? [gp.tg] : [];
  if (g.area && gp.longo && gp.tg && !l.includes(gp.tg) && dist(gp.tg.x, gp.tg.y, P.x, P.y) < gp.r + 12) l.push(gp.tg);
  for (const o of l) { if (gp.ja.has(o)) continue; gp.ja.add(o); ok = 1; const a = g.giro ? Math.atan2(o.y - P.y, o.x - P.x) : gp.a; fere(o, g.dano * mult, a, op); if (P.fogo) for (let i = 0; i < 4; i++) chama(o.x + rnd(-6, 6), o.y + rnd(-6, 6), o.z + rnd(6, 26), rnd(12, 20), 420); }
  const v = gp.tv || g.quebra && G.vehs.find(v => v !== P.veh && v !== P.moto && dist(v.x, v.y, P.x, P.y) < v.V.W * .5 + 34 && Math.abs(angDiff(gp.a, Math.atan2(v.y - P.y, v.x - P.x))) < 1.100); if (v && !v.dead && !gp.ja.has(v)) { gp.ja.add(v); bateCarro(v, gp.a, P.brabo); }
}
function bateCarro(v, a, forte) { const P = G.p, cx = Math.cos(a), cy = Math.sin(a); if (forte) { Snd.play('socao'); Snd.play('crash'); fig2('soco', v.x - cx * 14, v.y - cy * 14, 20, 40, { s: 96, a: 0 }, 300); tremer(240, .01); v.lanca(cx * 420, cy * 420, 400); if (!v.alvoM) addChaos(1); M.onLanca(v); } else { Snd.play('soco'); fig2('soco', v.x - cx * v.V.W * .5, v.y - cy * v.V.W * .5, 18, 14, { s: 32, a: 0 }, 240); v.v = 0; if (Math.random() < .5) say(P, pick(['Ai, minha mão!', 'O carro ganhou.', 'Isso é lata boa.'])); if (v.ai) say(v, 'Ô! Tá pago até 2031!'); } }
function arremessa(o) { const P = G.p; let a = Math.atan2(P.fy, P.fx); const t = G.npcs.filter(q => q !== o && q.hostil && q.st !== 'ko' && dist(q.x, q.y, P.x, P.y) < 260).sort((x, y) => dist(x.x, x.y, P.x, P.y) - dist(y.x, y.y, P.x, P.y))[0]; if (t) a = Math.atan2(t.y - P.y, t.x - P.x); P.fx = Math.cos(a); P.fy = Math.sin(a); o.x = P.x + P.fx * 16; o.y = P.y + P.fy * 16; P.gp = { n: 'joga', g: { d: .4, h: 9 }, t: 0, a, ja: new Set(), feito: 1, imp: 0 }; P.scT = P.scD = .4; P.scL = 0; fere(o, 16, a, { kb: 430, vz: 250, forte: 1, quebra: 1 }); o.bola = .7; say(P, pick(['Voa, passarinho!', 'Encomenda expressa!', 'Sem devolução!'])); }
// ---- esquiva
function rola() {
  const P = G.p, I = G.I; if (P.veh || P.mode !== 'foot' || P.preso || P.roE > G.t || P.swim || P.x > 7600 && 0) return 0; const fl = floorAt(P.x, P.y, P.z); if (P.z > fl + 3) return 0; const l = Math.hypot(I.x, I.y); if (I.m > .2 && l) { P.fx = I.x / l; P.fy = I.y / l; } P.mode = 'rola'; P.roT = .42; P.roE = G.t + .55; P.gp = null; P.carga = 0; P.scT = 0; P.rot = 0; P.yaw = Math.atan2(P.fx, P.fy); Snd.play('rola'); poeira(P.x, P.y, P.z + 2, 3); return 1;
}

/* ---------- inteligência de quem briga ---------- */
function lutaUpd(o, dt, x) { // devolve [velocidade desenhada, pose]
  const P = G.p, T = o.T, d = dist(P.x, P.y, o.x, o.y) || 1, ax = (P.x - o.x) / d, ay = (P.y - o.y) / d, alto = P.z > 40 && P.mode !== 'tumble' || P.mode === 'climb' || P.mode === 'swing' || P.x > 7600, B = o.big || 1, ang = Math.atan2(ay, ax), prox = d < 130; o.cd -= dt; o.dx = ax; o.dy = ay; o.hpT = Math.max(0, (o.hpT || 0) - dt);
  const anda = (vx, vy, v) => { const f = o.dx, g = o.dy; o.dx = vx; o.dy = vy; let r = o.move(dt, v); if (!r) { o.dx = -vy * o.lado; o.dy = vx * o.lado; r = o.move(dt, v); if (!r) { o.lado = -o.lado; if (T.chefe || o.mis) { o.x += vx * v * dt * .5; o.y += vy * v * dt * .5; } } } const w = v > 130 && !prox; if (!w) { o.dx = f; o.dy = g; } return v; };
  for (const q of G.npcs) if (q !== o && q.hostil && q.st === 'luta') { const e = dist(q.x, q.y, o.x, o.y); if (e < 24 && e > .1) { o.x += (o.x - q.x) / e * 40 * dt; o.y += (o.y - q.y) / e * 40 * dt; } }
  // ataque em andamento
  if (o.mis && !o.viu) { if (d < 250) { o.viu = 1; if (Math.random() < .6 || T.chefe) say(o, pick(GRITO[o.tipo])); } else return [0, 'parado']; }
  if (o.fa) { o.ft -= dt; const n = o.at0 || 'soco';
    if (o.fa === 'prep') { x.golpe = { n: 'prep', q: 0 }; if (d > 26 * B && d < 110 && n !== 'chao' && n !== 'carga' && n !== 'papel') anda(ax, ay, 70); if (o.ft <= 0) { o.fa = 'bate'; o.fd = o.ft = { soco: .3, vara: .38, forte: .42, chao: .5, giro: .6, carga: .75, papel: .4, agarra: .3 }[n]; o.fok = 0; o.fAng = ang; if (n === 'carga') Snd.play('horn'); } return [0, 'guarda']; }
    if (o.fa === 'bate') { const q = 1 - o.ft / o.fd; o.dx = Math.cos(o.fAng); o.dy = Math.sin(o.fAng);
      if (n === 'carga') { const v = 470; if (!o.move(dt, v)) { o.ft = 0; o.parede = 1; } poeira(o.x, o.y, 3, 1); if (!o.fok && d < 26 * B + 6 && P.z < 30) { o.fok = 1; o.parede = 0; fereP(T.dano * 1.300, o.fAng, o, 1); } if (o.ft <= 0) { o.fa = null; o.cd = T.ritmo; if (!o.fok) { tonteia(o, o.parede ? 2.600 : 1.700); say(o, pick(['Travou!', 'Bilhete recusado...'])); } o.parede = 0; } return [v, 'bate']; }
      if (n === 'agarra') { if (!o.fok && q > .3) { o.fok = 1; if (d < 34 && P.mode === 'foot' && P.z < 12 && !(P.inv > 0) && !P.preso && !P.brabo && !P.veh) { o.fa = 'agarra'; P.preso = { o, n: 0, t: 0 }; P.gp = null; P.carga = 0; P.fx = -Math.sin(ang) || 1; P.fy = Math.cos(ang); say(o, 'Te peguei!'); toast('Te agarraram! Aperte Soco sem parar.', 2400); UI.pulsaSoco(1); return [0, 'agarra']; } } if (o.ft <= 0) { o.fa = null; o.cd = T.ritmo; } return [0, 'agarra']; }
      const hit = { soco: .35, vara: .5, forte: .4, chao: .55, giro: .1, papel: .4 }[n]; x.golpe = { n: { papel: 'joga', soco: 'forte' }[n] || n, q }; if (n === 'soco') { x.golpe = null; x.soco = 1 - q; x.lado = o.lado; } if (q < hit && n !== 'chao' && n !== 'papel') { const v = clamp((d - 22 * B) * 6, 0, 220); if (v > 5) o.move(dt, v); }
      if (q >= hit && (!o.fok || n === 'giro' && o.fok < 2 && q > .6)) { o.fok++; if (n === 'chao') Luta.onda(o, T.dano, o.tipo === 'barao' ? 250 : 190); else if (n === 'papel') { for (const e of o.hp < o.mhp * .5 ? [-.3, 0, .3] : [0]) Luta.tiros.push({ x: o.x, y: o.y, z: 22, a: ang + e, t: 0, v: 270, dano: T.dano * .8, o, im: fig('papel', o.x, o.y, 22, 16) }); Snd.play('throw'); } else { const al = T.alc * (n === 'giro' ? 1.250 : 1); if (d < al + 8 && P.z < 26 * B && (n === 'giro' || Math.abs(angDiff(o.fAng, ang)) < 1)) { if (P.veh) return [0, 'guarda']; fereP(T.dano * (n === 'forte' || n === 'giro' ? 1.250 : 1), ang, o, n === 'forte' || n === 'giro'); } else Snd.play('throw'); } }
      if (o.ft <= 0) { o.fa = null; o.seq = (o.seq || 0) - 1; o.cd = o.seq > 0 ? .12 : T.ritmo * rnd(.8, 1.400); if (o.seq > 0) o.quer = 1; if (n === 'chao' || n === 'giro') tonteia(o, 1.100); } return [0, 'guarda']; }
    if (o.fa === 'agarra') { if (!P.preso || P.preso.o !== o) o.fa = null; return [0, 'agarra']; }
  }
  if (o.tipo === 'civil' && d > 420) { o.hostil = 0; o.st = 'walk'; return [0, 'parado']; }
  if (alto) { if (d > 90 && P.x < 7600) return [anda(ax, ay, T.vel), 0]; if (Math.random() < dt * .3) say(o, pick(o.guard ? ['Desce daí!', 'Eu tenho medo de altura!', 'Uma hora você cansa!'] : ['Desce, covarde!', 'Assim não vale!'])); return [0, 'parado']; }
  if (P.veh) { const v = P.veh, lento = Math.abs(v.v) < 70; if (P.fogo && d < 150) { return [anda(-ax, -ay, 190), 0]; } if (d > 40 + v.V.W * .4) { return [anda(ax, ay, T.vel * 1.050), 0]; } if (lento) { o.pux = (o.pux || 0) + dt; if (o.pux > 1) { o.pux = 0; say(o, pick(['Desce do carro, cidadão!', 'Acabou o passeio!'])); if (P.fogo) return [0, 'guarda']; sairVeic(1); hurt(3); P.dor = .3; } return [0, 'agarra']; } return [0, 'guarda']; } o.pux = 0;
  if (o.esp) { const r = o.esp(o, dt, d); if (r) return r; }
  // decide atacar: só alguns por vez
  const max = G.stars >= 4 || T.chefe ? 3 : 2, liv = P.mode !== 'tumble' && !(P.lev > 0) && !P.preso && !(P.inv > .5);
  if ((o.cd <= 0 || o.quer) && liv && d < 120 && (o.quer || Luta.vez <= 0 && Luta.atacando() < max)) { if (d > (T.alc + 26) * 1.100 && !T.chefe) return [anda(ax, ay, T.vel * .85), prox ? 'ginga' : 0]; atacaCom(o, d); return [0, 'guarda']; }
  const ideal = o.cd < .4 && liv ? T.alc : 66 + (o.nq0 = o.nq0 || rnd(0, 26)); if (d > 170) return [anda(ax, ay, T.vel * (d > 420 ? 1.150 : 1)), 0];
  if (d > ideal + 10) return [anda(ax, ay, clamp((d - ideal) * 4, 60, T.vel * .8)), 'ginga']; if (d < ideal - 16) return [anda(-ax, -ay, 70), 'ginga']; const k = 52; o.t2 = (o.t2 || 0) - dt; if (o.t2 < 0) { o.t2 = rnd(1, 2.500); o.lado = -o.lado; } return [anda(-ay * o.lado, ax * o.lado, k), 'ginga'];
}
function atacaCom(o, d, forca) { const T = o.T; let n = forca || T.arma || 'soco', t = .46; o.quer = 0; if (!forca) { if (o.tipo === 'guarda' && G.stars >= 2 && Math.random() < .16) n = 'agarra'; else if (o.tipo === 'guarda' && Math.random() < .35) n = 'soco'; } if (n === 'forte' || n === 'chao' || n === 'giro') t = .62; if (n === 'carga') t = .85; if (o.seq > 0) t = .16; if (T.chefe && o.hp < o.mhp * .4) t *= .85; o.fa = 'prep'; o.ft = t; o.at0 = n; Luta.vez = .35; Snd.play('aviso'); if (o.im1) o.im1.destroy(); o.im1 = fig(n === 'soco' || n === 'vara' ? 'bang' : 'bangv', o.x, o.y, 0, 15 * (o.big || 1), { top: 1 }); Luta.quente = Math.max(Luta.quente, 4); }
// golpes especiais dos chefões
const ESP = {
  catraca(o, dt, d) { if (o.cd <= 0 && !G.p.preso && G.p.mode !== 'tumble') { if (d > 90 && d < 420) { say(o, pick(GRITO.catraca)); atacaCom(o, d, 'carga'); return [0, 'guarda']; } if (d < 70 && Math.random() < .4) { atacaCom(o, d, 'chao'); return [0, 'guarda']; } } },
  pix(o, dt, d) { if (o.cd <= 0 && d < 150 && !o.fa && G.p.mode !== 'tumble') { o.seq = o.hp < o.mhp * .5 ? 4 : 3; atacaCom(o, d, 'soco'); return [0, 'guarda']; } },
  boleto(o, dt, d) { if (o.cd <= 0 && d > 70 && d < 360 && G.p.mode !== 'tumble') { atacaCom(o, d, 'papel'); return [0, 'guarda']; } },
  pamonha(o, dt, d) { if (o.cd <= 0 && d < 80 && Math.random() < .3) { atacaCom(o, d, 'giro'); return [0, 'guarda']; } },
  barao(o, dt, d) { const f = o.hp > o.mhp * .66 ? 1 : o.hp > o.mhp * .33 ? 2 : 3; if (f > (o.fase || 1)) { o.fase = f; say(o, f === 2 ? 'Fiscais! Cobrem essa gente!' : 'CHEGA! Vou cobrar até o ar!'); Snd.play('whistle'); ringFx(o.x, o.y, 6, '#ffd23f', 200, 700); if (o.chama) o.chama(f); o.cd = 1; if (f === 3) o.T = { ...o.T, vel: 215, ritmo: .9 }; } if (o.cd <= 0 && G.p.mode !== 'tumble') { const r = Math.random(); if (d < 60 && r < .35) { atacaCom(o, d, 'giro'); return [0, 'guarda']; } if (d < 200 && r < (f > 1 ? .7 : .5)) { atacaCom(o, d, 'chao'); return [0, 'guarda']; } if (d > 130 && f > 1) { atacaCom(o, d, 'papel'); return [0, 'guarda']; } } }
};

/* ---------- barras de vida em cima de quem briga ---------- */
const Barras = { l: [], upd() { let n = 0; const C = Motor.cam.position; for (const o of G.npcs) { if (!o.mhp || o.T && o.T.chefe && o === Luta.chefe || o.st === 'ko' || !(o.hpT > 0 || o.hostil && dist(o.x, o.y, G.p.x, G.p.y) < 150) || n > 7) continue; const b = this.l[n] || (this.l[n] = [fig('barra', 0, 0, 0, 3, { top: 1, col: 0x231a2e }), fig('barra', 0, 0, 0, 2, { top: 1 })]); n++; const k = Math.max(0, o.hp / o.mhp), s = clamp(Math.hypot(o.x - C.x, o.y - C.z) / 190, .8, 2.600), z = pisoVis(o.x, o.y, o.z) + o.alt + 9; for (const q of b) { q.x = o.x; q.y = o.y; q.z = z; q.vis = true; } b[0].s = 4.600 * s; b[0].w = 6.200; b[1].s = 2.900 * s; b[1].w = 9.300 * k; b[1].col = k > .5 ? 0x62cf58 : k > .25 ? 0xffb84a : 0xff4a3a; } for (let i = n; i < this.l.length; i++) this.l[i][0].vis = this.l[i][1].vis = false; } };

/* ---------- procurado: cinco níveis ---------- */
const NIVEL = [0, 2, 5, 8, 11, 14], AVISO = ['', 'A Guarda Municipal quer conversar.', 'Chamaram a viatura.', 'O choque chegou, com escudo e tudo.', 'Tem um drone te seguindo.', 'O Delegado Pamonha largou a pamonha. Corre.'];
function addChaos(n) { if (G.p.x > 7600 || G.semCaos) return; G.chaos = Math.min(16, G.chaos + n); let s = 0; for (let i = 1; i < 6; i++) if (G.chaos >= NIVEL[i]) s = i; if (s > G.stars) { G.stars = s; toast(AVISO[s]); Snd.play(s > 1 ? 'sirene' : 'whistle'); G.npT = 0; G.viT = 0; } G.visto = 3; }
const Procurado = {
  upd(dt) {
    const P = G.p; if (!G.stars) { if (G.chaos > 0) G.chaos = Math.max(0, G.chaos - dt * .2); this.fim(); return; } if (P.x > 7600) { G.chaos -= dt * .12; if (G.chaos <= 0) this.limpa('A Guarda cansou de esperar do lado de fora.'); return; }
    // alguém está vendo o jogador?
    let v = 0; if (!P.escond) for (const o of G.npcs) { if (!o.guard || o.st !== 'luta' && o.st !== 'dor' && !(o.H.bicho === 'drone')) continue; const d = dist(o.x, o.y, P.x, P.y); if (d < (o.H.bicho === 'drone' ? 330 : 420) && (d < 90 || linha(o.x, o.y, P.x, P.y, P.z))) { v = 1; break; } } if (!v) for (const c of G.vehs) if (c.pol && dist(c.x, c.y, P.x, P.y) < 340 && linha(c.x, c.y, P.x, P.y, P.z)) { v = 1; break; }
    if (v) { G.visto = 2.500; this.ux = P.x; this.uy = P.y; } else G.visto = Math.max(0, (G.visto || 0) - dt); G.perde = G.visto <= 0; if (G.perde) { G.chaos -= dt * (P.fast ? .75 : .55); let s = 0; for (let i = 1; i < 6; i++) if (G.chaos >= NIVEL[i] - 1.200) s = i; if (G.chaos <= .4) { this.limpa('A Guarda foi tomar um caldo. Você está livre.'); return; } if (s < G.stars && s > 0) { G.stars = s; toast(`Estão perdendo a sua pista. Nível ${s}.`, 1800); } }
    this.nasce(dt);
  },
  limpa(t) { G.chaos = G.stars = 0; G.perde = 0; G.visto = 0; if (t) toast(t); this.fim(1); },
  fim() { if (!G.npcs.some(o => o.guard) && !G.vehs.some(v => v.pol)) return; for (const o of [...G.npcs]) if (o.guard) { if (o.H.bicho === 'drone') { o.sai = 1; o.guard = 0; } else if (o.st === 'ko') o.guard = 0; else { o.guard = 0; o.hostil = 0; o.fa = null; if (o.im1) { o.im1.destroy(); o.im1 = null; } if (Luta.chefe === o) Luta.chefe = null; o.st = 'walk'; o.t = 0; o.temp = 1; } } if (G.p.preso) solta(); for (const v of G.vehs) if (v.pol) { v.pol = 0; v.sir = 0; v.keep = 0; } },
  lugar(r0, r1, est) { const P = G.p; for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, r = rnd(r0, r1), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (x < 60 || y < 80 || x > 7140 || y > 5300 || terrain(x, y) === 'sea' || blocked(x, y, 14) || inLocked(x, y)) continue; if (k < 11 && Motor.ve(x, y)) continue; return [x, y]; } return null; },
  nasce(dt) {
    const P = G.p, s = G.stars; G.guT = (G.guT || 0) - dt; if (G.guT <= 0 && !G.perde) { G.guT = 1.100; const l = G.npcs.filter(o => o.guard && o.st !== 'ko' && !o.H.bicho), alvo = [0, 2, 4, 5, 6, 7][s]; if (l.length < alvo && terrain(P.x, P.y) !== 'sea') { const q = this.lugar(300, 620); if (q) { const ch = s >= 3 && l.filter(o => o.tipo === 'choque').length < s - 1; novoInimigo(ch ? 'choque' : 'guarda', q[0], q[1], { guard: 1 }); if (!l.length) Snd.play('whistle'); } }
      if (s >= 4 && !G.npcs.some(o => o.H.bicho === 'drone') && G.t > (G.drT || 0)) { const q = this.lugar(200, 420) || [P.x + 200, P.y]; novoDrone(q[0], q[1]); } if (s >= 5 && !G.npcs.some(o => o.tipo === 'pamonha') && G.t > (G.dpT || 0)) { const q = this.lugar(220, 460); if (q) { const o = novoInimigo('pamonha', q[0], q[1], { guard: 1, esp: ESP.pamonha }); say(o, 'Quem estragou o meu café?!'); } } }
    G.viT = (G.viT || 0) - dt; if (G.viT <= 0) { G.viT = 3; const n = G.vehs.filter(v => v.pol).length; if (n < [0, 0, 1, 2, 2, 3][s] && !G.perde) for (let k = 0; k < 12; k++) { const A = Math.random() * NODES.length | 0, B = pick(NODES[A].n), f = rnd(.2, .8), x = lerp(NODES[A].x, NODES[B].x, f), y = lerp(NODES[A].y, NODES[B].y, f), d = dist(x, y, P.x, P.y); if (d < 420 || d > 1150 || d < 800 && Motor.ve(x, y, 90) || inLocked(x, y) || G.vehs.some(v => dist(v.x, v.y, x, y) < 120)) continue; const v = new Vehicle(G.sc, 'policia', x, y, 0); v.aiInit(A, B, f); v.pol = 1; v.gente = 2; v.cr = 260; break; } }
  }
};
// linha de visão no chão: prédio esconde
function linha(x0, y0, x1, y1, z) { const n = Math.ceil(dist(x0, y0, x1, y1) / 34); for (let i = 1; i < n; i++) { const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t); for (const s of solidsNear(x, y, 2)) if (s.h > 60 && s.h > z + 10 && !s.pole && x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.d) return 0; } return 1; }
// viatura: segue pelas ruas até o jogador; perto dele, desembarca ou bate de lado
function viaturaUpd(v, dt) {
  const P = G.p, d = dist(v.x, v.y, P.x, P.y); v.sir = (v.sir || 0) - dt; if (v.sir <= 0) { v.sir = 1.100; if (d < 800) Snd.play('sirene'); } if (!v.luz) v.luz = [0, 1].map(i => fig('glow', 0, 0, 34, 60, { add: 1, col: i ? 0x2f7bff : 0xff3b2e })); v.luz.forEach((f, i) => { f.x = v.x; f.y = v.y; f.z = (v.h || 0) + 36; f.vis = (G.t * 5 | 0) % 2 === i; });
  const rua = roadDist(P.x, P.y) < 120, carro = P.veh && P.veh.V.k !== 'boat';
  if (d < 340 && rua && carro && linha(v.x, v.y, P.x, P.y, 0)) { const a = Math.atan2(P.y + P.vy - v.y, P.x - v.x), e = angDiff(v.a, a); v.a += clamp(e, -2.600 * dt, 2.600 * dt); v.v += clamp(330 - v.v, -500 * dt, 300 * dt); v.ai.livre = 1; v.x += Math.cos(v.a) * v.v * dt; v.y += Math.sin(v.a) * v.v * dt; const h = v.collide(); if (h > 40) v.v *= -.2; const w = P.veh, m = (v.V.W + w.V.W) * .66; if (dist(v.x, v.y, w.x, w.y) < m + 8 && v.v > 110 && G.t > (v.btT || 0)) { v.btT = G.t + 1.400; Snd.play('crash'); tremer(180, .008); w.v *= .45; w.a += rnd(-.4, .4); v.v = -90; hurt(4); } return; }
  if (v.ai.livre) { v.ai.livre = 0; let b = null, bd = 1e9; NODES.forEach((n, i) => { const e = dist(n.x, n.y, v.x, v.y); if (e < bd) { bd = e; b = i; } }); v.ai.B = b; v.ai.A = NODES[b].n[0]; v.route(); v.ai.q.unshift([NODES[b].x, NODES[b].y]); v.ai.q = v.ai.q.slice(0, 2); }
  if (d < 190 && !carro && v.gente > 0 && P.x < 7600) { v.v = Math.max(0, v.v - 640 * dt); if (v.v < 12) { for (const s of [1, -1]) { if (v.gente <= 0) break; v.gente--; const x = v.x - Math.sin(v.a) * 34 * s, y = v.y + Math.cos(v.a) * 34 * s; if (!blocked(x, y, 10) && G.npcs.filter(o => o.guard).length < 9) novoInimigo(G.stars >= 3 && s > 0 ? 'choque' : 'guarda', x, y, { guard: 1 }); } Snd.play('door'); } return; }
  if (d < 150 && !carro) { v.v = Math.max(0, v.v - 640 * dt); return; } v.cr = d > 500 ? 330 : 240; v.aiStep(dt);
}
// próximo cruzamento no caminho mais curto até o jogador
function rumoA(A, B) { const P = G.p; let alvo = 0, bd = 1e9; NODES.forEach((n, i) => { const e = dist(n.x, n.y, P.x, P.y); if (e < bd) { bd = e; alvo = i; } }); if (alvo === B) return null; const pr = { [B]: -1 }, q = [B]; while (q.length) { const n = q.shift(); if (n === alvo) break; for (const m of NODES[n].n) if (pr[m] === undefined && !(n === B && m === A && NODES[B].n.length > 1)) { pr[m] = n; q.push(m); } } if (pr[alvo] === undefined) return null; let n = alvo; while (pr[n] !== B) n = pr[n]; return n; }
/* ---------- drone ---------- */
function novoDrone(x, y) { const o = new Npc(G.sc, CAST.drone, x, y, { st: 'fly', guard: 1, z: 260 }); o.hp = o.mhp = 26; o.hostil = 1; o.alt = 14; o.path = (q, dt) => { const P = G.p; if (q.sai) { q.z += 160 * dt; if (q.z > 640) q.kill(); return; } if (q.cai) { q.vz -= 700 * dt; q.z += q.vz * dt; if (Math.random() < .5) fumaca(q.x, q.y, q.z, 1); if (q.z <= 2) { Snd.play('crash'); puff(q.x, q.y, 8, '#ffb84a', 12); poeira(q.x, q.y, 3, 8); q.kill(); } return; } const t = G.t * .8 + q.ani, tx = P.x + Math.cos(t) * 62, ty = P.y + Math.sin(t) * 62, d = dist(tx, ty, q.x, q.y) || 1, v = Math.min(d * 2.200, 250); q.x += (tx - q.x) / d * v * dt; q.y += (ty - q.y) / d * v * dt; q.z = lerp(q.z, pisoVis(P.x, P.y, P.z) + 54 + Math.sin(G.t * 2) * 6, Math.min(1, dt * 1.600)); q.hl = (q.hl || 0) - dt; if (q.hl < 0) { q.hl = .5; if (d < 300) Snd.play('helice'); if (Math.random() < .06) say(q, pick(['Bip. Cidadão localizado.', 'Sorria, você está sendo filmado.', 'Bateria em 12%.'])); } if (!q.fx1) q.fx1 = fig('glow', 0, 0, 0, 150, { chao: 1, add: 1, col: 0xfff2b0, a: .7 }); q.fx1.x = lerp(q.x, P.x, .8); q.fx1.y = lerp(q.y, P.y, .8); q.fx1.z = pisoVis(q.fx1.x, q.fx1.y) + 2; }; if (!G.dcDr) { G.dcDr = 1; toast('Drone! Derrube no chinelo ou pule e chute.', 3600); } return o; }
function derrubaDrone(o) { if (o.cai) return; o.cai = 1; o.vz = 40; o.hostil = 0; o.guard = 0; G.drT = G.t + 25; Snd.play('crash'); if (o.fx1) { o.fx1.destroy(); o.fx1 = null; } addChaos(.6); toast('Drone abatido.', 1500); }
