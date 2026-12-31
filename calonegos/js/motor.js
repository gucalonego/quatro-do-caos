/* ---------- figuras: um lote só para partículas, ícones, brilhos e sombras ---------- */
const CEL = {}, NCEL = 8;
const Figs = { l: [], max: 700 };
class Fig {
  constructor(k, x, y, z, s, o) { this.k = k; this.x = x; this.y = y; this.z = z; this.s = s; this.a = 1; this.rot = 0; this.col = 0xffffff; this.add = 0; this.top = 0; this.chao = 0; this.w = 1; this.vis = true; if (o) Object.assign(this, o); Figs.l.push(this); }
  destroy() { this.morta = 1; }
}
const fig = (k, x, y, z, s, o) => new Fig(k, x, y, z, s, o);
class Lote {
  constructor(tex, n, topo) {
    this.n = n; const g = this.g = new THREE.BufferGeometry(), at = (k, d) => { const a = new THREE.BufferAttribute(new Float32Array(n * 4 * d), d); a.usage = 35048; g.setAttribute(k, a); return a.array; }; this.p = at('position', 3); this.u = at('uv', 2); this.c = at('cor', 4); const I = new Uint16Array(n * 6); for (let i = 0; i < n; i++) I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: tex } }, vertexShader: 'attribute vec4 cor; varying vec4 vc; varying vec2 vu; void main(){ vc=cor; vu=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; varying vec4 vc; varying vec2 vu; void main(){ vec4 q=texture2D(t,vu); float a=abs(vc.a); if(q.a*a<.004) discard; gl_FragColor=vec4(q.rgb*vc.rgb*q.a*a, vc.a<0.?0.:q.a*a); }', transparent: true, depthWrite: false, depthTest: !topo, blending: 5, blendSrc: 201, blendDst: 205, toneMapped: false }); // premultiplicado
    m.blendSrc = 201; m.blendDst = 205; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = topo ? 20 : 10;
  }
  monta(l, cam) {
    const e = cam.matrixWorld.elements, rx = e[0], ry = e[1], rz = e[2], ux = e[4], uy = e[5], uz = e[6], p = this.p, u = this.u, c = this.c; let n = 0;
    for (const f of l) { if (n >= this.n) break; const q = CEL[f.k]; if (!q || f.a <= 0 || !f.vis) continue; const h = f.s / 2, w = h * f.w, cs = Math.cos(f.rot), sn = Math.sin(f.rot), X = f.x, Y = f.z, Z = f.y; let ax, ay, az, bx, by, bz; if (f.chao) { ax = cs * w; ay = 0; az = sn * w; bx = sn * h; by = 0; bz = -cs * h; } else { ax = (rx * cs - ux * sn) * w; ay = (ry * cs - uy * sn) * w; az = (rz * cs - uz * sn) * w; bx = (rx * sn + ux * cs) * h; by = (ry * sn + uy * cs) * h; bz = (rz * sn + uz * cs) * h; }
      const i = n * 12, j = n * 8, k = n * 16; p[i] = X - ax - bx; p[i + 1] = Y - ay - by; p[i + 2] = Z - az - bz; p[i + 3] = X + ax - bx; p[i + 4] = Y + ay - by; p[i + 5] = Z + az - bz; p[i + 6] = X + ax + bx; p[i + 7] = Y + ay + by; p[i + 8] = Z + az + bz; p[i + 9] = X - ax + bx; p[i + 10] = Y - ay + by; p[i + 11] = Z - az + bz;
      u[j] = q[0]; u[j + 1] = q[1]; u[j + 2] = q[2]; u[j + 3] = q[1]; u[j + 4] = q[2]; u[j + 5] = q[3]; u[j + 6] = q[0]; u[j + 7] = q[3]; const r = (f.col >> 16 & 255) / 255, g = (f.col >> 8 & 255) / 255, b = (f.col & 255) / 255, a = f.add ? -f.a : f.a; for (let v = 0; v < 4; v++) { c[k + v * 4] = r; c[k + v * 4 + 1] = g; c[k + v * 4 + 2] = b; c[k + v * 4 + 3] = a; } n++; }
    this.g.setDrawRange(0, n * 6); const at = this.g.attributes; for (const k of ['position', 'uv', 'cor']) at[k].needsUpdate = true; this.mesh.visible = n > 0;
  }
}

/* ---------- céu e mar ---------- */
const CEU_V = 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }';
const CEU_F = `uniform vec3 topo,hor,solC,sol; uniform float noite,tp,neve; uniform sampler2D nu; varying vec3 d;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec3 v=normalize(d); float e=max(v.y,0.); vec3 c=mix(hor,topo,pow(min(1.,e*1.7),.62)); float s=max(dot(v,sol),0.);
 c+=solC*(pow(s,900.)*4.*(1.-noite)+pow(s,14.)*.22+pow(s,3.)*.08);
 if(noite>.2){ float m=smoothstep(.9985,.9989,dot(v,normalize(vec3(-.4,.55,-.6)))); c+=vec3(.95,.93,.82)*m*noite; vec2 g=floor(v.xz/(v.y+.35)*150.); c+=vec3(step(.9965,h(g)))*noite*.75*smoothstep(.05,.3,v.y)*(.6+.4*sin(tp*3.+g.x)); }
 if(v.y>.02){ vec2 p=v.xz/(v.y+.16); float n=texture2D(nu,p*.09+vec2(tp*.0014,0.)).b*.62+texture2D(nu,p*.23-vec2(tp*.002,.3)).b*.38; float k=smoothstep(.5-neve*.2,.68,n)*smoothstep(.02,.22,v.y); vec3 nc=mix(mix(vec3(1.),hor,.25),topo*.8+solC*.12,noite*.85); c=mix(c,nc*(1.-.22*smoothstep(.6,.85,n)),k*.82); }
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const LUZES = [[0, '#0b1238', '#28305f', '#a3b5ff', 1, '#8c98d4', 2.1, 1], [4.8, '#10173f', '#3a3a68', '#a3b5ff', .95, '#8c98d4', 2.1, 1], [6.1, '#4a6fb8', '#ffb98a', '#ffb27a', 1.8, '#d8c0d0', 1.9, .35], [7.6, '#3f8fe0', '#cfe9f7', '#fff0d8', 2.7, '#dbeaf7', 2.35, 0], [16.4, '#3c8ce0', '#cfe8f5', '#fff0d2', 2.7, '#dbeaf7', 2.35, 0], [17.7, '#5a6fc0', '#ffb070', '#ffb07a', 2.5, '#f0d4cc', 2.5, .25], [18.8, '#2b2f70', '#d0708a', '#ff9a80', 1.5, '#b0a4d4', 2.3, .75], [20, '#0d1540', '#2c3468', '#a3b5ff', 1, '#8c98d4', 2.1, 1], [24, '#0b1238', '#28305f', '#a3b5ff', 1, '#8c98d4', 2.1, 1]].map(l => l.map((v, i) => typeof v === 'string' ? new THREE.Color(v) : v));

/* ---------- a pista desce no horizonte e faz curva: vale para todo material ---------- */
const uCurva = { value: new THREE.Vector2(0, 0) }, uReta = { value: new THREE.Vector2(0, 0) }, curva = s => { s.uniforms.uCurva = s.shaderID === 'depth' || s.shaderID === 'distanceRGBA' ? uReta : uCurva; }; // a sombra é calculada no mundo reto
const CURVA_GL = 'float qz=max(0.,-mvPosition.z-90.); mvPosition.y-=qz*qz*uCurva.y; mvPosition.x+=qz*qz*uCurva.x;';
THREE.ShaderChunk.uv_pars_vertex += '\nuniform vec2 uCurva;'; THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position =', `{ ${CURVA_GL} }\ngl_Position =`);
THREE.Material.prototype.onBeforeCompile = curva;

const MAR_V = `varying vec3 w; varying float fz; uniform float tp,dz; uniform vec2 uCurva; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=vec3(p.x,p.y,p.z-dz); p.y+=1.6*sin(w.x*.02+tp*1.2)+1.4*sin(w.z*.026-tp*1.5); vec4 mvPosition=viewMatrix*p; fz=-mvPosition.z; ${CURVA_GL} gl_Position=projectionMatrix*mvPosition; }`;
const MAR_F = `uniform vec3 raso,fundo,hor,topo,solC,sol,cam,nev; uniform float tp,noite; uniform sampler2D nu; varying vec3 w; varying float fz;
void main(){ vec2 q=w.xz; vec2 a=texture2D(nu,q/560.+vec2(tp*.012,tp*.02)).xy-.5, b=texture2D(nu,q/170.+vec2(-tp*.03,tp*.02)).xy-.5; vec2 k=a+b; vec3 n=normalize(vec3(k.x,1.5+fz*.0016,k.y)); vec3 v=normalize(vec3(cam.x-w.x,cam.y-w.y,fz)); float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
 vec3 c=mix(raso,fundo,smoothstep(520.,1100.,abs(w.x))); c*=(1.-noite*.72); c=mix(c,mix(hor,topo,.4),fr*.8); vec3 r=reflect(-v,n); float s=max(dot(r,sol),0.); c+=solC*(pow(s,220.)*2.2+pow(s,28.)*.22);
 float e=smoothstep(.60,.78,texture2D(nu,q/240.+vec2(tp*.01,-tp*.012)).b); c=mix(c,vec3(1.)*(1.-noite*.6),e*.5); c=mix(c,nev,smoothstep(700.,3300.,fz)); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// pós-imagem: brilho das luzes, contraste e vinheta. Só no gráfico bonito
const TELA_V = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const Pos = {
  on: 0, faz() {
    const mk = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: TELA_V, fragmentShader: f, depthTest: false, depthWrite: false }); this.cam = new THREE.PerspectiveCamera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.c = new THREE.Scene(); this.c.add(this.q);
    this.a = mk('uniform sampler2D t; varying vec2 u; uniform vec2 p; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*p; c+=min(texture2D(t,u+o).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.95,1.7,l),1.); }', { t: { value: null }, p: { value: new THREE.Vector2() } });
    this.b = mk('uniform sampler2D t; varying vec2 u; uniform vec2 p; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316; c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, p: { value: new THREE.Vector2() } });
    this.f = mk(`uniform sampler2D t,b1,b2; uniform float vel,flash; varying vec2 u; void main(){ vec2 d=u-.5; vec3 c=texture2D(t,u).rgb; if(vel>.01){ vec2 g=d*vel*.022*smoothstep(.2,.62,length(d)); float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5); g*=.7+.6*j; c=(c+texture2D(t,u-g).rgb+texture2D(t,u-g*2.).rgb+texture2D(t,u-g*3.).rgb)*.25; } c+=texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.42; c*=1.-dot(d,d)*.42; float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.1); c+=flash; gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`, { t: { value: null }, b1: { value: null }, b2: { value: null }, vel: { value: 0 }, flash: { value: 0 } });
  },
  tam(w, h) { if (!this.on) return; if (!this.f) this.faz(); for (const k of ['r0', 'r1', 'r2', 'r3', 'r4']) if (this[k]) this[k].dispose(); const T = (d, o) => new THREE.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.r0 = T(1, { samples: 4, depthBuffer: true }); this.r1 = T(4); this.r2 = T(4); this.r3 = T(12); this.r4 = T(12); },
  passa(m, de, para, px, py) { const r = Motor.r; m.uniforms.t.value = de.texture; if (m.uniforms.p) m.uniforms.p.value.set(px, py); this.q.material = m; r.setRenderTarget(para); r.render(this.c, this.cam); },
  desenha(cena, cam) { const r = Motor.r; r.setRenderTarget(this.r0); r.render(cena, cam); const W = this.r0.width, H = this.r0.height; const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this.passa(this.a, this.r0, this.r1, 1 / W, 1 / H); const w = this.r1.width, h = this.r1.height; this.passa(this.b, this.r1, this.r2, 1 / w, 0); this.passa(this.b, this.r2, this.r1, 0, 1 / h); const x = this.r3.width, y = this.r3.height; this.passa(this.b, this.r1, this.r4, 1.200 / x, 0); this.passa(this.b, this.r4, this.r3, 0, 1.200 / y); const u = this.f.uniforms; u.b1.value = this.r1.texture; u.b2.value = this.r3.texture; this.passa(this.f, this.r0, null); r.shadowMap.autoUpdate = sm; }
};

const Motor = {
  tw: [], tm: [], tremT: 0, tremor: 0, esc: 1, amb0: null,
  init() {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); $('#game').appendChild(r.domElement); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; G.aniso = Math.min(8, r.capabilities.getMaxAnisotropy()); r.info.autoReset = false;
    r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); Save.put(); toast('O celular ficou sem memória de vídeo. Abrindo de novo...'); setTimeout(() => location.reload(), 1200); });
    const c = this.cena = new THREE.Scene(); G.sc = { cena: c }; this.cam = new THREE.PerspectiveCamera(60, 1, 4, 5200); c.fog = new THREE.Fog(0xcfe9f7, 900, 3300);
    this.sol = new THREE.DirectionalLight(0xffffff, 3); this.sol.castShadow = true; const s = this.sol.shadow; s.bias = -.0008; s.normalBias = 1.4; c.add(this.sol, this.sol.target); this.amb = new THREE.HemisphereLight(0xcfe4f5, 0xa89878, .6); c.add(this.amb);
    this.uC = { topo: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, solC: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 1, 0) }, noite: { value: 0 }, tp: { value: 0 }, nu: { value: TX.onda }, neve: { value: 0 } };
    this.ceu = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 14), new THREE.ShaderMaterial({ uniforms: this.uC, vertexShader: CEU_V, fragmentShader: CEU_F, side: THREE.BackSide, depthWrite: false })); this.ceu.frustumCulled = false; this.ceu.renderOrder = -10; c.add(this.ceu);
    const mg = new THREE.PlaneGeometry(5600, 3900, 60, 70); mg.rotateX(-Math.PI / 2); this.uM = { ...this.uC, raso: { value: new THREE.Color('#2fb9b4') }, fundo: { value: new THREE.Color('#0b5f8c') }, cam: { value: new THREE.Vector3() }, dz: { value: 0 }, uCurva, nev: { value: new THREE.Color() } }; this.mar = new THREE.Mesh(mg, new THREE.ShaderMaterial({ uniforms: this.uM, vertexShader: MAR_V, fragmentShader: MAR_F })); this.mar.position.set(0, -14, -1700); this.mar.frustumCulled = false; c.add(this.mar);
    this.atlas(); this.lA = new Lote(this.texF, 700, 0); this.lB = new Lote(this.texF, 200, 1); this.lA.mesh.material.vertexShader = this.lA.mesh.material.vertexShader.replace('void main(){', 'uniform vec2 uCurva; void main(){').replace('gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);', `vec4 mvPosition=viewMatrix*vec4(position,1.); ${CURVA_GL} gl_Position=projectionMatrix*mvPosition;`); this.lA.mesh.material.uniforms.uCurva = uCurva; c.add(this.lA.mesh, this.lB.mesh); this.panorama(); this.ambientes(); this.nivel(G.lowRes);
  },
  nivel(n) { G.lowRes = n; const s = this.sol.shadow, t = [2048, 1024, 512][n], R0 = [360, 300, 220][n]; this.sol.castShadow = n < 2; s.mapSize.set(t, t); if (s.map) { s.map.dispose(); s.map = null; } const k = s.camera; k.left = k.bottom = -R0; k.right = k.top = R0; k.near = 50; k.far = 2200; k.updateProjectionMatrix(); this.rs = R0; this.ts = t; Pos.on = n === 0 && !!this.r.capabilities.isWebGL2; for (const q in MT) { const m = MT[q]; if (!m.nm) continue; const v = n < 2 ? m.nm : null; if (m.normalMap !== v) { m.normalMap = v; m.needsUpdate = true; } } this.cam.far = [5200, 4600, 3600][n]; this.cena.fog.far = [3300, 2900, 2200][n]; this.cena.fog.near = [900, 700, 450][n]; this.tam(); },
  tam() { const w = innerWidth, h = innerHeight, D = Math.max(.5, Math.min(devicePixelRatio || 1, [2, 1.700, 1.200][G.lowRes], Math.sqrt([1.7e6, 1.25e6, .7e6][G.lowRes] / (w * h))) * this.esc); this.r.setPixelRatio(D); this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); Pos.tam(w * D | 0, h * D | 0); },
  atlas() { const cv = mkCanvas(1024, 1024), c = cv.getContext('2d'); let n = 0; const mk = (k, w, h, f) => { const s = 128 / Math.max(w, h) * .94, i = n % NCEL, j = n / NCEL | 0; if (j >= NCEL) return; n++; c.save(); c.beginPath(); c.rect(i * 128, j * 128, 128, 128); c.clip(); c.translate(i * 128 + 64 - w * s / 2, j * 128 + 64 - h * s / 2); c.scale(s, s); f(c, w, h); c.restore(); CEL[k] = [(i * 128 + 1) / 1024, 1 - (j * 128 + 127) / 1024, (i * 128 + 127) / 1024, 1 - (j * 128 + 1) / 1024]; }; figuras(mk); this.texF = textura(cv, 0, 0); this.texF.premultiplyAlpha = false; },
  // morros, prédios e nuvens baixas lá no fundo
  panorama() {
    const cv = mkCanvas(2048, 512), c = cv.getContext('2d'), r = seeded(9), n = fbm(256, 4, 31, 5); const serra = (y0, amp, col, f, off) => { c.beginPath(); c.moveTo(0, 512); for (let x = 0; x <= 2048; x += 4) c.lineTo(x, y0 - amp * f(x, off)); c.lineTo(2048, 512); c.closePath(); const g = c.createLinearGradient(0, y0 - amp, 0, 512); g.addColorStop(0, col); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fill(); }; const N = (x, o) => n[(o & 255) * 256 + ((x >> 3) & 255)], bico = (x, cx, w, h) => h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - cx) / w, 2.200)), .8);
    serra(430, 300, '#8f9fb8', (x, o) => .25 + N(x, o) * .5 + bico(x, 620, 110, .34) + bico(x, 1500, 170, .3), 20); serra(460, 260, '#6f8398', (x, o) => .1 + N(x * 2, o) * .5 + bico(x, 1180, 95, .62) + bico(x, 1330, 130, .22) + bico(x, 260, 150, .3), 90); c.globalAlpha = .95; for (let i = 0; i < 260; i++) { const x = r() * 2048, h = 14 + r() * r() * 80, w = 7 + r() * 16; c.fillStyle = shade('#8c9aaa', (r() - .4) * .35); c.fillRect(x, 470 - h, w, h + 42); } c.globalAlpha = 1;
    const t = textura(cv, 1); t.wrapT = THREE.ClampToEdgeWrapping; const R1 = 4100, g = new THREE.CylinderGeometry(R1, R1, 1150, 40, 1, true, Math.PI * .62, Math.PI * .76); this.pan = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...this.uC, t: { value: t } }, vertexShader: 'varying vec2 u; void main(){ u=uv; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `uniform sampler2D t; uniform vec3 hor,topo; uniform float noite; varying vec2 u; void main(){ vec4 q=texture2D(t,vec2(u.x*1.,u.y)); if(q.a<.02) discard; float l=q.r; vec3 c=mix(mix(hor,topo,.55)*(.52+l*.5),hor,smoothstep(.55,.05,u.y)*.85+.18); gl_FragColor=vec4(c,q.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` })); this.pan.position.set(0, 0, 0); g.translate(0, 330, 0); this.pan.frustumCulled = false; this.pan.renderOrder = -9; this.cena.add(this.pan);
  },
  // três ambientes para os reflexos: dia, fim de tarde e noite
  ambientes() { const pm = new THREE.PMREMGenerator(this.r), sc = new THREE.Scene(), bola = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), this.ceu.material), ch = new THREE.Mesh(new THREE.CircleGeometry(48, 20), new THREE.MeshBasicMaterial({ color: '#8d8578' })); ch.rotation.x = -Math.PI / 2; ch.position.y = -3; sc.add(bola, ch); this.env = [10, 17.7, 22].map(h => { G.hora = h; this.luz(0); ch.material.color.set(h > 20 ? '#1a1c30' : '#8d8578'); return pm.fromScene(sc, .02, .1, 100).texture; }); pm.dispose(); G.hora = 9.5; },
  luz(dt) {
    const u = this.uC; let i = 1; while (i < LUZES.length - 1 && LUZES[i][0] < G.hora) i++; const A = LUZES[i - 1], B = LUZES[i], t = clamp((G.hora - A[0]) / (B[0] - A[0]), 0, 1), S = this.sol, H = this.amb; u.topo.value.lerpColors(A[1], B[1], t); u.hor.value.lerpColors(A[2], B[2], t); u.solC.value.lerpColors(A[3], B[3], t); G.night = lerp(A[7], B[7], t); u.noite.value = G.night; u.tp.value = G.t; const tu = this.tunel || 0;
    S.color.copy(u.solC.value); S.intensity = lerp(A[4], B[4], t) * (1.250 + G.night * .7) * (1 - tu * .75); H.color.lerpColors(A[5], B[5], t); H.intensity = lerp(A[6], B[6], t) * (.42 + G.night * .42); H.groundColor.set('#c9ae8a').multiplyScalar(.45 + .4 * (1 - G.night)); this.cena.fog.color.copy(u.hor.value); if (this.uM) this.uM.nev.value.copy(u.hor.value);
    const h = G.hora, dia = h > 5.4 && h < 18.7, k = dia ? (h - 5.4) / 13.3 : .32, el = dia ? Math.max(.34, Math.sin(k * Math.PI) * 1.02) : .8, az = lerp(1.1, -1.1, k); const v = u.sol.value; v.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el) * .5 + .32).normalize();
    if (this.env) { const e = this.env[G.night > .55 ? 2 : h > 16.9 || h < 7 ? 1 : 0]; if (this.cena.environment !== e) this.cena.environment = e; } const q = this.rs * 2 / this.ts, cz = -this.rs * .55; S.target.position.set(0, 0, Math.round(cz / q) * q); S.position.copy(S.target.position).addScaledVector(v, 1100);
    MT.luz.color.setScalar(.75 + G.night * 2.400); MT.facho.opacity = G.night * .85; MT.facho.visible = G.night > .04; for (const k of ['jan0', 'jan1', 'jan2', 'vitrine', 'placa']) { const m = MT[k]; m.emissiveIntensity = k === 'placa' ? .12 + G.night * 1.250 : k === 'vitrine' ? .25 + G.night * 1.500 : G.night * 1.700; }
  },
  proj(x, y, z) { const v = _v.set(x, z, y).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, f: v.z < 1 && v.z > -1 }; },
  tempo(dt) { for (let i = this.tm.length - 1; i >= 0; i--) { const a = this.tm[i]; a.t -= dt * 1000; if (a.t <= 0) { this.tm.splice(i, 1); a.f(); } } for (let i = this.tw.length - 1; i >= 0; i--) { const a = this.tw[i]; a.t += dt * 1000; const q = Math.min(1, a.t / a.ms), k = a.e ? a.e(q) : 1 - Math.pow(1 - q, 3); for (const p in a.to) a.o[p] = lerp(a.de[p], a.to[p], k); if (q >= 1) { this.tw.splice(i, 1); if (a.fim) a.fim(); } } let j = 0; for (const f of Figs.l) if (!f.morta) Figs.l[j++] = f; Figs.l.length = j; },
  desenha() { const C = this.cam; C.updateMatrixWorld(); this.uM.cam.value.copy(C.position); const a = this._a = this._a || [], b = this._b = this._b || []; a.length = b.length = 0; for (const f of Figs.l) (f.top ? b : a).push(f); this.lA.monta(a, C); this.lB.monta(b, C); this.r.info.reset(); if (Pos.on && Pos.r0) Pos.desenha(this.cena, C); else { this.r.setRenderTarget(null); this.r.render(this.cena, C); } }
};
function tween(o, to, ms, fim, e) { const de = {}; for (const p in to) de[p] = o[p]; const a = { o, to, de, ms, t: 0, fim, e }; Motor.tw.push(a); return a; }
