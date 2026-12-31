// Laço principal, câmera, comandos e abertura.
const Controle = {
  k: {}, liga() {
    let x0 = 0, y0 = 0, on = 0, usou = 0, tela = 0; const MIN = 22, ini = (x, y, alvo) => { x0 = x; y0 = y; usou = 0; tela = alvo.closest && alvo.closest('button,.folha,#fila') ? 0 : 1; on = 1; }, mov = (x, y) => { if (!on || !tela) return; const dx = x - x0, dy = y - y0, a = Math.max(Math.abs(dx), Math.abs(dy)); if (a < (usou ? 34 : MIN)) return; const k = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'dir' : 'esq' : dy > 0 ? 'baixo' : 'cima'; x0 = x; y0 = y; if (usou === k) return; usou = k; this.faz(k); };
    const T = e => e.changedTouches[0]; addEventListener('touchstart', e => { const t = T(e); this.id = t.identifier; ini(t.clientX, t.clientY, e.target); Snd.ctx && Snd.init(); }, { passive: true }); addEventListener('touchmove', e => { if (Telas.at === 'hud' && e.cancelable) e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === this.id) mov(t.clientX, t.clientY); }, { passive: false }); addEventListener('touchend', () => on = 0); addEventListener('touchcancel', () => on = 0);
    let tq = 0; addEventListener('touchstart', () => tq = Date.now(), { passive: true }); addEventListener('mousedown', e => { if (Date.now() - tq > 800) ini(e.clientX, e.clientY, e.target); }); addEventListener('mousemove', e => { if (e.buttons & 1 && Date.now() - tq > 800) mov(e.clientX, e.clientY); }); addEventListener('mouseup', () => on = 0);
    addEventListener('keydown', e => { if (e.repeat) return; const k = { ArrowLeft: 'esq', a: 'esq', A: 'esq', ArrowRight: 'dir', d: 'dir', D: 'dir', ArrowUp: 'cima', w: 'cima', W: 'cima', ' ': 'cima', ArrowDown: 'baixo', s: 'baixo', S: 'baixo' }[e.key]; if (k) { if (Telas.at === 'hud') e.preventDefault(); if (e.key === ' ' && Telas.at !== 'hud') return; this.faz(k); } else if (e.key === 'Enter' && document.activeElement === document.body) { if (Telas.at === 'casa' || Telas.at === 'fim') Telas.corre(); } else if (e.key === 'Escape' || e.key === 'p') { if (Telas.at === 'hud') Telas.pausa(); else if (Telas.at === 'pausa') Telas.volta(); } });
    for (const g of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(g, e => e.preventDefault());
  },
  faz(k) { if (Telas.at === 'hud') { if (!Telas.pausada) Cor.cmd(k); } else if (Telas.at === 'casa' && (k === 'esq' || k === 'dir')) Telas.vira(k === 'esq' ? 1 : -1); },
  pad() { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of l) { if (!p) continue; const b = i => p.buttons[i] && p.buttons[i].pressed, a = p.axes, s = { esq: b(14) || a[0] < -.6, dir: b(15) || a[0] > .6, cima: b(12) || b(0) || a[1] < -.6, baixo: b(13) || b(1) || a[1] > .6, st: b(9) }; for (const k in s) { if (s[k] && !this.k[k]) { if (k === 'st') { if (Telas.at === 'hud') Telas.pausa(); else if (Telas.at === 'pausa') Telas.volta(); else if (Telas.at === 'casa' || Telas.at === 'fim') Telas.corre(); } else this.faz(k); } this.k[k] = s[k]; } break; } }
};
const Camera = {
  p: new THREE.Vector3(0, 40, 120), l: new THREE.Vector3(0, 30, 0), a: new THREE.Vector3(), b: new THREE.Vector3(),
  quadro(dt) {
    const P = Cor.P, c = Motor.cam, dt2 = innerWidth > innerHeight, a = this.a, b = this.b; let f = 60, q = 1;
    if (Cor.est === 'casa') { if (Telas.at === 'loja') { dt2 ? (a.set(20, 40, 108), b.set(30, 27, 0)) : (a.set(-16, 46, 176), b.set(0, -9, 0)); } else dt2 ? (a.set(-20, 40, 112), b.set(25, 27, 0)) : (a.set(-40, 50, 158), b.set(1, 12, 0)); f = 40; q = Motor.camT > 0 ? 1 - Math.exp(-dt * 5) : 1; if (!this.fx) q = 1; }
    else if (Cor.est === 'caiu') { a.set(P.x * .7 + 26, 74 + P.y * .8, 122); b.set(P.x, 24 + P.y * .9, -20); f = 52; q = 1 - Math.exp(-dt * 4); }
    else { const pd = Cor.poder, alt = P.y * .5 + (pd && P.ch === 'giovana' ? 58 : 0) + (P.esc - 1) * 26; a.set(P.x * .8, (dt2 ? 104 : 120) + alt, dt2 ? 150 : 172); if (Cor.tunel > .1) a.y = Math.min(a.y, 164); b.set(P.x * .88, (dt2 ? 26 : 46) + alt * .9, -170); f = (dt2 ? 50 : 61) + (Cor.v - 340) * .012 + (pd ? 6 : 0); q = 1 - Math.exp(-dt * (Cor.t < 1 ? 4.500 : 15)); }
    this.p.lerp(a, q); this.l.lerp(b, q); this.f = lerp(this.f || f, f, Math.min(1, dt * 4)); if (Math.abs(this.f - c.fov) > .05) { c.fov = this.f; c.updateProjectionMatrix(); } c.position.copy(this.p); if (Motor.tremT > 0) { Motor.tremT -= dt; const k = Motor.tremor * Math.min(1, Motor.tremT * 6); c.position.x += Math.sin(G.t * 71) * k; c.position.y += Math.sin(G.t * 83 + 1) * k; } c.lookAt(this.l);
  }
};
// o jogo mede a própria velocidade e baixa o gráfico sozinho quando precisa
const Ritmo = { s: 0, n: 0, quadro(ms) { if (G.graf !== 'auto' || ms > 400 || Cor.est !== 'corre' || Telas.pausada) return; this.s += ms; this.n++; if (this.s < 2600) return; const m = this.s / this.n; this.s = this.n = 0; this.m = m; if (m < 27) { this.ruim = 0; return; } this.ruim = (this.ruim || 0) + (m > 45 ? 2 : 1); if (this.ruim < 2) return; this.ruim = 0; if (Motor.esc > .8) { Motor.esc = .8; Motor.tam(); } else if (G.lowRes < 2) { Motor.esc = 1; Motor.nivel(G.lowRes + 1); Save.opts(); } else if (Motor.esc > .6) { Motor.esc = .6; Motor.tam(); } } };
const Jogo = {
  passo(ms) {
    const dt = Math.min(ms / 1000, .045), P = Cor.P; Controle.pad(); const an = !Telas.pausada && Telas.at !== 'cont'; Telas.quadro(dt); if (an) {
      G.t += dt; if (Cor.est === 'casa') { P.giraT = Math.max(0, (P.giraT || 0) - dt); P.yaw = -.12 + Math.sin(G.t * .5) * .1 + P.giraT * P.giraT * 14; P.fase += dt * 5; const f = G.t % 14 > 11.500; P.at.pose(dt, f ? 'joinha' : 'parado', P.fase, { fala: 0 }); P.at.g.position.set(0, 0, 0); P.at.g.scale.setScalar(P.at.e); P.at.g.rotation.set(0, P.yaw, 0); P.at.g.visible = true; Cor.chao(P); Cor.g.at.g.visible = Cor.g.dog.g.visible = false; Cor.mundo(dt, 0); } else Cor.passo(dt);
      Motor.tempo(dt); if (Telas.at === 'hud') Telas.hud(); } Motor.luz(dt); Camera.quadro(dt); Snd.tick(Cor.zona === 'orla' || Cor.zona === 'ponte' || Cor.est === 'casa' ? .6 : 0, 0);
    if (Pos.f) { const v = Cor.poder && an ? 1 : 0; Pos.f.uniforms.vel.value = lerp(Pos.f.uniforms.vel.value, v, Math.min(1, dt * 5)); Motor.flash = Math.max(0, (Motor.flash || 0) - dt * 1.600); Pos.f.uniforms.flash.value = Motor.flash * .35; }
  }
};
(async () => {
  const bar = $('#cbarra s'), diz = v => bar.style.transform = `scaleX(${v})`; try {
    Save.get(); await Promise.all([document.fonts ? Promise.all([document.fonts.load('20px Lilita'), document.fonts.load('20px Baloo')]).catch(() => 0) : 0, carregaFotos(v => diz(v * .7))]); const pausa = () => new Promise(r => setTimeout(r, 0));
    diz(.74); await pausa(); fazMateriais(); diz(.8); await pausa(); Motor.init(); diz(.85); await pausa(); Cor.cria(); Telas.liga(); for (const [k, n] of Pista.LISTA) for (let v = 0; v < n; v++) Pista.prepara(k, v); diz(.94); await pausa(); Coisas.aquece(); Telas.casa(); Camera.quadro(1); Camera.fx = 1; Motor.luz(0); diz(1); await pausa(); if (!G.semTela) Motor.desenha();
    Controle.liga(); const tam = () => Motor.tam(); addEventListener('resize', tam); addEventListener('orientationchange', () => setTimeout(tam, 250)); document.addEventListener('visibilitychange', () => { if (document.hidden) { Telas.pausa(); Save.put(); } }); addEventListener('pagehide', () => Save.put());
    $('#carga').classList.add('fim'); setTimeout(() => $('#carga').remove(), 500); let t0 = performance.now(); const quadro = t => { requestAnimationFrame(quadro); const ms = Math.max(0, t - t0); t0 = t; if (G.semTela || document.hidden) return; Ritmo.quadro(ms); Jogo.passo(ms); Motor.desenha(); }; requestAnimationFrame(quadro); G.pronto = 1;
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.EMBUTIDO) navigator.serviceWorker.register('sw.js').catch(() => 0);
  } catch (e) { console.error(e); const c = $('#carga p'); c.textContent = /imagem/.test(e.message) ? 'A internet falhou no meio do caminho. Toque para tentar de novo.' : 'Este navegador não conseguiu abrir o jogo em 3D. Toque para tentar de novo.'; $('#carga').onclick = () => location.reload(); }
})();
