// Estado do jogo, salvamento e efeitos de partículas.
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const G = { t: 0, sc: null, aniso: 0, lowRes: 0, graf: 'auto', hora: 8.6, night: 0, semTela: 0, char: 'gustavo', coins: 0, own: {}, outfits: {}, rec: [], tot: { corridas: 0, dist: 0, moedas: 0, onibus: 0 }, niv: 0, tar: [0, 0, 0], letras: {}, viu: 0 };
const vesteInicial = () => { for (const id of ORDER) G.outfits[id] = { ...CHARS[id].outfit }; }; vesteInicial();
const Save = {
  K: 'os-calonegos-v1', mem: null,
  rd(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, wr(k, v) { try { localStorage.setItem(k, v); } catch (e) { if (k === this.K) this.mem = v; } },
  put() { if (this.zerou) return; const o = { v: 1, rosto: 1 }; for (const k of ['char', 'coins', 'own', 'outfits', 'rec', 'tot', 'niv', 'tar', 'letras', 'viu']) o[k] = G[k]; this.wr(this.K, JSON.stringify(o)); },
  get() { try { const d = JSON.parse(this.rd(this.K) || this.mem); if (d) { for (const k of ['char', 'coins', 'own', 'rec', 'tot', 'niv', 'tar', 'letras', 'viu']) if (d[k] !== undefined) G[k] = d[k]; if (!CHARS[G.char]) G.char = 'gustavo'; if (!Array.isArray(G.rec)) G.rec = []; G.coins = Math.max(0, +G.coins || 0); for (const id of ORDER) { const o = (d.outfits || {})[id] || {}; for (const s in G.outfits[id]) if (CLOTHES[s][o[s]]) G.outfits[id][s] = o[s]; if (!d.rosto) { const u = G.outfits[id], v = { felipe: ['hexa', ''], gustavo: ['quadrado', ''], julia: ['', 'palmeiras'], giovana: ['oval', 'girafa'] }[id]; if (v) { if (u.gls === v[0]) u.gls = 'nada'; if (u.cap === v[1]) u.cap = 'nada'; } } } } const o = JSON.parse(this.rd(this.K + '-o')); if (o) { Snd.on = o.on; Snd.music = o.music; G.graf = o.graf || 'auto'; if (G.graf === 'auto') G.lowRes = o.leve || 0; else G.lowRes = { bonito: 0, medio: 1, leve: 2 }[G.graf]; } } catch (e) { console.warn('save', e); } },
  opts() { this.wr(this.K + '-o', JSON.stringify({ on: Snd.on, music: Snd.music, graf: G.graf, leve: G.lowRes })); },
  wipe() { try { localStorage.removeItem(this.K); } catch (e) {} this.mem = null; this.zerou = 1; }
};
let _tt; function toast(t, ms = 2400) { const e = $('#toast'); e.textContent = t; e.classList.add('go'); clearTimeout(_tt); _tt = setTimeout(() => e.classList.remove('go'), ms); }
const tremer = (ms, a) => { if (!(Motor.tremT > 0) || a > Motor.tremor) Motor.tremor = a; Motor.tremT = Math.max(Motor.tremT || 0, ms / 1000); };
const hexn = c => typeof c === 'string' ? parseInt(c.slice(1, 7), 16) : c;
// partículas: x para o lado, y para longe da câmera (mesmo sinal do z do mundo), z é a altura
function fx(k, x, y, z, s, to, ms, o) { if (Figs.l.length > 520) return null; const f = fig(k, x, y, z, s, o); f.anda = 1; tween(f, to, ms, () => f.destroy()); return f; }
function aro(x, y, z, col, r, ms = 520) { fx('ring', x, y, z, 10, { s: r * 2, a: 0 }, ms, { chao: 1, add: 1, col: hexn(col) }); }
function poeira(x, y, z, n, col = 0xd9d2c6) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = n > 6 ? rnd(24, 70) : rnd(4, 16); fx('fumo', x + rnd(-4, 4), y + rnd(-4, 4), z + 3, 8, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, z: z + rnd(6, 22), s: rnd(16, n > 6 ? 48 : 26), a: 0 }, rnd(380, 720), { a: .5, col, rot: Math.random() * 6 }); } }
function estilhaco(x, y, z, n, cores) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = rnd(30, 130); fx('papel', x, y, z, rnd(6, 15), { x: x + Math.cos(a) * d, y: y - Math.abs(Math.sin(a)) * d, z: z + rnd(-20, 70), rot: rnd(-9, 9), a: 0 }, rnd(420, 900), { col: hexn(cores[i % cores.length]) }); } }
function fagulha(x, y, z, n, col = 0xffe27a, raio = 34) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = rnd(.4, 1) * raio; fx('estrela', x, y, z, rnd(6, 12), { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, a: 0, s: 2 }, rnd(260, 520), { add: 1, col, top: 0 }); } }
function chama(x, y, z, s, ms = 420, sobe = 24) { fx('chama', x, y, z, s, { z: z + sobe * rnd(.7, 1.300), s: s * .2, a: .2, rot: rnd(-.5, .5) }, ms * rnd(.7, 1.200), { rot: rnd(-.3, .3) }); }
