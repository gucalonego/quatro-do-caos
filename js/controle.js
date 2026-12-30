// Ajuste dos botões da tela e controle Bluetooth.
const Botoes = {
  pad0: { bRun: [22, 98, 60], bInt: [92, 140, 60], bSoc: [84, 70, 60], bAct: [150, 58, 60], bJmp: [98, 0, 60], bPow: [0, 0, 88] }, s: 1, o: 1, esq: 0, pos: {}, ed: 0,
  le(d) { if (!d || typeof d !== 'object') return; const n = (v, a, b, p) => Number.isFinite(v) ? clamp(v, a, b) : p; this.s = n(d.s, .75, 1.450, 1); this.o = n(d.o, .25, 1, 1); this.esq = d.esq ? 1 : 0; this.pos = {}; for (const k in this.pad0) { const p = d.pos && d.pos[k]; if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) this.pos[k] = [p[0], p[1]]; } },
  dados() { return { s: this.s, o: this.o, esq: this.esq, pos: this.pos }; },
  aplica() {
    const c = $('#btns'); if (!c) return; const W = innerWidth, H = innerHeight, s = this.s * (H <= 360 ? .88 : 1), L = this.esq; c.style.transform = `scale(${s})`; c.style.transformOrigin = `${L ? 0 : 100}% 100%`; c.style.right = L ? 'auto' : ''; c.style.left = L ? 'calc(12px + var(--sl))' : ''; document.body.classList.toggle('canhoto', !!L); $('#hud').style.setProperty('--op', this.o);
    for (const k in this.pad0) { const [r, b, t] = this.pad0[k], p = this.pos[k] || [0, 0], x = clamp(r + p[0], 0, Math.max(0, (W - 30) / s - t)), y = clamp(b + p[1], 0, Math.max(0, (H - 40) / s - t)), e = $('#' + k); e.style.right = L ? 'auto' : x + 'px'; e.style.left = L ? x + 'px' : ''; e.style.bottom = y + 'px'; }
  },
  edita() {
    UI.close(); G.pause = 1; this.ed = 1; document.body.classList.add('edita'); const veh = G.p.veh; $('#bSoc').hidden = false; const e = el(`<section id="edt"><p>Arraste cada botão para onde ficar melhor.</p><label>Tamanho<input type="range" min="75" max="145" value="${this.s * 100}" data-k="s"></label><label>Visibilidade<input type="range" min="25" max="100" value="${this.o * 100}" data-k="o"></label><div><button data-b="esq"></button><button data-b="zera">Voltar ao padrão</button><button class="main" data-b="ok">Pronto</button></div></section>`); UI.root.appendChild(e);
    const nome = () => { e.querySelector('[data-b=esq]').textContent = this.esq ? 'Botões à esquerda' : 'Botões à direita'; }; nome(); e.querySelectorAll('input').forEach(i => i.oninput = () => { this[i.dataset.k] = i.value / 100; this.aplica(); });
    e.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { Snd.play('ui'); const k = b.dataset.b; if (k === 'ok') return this.fim(); if (k === 'esq') this.esq = this.esq ? 0 : 1; else { this.s = this.o = 1; this.esq = 0; this.pos = {}; e.querySelectorAll('input').forEach(i => i.value = 100); } nome(); this.aplica(); });
    const c = $('#btns'); let g = null; const dn = v => { const b = v.target.closest('#btns button'); if (!b) return; v.preventDefault(); v.stopPropagation(); const k = b.id; g = { k, id: v.pointerId, x: v.clientX, y: v.clientY, p: this.pos[k] || [0, 0] }; try { c.setPointerCapture(v.pointerId); } catch (_) {} }, mv = v => { if (!g || v.pointerId !== g.id) return; const s = this.s * (innerHeight <= 360 ? .88 : 1), dx = (v.clientX - g.x) / s * (this.esq ? 1 : -1), dy = -(v.clientY - g.y) / s, [r, b, t] = this.pad0[g.k]; this.pos[g.k] = [clamp(g.p[0] + dx, -r, Math.max(0, (innerWidth - 30) / s - t - r)), clamp(g.p[1] + dy, -b, Math.max(0, (innerHeight - 40) / s - t - b))]; this.aplica(); }, up = () => { g = null; };
    const l = [['pointerdown', dn], ['pointermove', mv], ['pointerup', up], ['pointercancel', up]]; for (const [t, f] of l) c.addEventListener(t, f, true); this.fecha = () => { for (const [t, f] of l) c.removeEventListener(t, f, true); e.remove(); $('#bSoc').hidden = !!veh; };
  },
  fim() { if (!this.ed) return; this.ed = 0; this.fecha(); document.body.classList.remove('edita'); G.pause = 0; G.redes = 1; Save.opts(); toast('Botões salvos neste celular.'); }
};
const Pad = {
  ant: [], on: 0, qx: 0, qy: 0, rep: 0, foco: null,
  le() { try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of l) if (p && p.connected && p.buttons.length >= 10) return p; } catch (e) {} return null; },
  usa(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('pad', !!v); if (!v) { const I = G.I; I.gm = I.gr = 0; if (this.foco) { this.foco.classList.remove('foc'); this.foco = null; } } },
  solta() { const I = G.I; I.gm = I.gr = 0; for (const k of ['pow', 'soc', 'brk']) if (this['s' + k]) { I[k] = 0; this['s' + k] = 0; } },
  quadro(dr) {
    const p = this.le(), I = G.I; if (!p) { if (this.on || this.viu) { this.viu = 0; this.solta(); this.usa(0); if (G.on && !G.pause && !G.busy) { toast('Controle desconectado.'); UI.pause(); } } return; } if (!this.viu) { this.viu = 1; toast('Controle conectado.'); }
    const z = v => Math.abs(v || 0) < .18 ? 0 : (v - Math.sign(v) * .18) / .82, B = i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .4) ? 1 : 0, x = z(p.axes[0]), y = z(p.axes[1]), cx = z(p.axes[2]), cy = z(p.axes[3]), b = []; for (let i = 0; i < 16; i++) b[i] = B(i); const ant = this.ant, foi = i => b[i] && !ant[i], saiu = i => !b[i] && ant[i]; if (b.some(v => v) || x || y || cx || cy) { if (!this.on) Snd.init(); this.usa(1); }
    const dlg = !$('#dlg').hidden, menu = $('#scr').classList.contains('show') || Botoes.ed;
    if (dlg || menu || !G.on || G.busy || G.pause) { this.solta(); if (dlg) { if (foi(0) || foi(3)) $('#dlg').click(); } else if (menu) this.menu(dr, b, foi, x, y); this.ant = b; return; }
    if (this.foco) { this.foco.classList.remove('foc'); this.foco = null; } const m = Math.min(1, Math.hypot(x, y)); I.gm = m; I.gx = m ? x / Math.max(1, Math.hypot(x, y)) : 0; I.gy = m ? y / Math.max(1, Math.hypot(x, y)) : 0; I.gr = b[6] || b[10] ? 1 : 0;
    if ((cx || cy) && G.p.x < 7600) { Motor.yaw += cx * dr * 2.900; Motor.pitM = clamp((Motor.pitM === undefined ? Motor.pit : Motor.pitM) + cy * dr * 1.500, .06, 1.050); Motor.arr = 1.800; } if (foi(11)) { Motor.arr = 0; Motor.pitM = undefined; const P = G.p; Motor.yaw = P.veh ? P.veh.a + Math.PI / 2 : Math.atan2(P.fy, P.fx) + Math.PI / 2; }
    const seg = (i, k, f) => { if (foi(i)) { I[k] = 1; this['s' + k] = 1; f(); } else if (saiu(i) && this['s' + k]) { I[k] = 0; this['s' + k] = 0; } }; seg(0, 'brk', jump); if (!G.p.veh) seg(2, 'soc', soco); seg(7, 'pow', power); if (foi(1) && !G.p.veh) rola(); if (foi(3)) UI.interact(); if (foi(5)) action(); if (foi(4) || foi(12)) UI.wheel(); if (foi(8) || foi(13)) UI.map(); if (foi(9)) UI.pause(); this.ant = b;
  },
  // anda pelos botões dos menus
  menu(dr, b, foi, x, y) {
    const R0 = Botoes.ed ? $('#edt') : $('#scr'), l = [...R0.querySelectorAll('button:not([disabled]),input,textarea,a[href]')].filter(e => e.getClientRects().length); if (!l.length) return; if (!this.foco || !l.includes(this.foco)) { this.poe(l.find(e => e.classList.contains('main')) || l[0]); }
    if (foi(0)) { if (this.foco.type !== 'range') this.foco.click(); return; } if (foi(1) || foi(9)) { if (Botoes.ed) return Botoes.fim(); const c = R0.querySelector('.x'); if (c) c.click(); else if (G.on) UI.close(); return; }
    let dx = (b[15] || x > .5 ? 1 : 0) - (b[14] || x < -.5 ? 1 : 0), dy = (b[13] || y > .5 ? 1 : 0) - (b[12] || y < -.5 ? 1 : 0); if (!dx && !dy) { this.rep = 0; return; } this.rep -= dr; if (this.rep > 0) return; this.rep = this.rep < -.0001 && this.seg ? .14 : .3; this.seg = 1; if (dx && this.foco.type === 'range') { this.foco.value = +this.foco.value + dx * 5; this.foco.oninput(); return; }
    const q = this.foco.getBoundingClientRect(), X = q.left + q.width / 2, Y = q.top + q.height / 2; let m = null, bs = 1e9; for (const e of l) { if (e === this.foco) continue; const r = e.getBoundingClientRect(), ex = r.left + r.width / 2 - X, ey = r.top + r.height / 2 - Y, f = dx ? ex * dx : ey * dy, s = dx ? Math.abs(ey) : Math.abs(ex); if (f < 6) continue; const v = f + s * 2.200; if (v < bs) { bs = v; m = e; } } if (m) { this.poe(m); Snd.play('ui'); }
  },
  poe(e) { if (this.foco) this.foco.classList.remove('foc'); this.foco = e; e.classList.add('foc'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
};
