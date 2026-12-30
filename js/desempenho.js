// Desempenho: mede os quadros, ajusta a resolução sozinho e testa o aparelho.
const Desemp = {
  PAS: [1, .86, .74, .62], i: 0, ac: 0, n: 0, reg: 0, boas: 0, teto: 0, fps: 60, ms: 16, ver: 0, teste: null, prova: null, preso: 0,
  get esc() { return this.PAS[this.i]; },
  zera() { this.i = 0; this.ac = this.n = this.reg = this.boas = this.teto = this.preso = 0; this.prova = null; },
  poe(i) { this.i = clamp(i, 0, 3); this.ac = this.n = this.reg = 0; Motor.tam(); },
  // chamado a cada quadro desenhado, com o tempo real desde o anterior
  quadro(ms) {
    if (ms >= 200) return; if (this.teste) return this.testa(ms); this.ac += ms; this.n++; if (ms > 29 && ms < 38) this.reg++; if (this.ver) this.mostra(ms); if (this.ac < 2500) return;
    const f = this.n * 1000 / this.ac, firme30 = this.reg / this.n > .85; this.fps = Jogo.fps = f; this.ac = this.n = this.reg = 0; const p = this.prova; this.prova = null;
    if (p) { if (p.tipo === 'trinta' && f < p.f * 1.150) { this.preso = 1; this.poe(p.i); return; } if (p.tipo === 'sobe' && f < 50) { this.teto = this.i + 1; this.poe(this.i + 1); return; } }
    if (f < 43) { this.boas = 0; if (firme30) { // 30 cravados: pode ser o modo de pouca energia. Testa uma vez se menos pixels ajudam
        if (this.preso || this.i >= 2) return; this.prova = { tipo: 'trinta', f, i: this.i }; this.poe(this.i + 2); return; }
      if (this.i < 3) this.poe(this.i + 1); else if (G.graf === 'auto' && G.lowRes < 2) { this.i = 1; this.teto = 0; this.ac = this.n = 0; Jogo.nivel(G.lowRes + 1); Save.opts(); } }
    else if (f > 56 && this.i > this.teto) { if (++this.boas > 4) { this.boas = 0; this.prova = { tipo: 'sobe', f }; this.poe(this.i - 1); } } else this.boas = 0;
  },
  mostra(ms) { this.ms = lerp(this.ms, ms, .1); this.tq = (this.tq || 0) + ms; if (this.tq < 400) return; this.tq = 0; const r = Motor.r, i = r.info.render, e = $('#fps'); if (e) e.textContent = `${Math.round(1000 / this.ms)} quadros/s  ${this.ms.toFixed(1)} ms\n${['bonito', 'médio', 'leve'][G.lowRes]}  ${r.domElement.width}x${r.domElement.height}\n${i.calls} peças  ${Math.round(i.triangles / 1000)} mil triângulos`; },
  liga(v) { this.ver = v; let e = $('#fps'); if (!e) { e = el('<pre id="fps" aria-hidden="true"></pre>'); $('#hud').appendChild(e); } e.hidden = !v; this.tq = 999; },
  // teste guiado: gira a câmera em cada nível e compara
  mede() { if (!G.on) return; UI.close(); if (M.cur || G.stars || G.p.veh || G.p.x > 7600) { toast('Faça o teste a pé, na rua, sem missão e sem estrelas.'); return; } G.busy = 1; UI.resetJoy(); this.teste = { n: 0, t: 0, fr: [], res: [], era: G.lowRes, i: this.i }; this.i = 0; Jogo.nivel(0); toast('Medindo por 13 segundos. Deixe o celular quieto.', 12000); },
  testa(ms) {
    const T = this.teste; T.t += ms; Motor.yaw += ms / 1000 * 1.150; Motor.arr = 1; if (T.t > 1100) T.fr.push(ms); if (T.t < 4300) return; const l = T.fr.sort((a, b) => a - b), m = l.reduce((a, b) => a + b, 0) / l.length; T.res.push({ fps: Math.round(1000 / m), pior: Math.round(1000 / l[Math.floor(l.length * .97)]), w: Motor.r.domElement.width, h: Motor.r.domElement.height }); T.n++; T.t = 0; T.fr = [];
    if (T.n < 3) { Jogo.nivel(T.n); return; } this.teste = null; this.i = 0; G.busy = 0; Jogo.nivel(T.era); this.i = T.i; Motor.tam(); this.res(T.res);
  },
  res(R_) {
    const N = ['Bonito', 'Médio', 'Leve'], K = ['bonito', 'medio', 'leve']; let b = R_.findIndex(r => r.fps >= 50); if (b < 0) b = R_.findIndex(r => r.fps >= 34); if (b < 0) b = 2; const txt = `Os Quatro do Caos, teste do celular\n${R_.map((r, i) => `${N[i]}: ${r.fps} quadros/s, pior momento ${r.pior} (${r.w}x${r.h})`).join('\n')}\nTela ${innerWidth}x${innerHeight}, densidade ${devicePixelRatio}`;
    $('#toast').classList.remove('go'); const s = UI.panel('Seu celular', `<ul class="ms med">${R_.map((r, i) => `<li class="${i === b ? 'av' : ''}"><b>${N[i]}${i === b ? ', recomendado' : ''}</b><span>pior momento: ${r.pior}</span><em>${r.fps} quadros/s</em></li>`).join('')}</ul><p class="who">60 é liso, 30 ainda dá para jogar bem.</p><div class="ops"><button class="main" data-m="usa">Usar ${N[b].toLowerCase()}</button><button data-m="auto">Deixar automático</button><button data-m="cp">Copiar resultado</button></div>`, 'small');
    s.querySelectorAll('[data-m]').forEach(q => q.onclick = () => { Snd.play('ui'); if (q.dataset.m === 'cp') { copia(txt).then(ok => { q.textContent = ok ? 'Copiado' : 'Não deu para copiar'; }); return; } const k = q.dataset.m === 'usa' ? K[b] : 'auto'; G.graf = k; Desemp.zera(); Jogo.nivel(b); Save.opts(); UI.close(); toast(k === 'auto' ? 'Gráficos no automático.' : `Gráficos: ${N[b].toLowerCase()}.`); });
  }
};
// copia texto mesmo em navegador antigo ou página aberta como arquivo
async function copia(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:.01;font-size:16px'; document.body.appendChild(a); a.focus(); a.select(); a.setSelectionRange(0, 1e6); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); return ok; } }
