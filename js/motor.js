// Motor 3D: tela, luz, céu, mar, câmera, figuras (partículas e ícones), animações por tempo.
const NIVEL_MAR = -5;
// altura visual do chão: a areia desce para dentro do mar; o resto da cidade é plano
function altura(x, y) {
  if (x > 7500 || y < 3950) return x > 5950 && y > 3700 ? -40 : 0;
  if (x > 5950) return y > 3700 ? -40 : 0;
  const c = coast(x), a = y < c - 34 ? 0 : Math.max(-40, -(y - c + 34) * .13); if (y < 4600) return a;
  const d = Math.sqrt(((x - ISLAND.x) / ISLAND.rx) ** 2 + ((y - ISLAND.y) / ISLAND.ry) ** 2); return Math.max(a, d < .9 ? Math.min(5, (.9 - d) * 26) : Math.max(-40, -(d - .9) * 62));
}
const noDeck = (x, y) => { for (const d of DECKS) if (x > d[0] - 4 && x < d[0] + d[2] + 4 && y > d[1] - 4 && y < d[1] + d[3] + 4) return true; return false; };
// altura do pé de quem está em (x, y, z)
const telhado = (x, y, z) => { for (const s of solidsNear(x, y, 9)) if (s.b && (s.b.style === 'casa' || s.b.style === 'igreja') && Math.abs(z - s.h) < 9) return z - 9 + 27 * clamp(1 - Math.abs(y - s.y - s.d / 2) / (s.d / 2 + 9), 0, 1); return z; };
function pisoVis(x, y, z = 0) { if (z > 30) return telhado(x, y, z); if (x > 7500) return z; if (noDeck(x, y)) return z; const a = altura(x, y); return z + (a < NIVEL_MAR ? NIVEL_MAR : a); }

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
const MAR_V = `varying vec3 w; varying vec2 inc; uniform float tp; uniform vec3 cam;
float costa(float x){ return x>=5950.?3700.:4080.+60.*sin(x/520.)+25.*sin(x/170.); }
void main(){ vec4 p=vec4(position.x+cam.x,position.y,max(position.z+cam.z,3680.),1.); p.y=${NIVEL_MAR}.; vec2 il=(p.xz-vec2(2700.,4960.))/vec2(460.,250.); float d=min(p.z-costa(p.x),(length(il)-1.)*310.), A=smoothstep(20.,420.,d)*3.4*(p.x>5950.&&p.z<4300.?.4:1.);
 float a=p.x*.012+p.z*.004+tp*1.1, b=p.z*.021-tp*1.5+p.x*.006; p.y+=A*(sin(a)+.6*sin(b)); inc=-A*vec2(.012*cos(a)+.0036*cos(b),.004*cos(a)+.0126*cos(b)); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`;
// a mesma onda, para barcos e nadadores
function ondaMar(x, y) { const d = Math.min(y - coast(x), (Math.hypot((x - 2700) / 460, (y - 4960) / 250) - 1) * 310), q = clamp((d - 20) / 400, 0, 1), A = q * q * (3 - 2 * q) * 3.400 * (x > 5950 && y < 4300 ? .4 : 1), t = G.t; return A * (Math.sin(x * .012 + y * .004 + t * 1.100) + .6 * Math.sin(y * .021 - t * 1.500 + x * .006)); }
const MAR_F = `uniform vec3 raso,fundo,hor,topo,solC,sol,cam; uniform float tp,noite,fa,fb; uniform sampler2D nu; varying vec3 w; varying vec2 inc;
float costa(float x){ return x>=5950.?3700.:4080.+60.*sin(x/520.)+25.*sin(x/170.); }
void main(){ vec2 q=w.xz; vec2 a=texture2D(nu,q/520.+vec2(tp*.012,tp*.02)).xy-.5, b=texture2D(nu,q/190.+vec2(-tp*.03,tp*.018)).xy-.5; float dist=length(cam-w); vec3 n=normalize(vec3((a+b).x+inc.x*3.,2.2+dist*.0012,(a+b).y+inc.y*3.)); vec3 v=normalize(cam-w);
 float dc=w.z-costa(w.x); vec2 il=(w.xz-vec2(2700.,4960.))/vec2(460.,250.); float di=(length(il)-1.)*310.; float d=x_min(dc,di);
 float porto=step(5950.,w.x); float fu=smoothstep(0.,300.,d); vec3 c=mix(raso,fundo,max(fu,porto*.8)); float fr=pow(1.-max(dot(n,v),0.),4.); c=mix(c,mix(hor,topo,.35),fr*.65); vec3 r=reflect(-v,n); c+=solC*pow(max(dot(r,sol),0.),160.)*1.6; c+=vec3(.35)*pow(max(dot(r,sol),0.),24.)*solC*.35;
 float al=mix(.42,.96,smoothstep(-6.,95.,d)); al=max(al,porto*.95); float t2=texture2D(nu,q/110.+tp*.01).b;
 if(porto<.5){ float f=0.; for(int i=0;i<3;i++){ float ph=fract(tp*.11+float(i)/3.); float o=115.-ph*122.+sin(q.x*.021+float(i)*2.)*8.+sin(q.x*.05+tp)*3.; float l=abs(d-o); f+=smoothstep(9.+5.*ph,1.,l+t2*7.)*sin(ph*3.1416); } f+=smoothstep(12.,0.,abs(d-2.-sin(tp*.7+q.x*.01)*4.)+t2*7.)*.8; f=min(f,1.); c=mix(c,vec3(1.)*(1.-noite*.6),f*.9); al=max(al,f*.95); }
 if(d>60.){ float cr=smoothstep(1.6,4.6,w.y+5.)*smoothstep(.5,.64,texture2D(nu,q/170.+vec2(tp*.015,-tp*.01)).b); c=mix(c,vec3(1.)*(1.-noite*.65),cr*.6*(1.-smoothstep(500.,1700.,dist))); }
 float fo=smoothstep(fa,fb,dist); c=mix(c,hor,fo); gl_FragColor=vec4(c,max(al,fo));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`.replace(/x_min/g, 'min');
// hora, topo, horizonte, sol, força do sol, ambiente, noite
const LUZES = [[0, '#0b1238', '#28305f', '#a3b5ff', 1, '#8c98d4', 2.1, 1], [4.8, '#10173f', '#3a3a68', '#a3b5ff', .95, '#8c98d4', 2.1, 1], [6.1, '#4a6fb8', '#ffb98a', '#ffb27a', 1.8, '#d8c0d0', 1.9, .35], [7.6, '#3f8fe0', '#cfe9f7', '#fff0d8', 2.7, '#dbeaf7', 2.35, 0], [16.4, '#3c8ce0', '#cfe8f5', '#fff0d2', 2.7, '#dbeaf7', 2.35, 0], [17.7, '#5a6fc0', '#ffb070', '#ffb07a', 2.5, '#f0d4cc', 2.5, .25], [18.8, '#2b2f70', '#d0708a', '#ff9a80', 1.5, '#b0a4d4', 2.3, .75], [20, '#0d1540', '#2c3468', '#a3b5ff', 1, '#8c98d4', 2.1, 1], [24, '#0b1238', '#28305f', '#a3b5ff', 1, '#8c98d4', 2.1, 1]].map(l => l.map((v, i) => typeof v === 'string' ? new THREE.Color(v) : v));

const Motor = {
  tw: [], tm: [], yaw: 0, pit: .3, dist: 220, tremor: 0, tremT: 0, arr: 0, alvo: null,
  init() {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); $('#game').appendChild(r.domElement); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; G.aniso = Math.min(4, r.capabilities.getMaxAnisotropy()); r.info.autoReset = false;
    r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G.on) Save.put(); toast('O celular ficou sem memória de vídeo. Recarregando...'); setTimeout(() => location.reload(), 1200); });
    const c = this.cena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, 5, 6200); c.fog = new THREE.Fog(0xcfe9f7, 1300, 4600);
    this.sol = new THREE.DirectionalLight(0xffffff, 3); this.sol.castShadow = true; const s = this.sol.shadow; s.bias = -.0012; s.normalBias = 1.2; c.add(this.sol, this.sol.target); this.amb = new THREE.HemisphereLight(0xcfe4f5, 0xa89878, 1.5); c.add(this.amb); this.sombra(1024, 460);
    criaTexturas(); this.atlas();
    this.uC = { topo: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, solC: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 1, 0) }, noite: { value: 0 }, tp: { value: 0 }, nu: { value: TX.onda }, neve: { value: 0 } };
    this.ceu = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 14), new THREE.ShaderMaterial({ uniforms: this.uC, vertexShader: CEU_V, fragmentShader: CEU_F, side: THREE.BackSide, depthWrite: false })); this.ceu.frustumCulled = false; this.ceu.renderOrder = -10; c.add(this.ceu);
    this.uM = { ...this.uC, raso: { value: new THREE.Color('#58d2c8') }, fundo: { value: new THREE.Color('#0d6f9c') }, cam: { value: new THREE.Vector3() }, fa: { value: 1300 }, fb: { value: 4600 } }; const mg = new THREE.PlaneGeometry(2, 2, 72, 72); mg.rotateX(-Math.PI / 2); { const q = mg.attributes.position, e = v => Math.sign(v) * (Math.abs(v) * 1100 + Math.pow(Math.abs(v), 5) * 9900); for (let i = 0; i < q.count; i++) { q.setX(i, e(q.getX(i))); q.setZ(i, e(q.getZ(i))); } } this.mar = new THREE.Mesh(mg, new THREE.ShaderMaterial({ uniforms: this.uM, vertexShader: MAR_V, fragmentShader: MAR_F, transparent: true })); this.mar.frustumCulled = false; this.mar.renderOrder = 2; c.add(this.mar);
    this.lA = new Lote(this.texF, 600, 0); this.lB = new Lote(this.texF, 360, 1); c.add(this.lA.mesh, this.lB.mesh); this.tam();
  },
  sombra(t, r) { const s = this.sol.shadow; s.mapSize.set(t, t); if (s.map) { s.map.dispose(); s.map = null; } const k = s.camera; k.left = k.bottom = -r; k.right = k.top = r; k.near = 50; k.far = 2400; k.updateProjectionMatrix(); this.rs = r; this.ts = t; },
  tam() { const w = innerWidth, h = innerHeight, D = Math.min(devicePixelRatio || 1, [2, 1.5, 1.1][G.lowRes], Math.sqrt([1.9e6, 1.15e6, .75e6][G.lowRes] / (w * h))) * Desemp.esc; G.dpr = 1; this.r.setPixelRatio(Math.max(.5, D)); this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.fov = w < h ? 66 : 50; this.cam.updateProjectionMatrix(); },
  // atlas de figuras
  atlas() {
    const cv = mkCanvas(1024, 1024), c = cv.getContext('2d'); let n = 0; const mk = (k, w, h, f) => { const s = 128 / Math.max(w, h) * .94, i = n % NCEL, j = n / NCEL | 0; n++; c.save(); c.beginPath(); c.rect(i * 128, j * 128, 128, 128); c.clip(); c.translate(i * 128 + 64 - w * s / 2, j * 128 + 64 - h * s / 2); c.scale(s, s); f(c, w, h); c.restore(); CEL[k] = [(i * 128 + 1) / 1024, 1 - (j * 128 + 127) / 1024, (i * 128 + 127) / 1024, 1 - (j * 128 + 1) / 1024]; };
    figuras(mk); this.texF = textura(cv, 0, 0); this.texF.premultiplyAlpha = false;
  },
  luz(dt) {
    const u = this.uC, P = G.p, dentro = P && P.x > 7600; let i = 1; while (i < LUZES.length - 1 && LUZES[i][0] < G.hora) i++; const A = LUZES[i - 1], B = LUZES[i], t = clamp((G.hora - A[0]) / (B[0] - A[0]), 0, 1), S = this.sol, H = this.amb;
    u.topo.value.lerpColors(A[1], B[1], t); u.hor.value.lerpColors(A[2], B[2], t); u.solC.value.lerpColors(A[3], B[3], t); G.night = dentro ? 0 : lerp(A[7], B[7], t); u.noite.value = G.night; u.tp.value = G.t; const nv = u.neve.value = lerp(u.neve.value, G.neve ? 1 : 0, Math.min(1, dt)); if (nv > .01) { u.topo.value.lerp(_c.set('#8fa6c4').multiplyScalar(1 - G.night * .7), nv * .8); u.hor.value.lerp(_c.set('#dce6f0').multiplyScalar(1 - G.night * .7), nv * .7); }
    S.color.copy(u.solC.value); S.intensity = lerp(A[4], B[4], t) * (1 - nv * .5); H.color.lerpColors(A[5], B[5], t); H.intensity = lerp(A[6], B[6], t); H.groundColor.set('#d8c4a4').multiplyScalar(.55 + .45 * (1 - G.night)); this.cena.fog.color.copy(u.hor.value);
    const h = G.hora, dia = h > 5.4 && h < 18.7, k = dia ? (h - 5.4) / 13.3 : .32, el = dia ? Math.max(.3, Math.sin(k * Math.PI) * 1.08) : .8, az = lerp(1.15, -1.15, k); const v = u.sol.value; v.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * .75).normalize();
    Clima.luz(u, S, H, this.cena.fog);
    if (dentro) { S.color.set('#fff2dc'); S.intensity = 2; H.color.set('#fff6ea'); H.intensity = 2.1; v.set(.35, .85, .45).normalize(); }
    const c = this.foco || (this.foco = new THREE.Vector3()), q = this.rs * 2 / this.ts; S.target.position.set(Math.round(c.x / q) * q, 0, Math.round(c.z / q) * q); S.position.copy(S.target.position).addScaledVector(v, 1300);
  },
  // câmera em terceira pessoa. yaw 0 olha para o norte; o joystick gira junto
  camera(dt) {
    const P = G.p, v = P.veh, dentro = P.x > 7600, C = this.cam, ret = C.aspect < 1, sp = v ? Math.abs(v.v) : Math.hypot(P.vx, P.vy), snap = G.snap; this.arr -= dt;
    let d, pit, alto; if (dentro) { this.yaw = 0; d = ret ? 560 : 430; pit = .72; alto = 30; }
    else { const br = !v && Luta.quente > 0 && !dentro; d = (ret ? 168 : 138) + (br ? 26 : 0) + sp * (v ? .14 : .085) + (v ? v.V.L * .55 : 0) + (P.mode === 'swing' || P.z > 90 ? 70 : 0) + (P.per3 || 0) * .7; if (this.arr <= 0 && (sp > 60 || snap)) this.pitM = undefined; pit = this.pitM === undefined ? (P.z > 150 ? .34 : br ? .33 : .245) : this.pitM; alto = v ? 27 : 29; if (G.fogos > 0 && sp < 40 && this.pitM === undefined) { pit = .05; d *= 1.300; alto += 24; } if (G.fala) d *= .74; if (G.view > 0) { d = 420; pit = .2; alto = 90; }
      if (this.arr <= 0) { let dir = null, f = 0; if (v && Math.abs(v.v) > 50) { dir = v.a + (v.v < 0 && G.I.m < .2 ? Math.PI : 0); f = v.v > 0 ? 2.4 : 0; } else if (!v && sp > 60 && G.I.m > .15) { dir = Math.atan2(P.vy, P.vx); f = P.mode === 'swing' ? 1.7 : br ? .55 : 1.15; } if (dir !== null && f) { const e = angDiff(this.yaw, dir + Math.PI / 2); this.yaw += Math.sin(clamp(e, -Math.PI, Math.PI)) * f * dt * (Math.abs(e) > 2.6 ? .3 : 1); } } }
    this.yaw = ((this.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; this.pit = snap ? pit : lerp(this.pit, pit, Math.min(1, dt * 4)); this.dist = snap ? d : lerp(this.dist, d, Math.min(1, dt * 3));
    const Y = v ? pisoVis(v.x, v.y) : P.yv === undefined ? P.z : P.yv, f = this.foco || (this.foco = new THREE.Vector3()), k = snap ? 1 : 1 - Math.exp(-dt * (v ? 16 : 13)), ky = snap ? 1 : 1 - Math.exp(-dt * 7); let tx = P.x, tz = P.y; if (dentro) { const r = salaDe(P.x); if (r) { tx = lerp(P.x, r.x + r.w / 2, ret ? .35 : .6); tz = lerp(P.y, r.y + r.h / 2, .55); } } f.x += (tx - f.x) * k; f.z += (tz - f.z) * k; f.y += (Y + alto + (P.per3 || 0) * .6 - f.y) * ky; if (snap) f.set(tx, Y + alto, tz);
    const st = Math.sin(this.yaw), ct = Math.cos(this.yaw), pt = Math.min(1.150, this.pit + (this.sobe || 0)), cp = Math.cos(pt), dx = -st * cp, dz = ct * cp, dy = Math.sin(pt); let L = this.dist; if (!dentro) L = this.raio(f.x, f.y, f.z, dx, dy, dz, L);
    // parede atrás: a câmera sobe para mostrar o personagem e procura o lado livre
    { const ap = dentro ? 0 : clamp(1 - L * cp / (this.dist * Math.cos(this.pit)), 0, 1), q = clamp((ap - .3) * 1.300, 0, .75); this.sobe = snap ? q : lerp(this.sobe || 0, q, Math.min(1, dt * 3.500)); if (ap > .35 && this.arr <= 0 && sp > 30 && !v) { const o = [-.6, .6].map(e => this.raio(f.x, f.y, f.z, -Math.sin(this.yaw + e) * cp, dy, Math.cos(this.yaw + e) * cp, this.dist)); if (Math.max(...o) > L * 1.400 && Math.abs(o[0] - o[1]) > 12) this.yaw += (o[1] > o[0] ? 1 : -1) * dt * 1.100; } } this.L = snap || !this.L ? L : L < this.L ? lerp(this.L, L, Math.min(1, dt * 18)) : lerp(this.L, L, Math.min(1, dt * 3.5)); L = this.L;
    let X = f.x + dx * L, Yc = Math.max(altura(f.x + dx * L, f.z + dz * L) + 10, f.y + dy * L), Z = f.z + dz * L; if (Yc < 9) Yc = 9; let mx = f.x, my = f.y + 5, mz = f.z; const Im = Impacto; if (Im.w && Im.alvo) { const o = Im.alvo, w = Im.w, a = w * .55, z = w * .3; mx = lerp(mx, o.x, a); mz = lerp(mz, o.y, a); my = lerp(my, pisoVis(o.x, o.y) + o.z * .5 + 20, a * .8); X = lerp(X, mx, z); Yc = lerp(Yc, my, z); Z = lerp(Z, mz, z); } if (Im.q > .01) { X += Im.kx * .8; Z += Im.kz * .8; mx += Im.kx * .35; mz += Im.kz * .35; } if (this.tremT > 0) { this.tremT -= dt; const q = this.tremor * 1400; X += (Math.random() - .5) * q; Yc += (Math.random() - .5) * q; } C.position.set(X, Yc, Z); C.lookAt(mx, my, mz); if (Im.q > .01) C.rotateZ(Im.q * Im.calmo * .022 * (Im.kx > 0 ? 1 : -1)); C.updateMatrixWorld(); G.cx = P.x; G.cy = P.y; this.uM.cam.value.copy(C.position); if (Cid.uJ) { const q = _v.set(f.x, f.y, f.z).project(C); Cid.uJ.value.set((q.x + 1) / 2 * this.r.domElement.width, (q.y + 1) / 2 * this.r.domElement.height, L, this.r.domElement.height); }
    const fv = (ret ? 66 : 50) + clamp((sp - 260) * .022, 0, 11); if (Math.abs(C.fov - fv) > .1) { C.fov = lerp(C.fov, fv, Math.min(1, dt * 4)); C.updateProjectionMatrix(); }
  },
  // aproxima a câmera quando um prédio fica no caminho
  raio(x, y, z, dx, dy, dz, L) { let m = L; const B = solidsNear(x + dx * L / 2, z + dz * L / 2, L / 2 + 30); for (const s of B) { if (s.pole || s.h < 40 || s.h > 900) continue; let t0 = 0, t1 = m; const e = 9, ax = [[x, dx, s.x - e, s.x + s.w + e], [y, dy, -99, s.h + 6], [z, dz, s.y - e, s.y + s.d + e]]; let ok = 1; for (const [o, d, a, b] of ax) { if (Math.abs(d) < 1e-5) { if (o < a || o > b) { ok = 0; break; } continue; } let p = (a - o) / d, q = (b - o) / d; if (p > q) [p, q] = [q, p]; if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) { ok = 0; break; } } if (ok && t0 > 0) m = Math.min(m, Math.max(38, t0 - 4)); else if (ok) m = Math.min(m, 56); } return m; },
  proj(x, y, z) { const v = _v.set(x, z, y).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, f: v.z < 1 && v.z > -1, d: v.z }; },
  // dá para ver este ponto? usado para nascer gente fora da tela
  ve(x, y, m = 60) { const C = this.cam.position, dx = x - C.x, dy = y - C.z, st = Math.sin(this.yaw), ct = -Math.cos(this.yaw), f = dx * st + dy * ct, l = Math.abs(-dx * ct + dy * st); return f > -m && l < f * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect + m; },
  tempo(dt) {
    for (let i = this.tm.length - 1; i >= 0; i--) { const a = this.tm[i]; a.t -= dt * 1000; if (a.t <= 0) { this.tm.splice(i, 1); a.f(); } }
    for (let i = this.tw.length - 1; i >= 0; i--) { const a = this.tw[i]; a.t += dt * 1000; const q = Math.min(1, a.t / a.ms), k = a.e ? a.e(q) : 1 - Math.pow(1 - q, 3); for (const p in a.to) a.o[p] = lerp(a.de[p], a.to[p], k); if (q >= 1) { this.tw.splice(i, 1); if (a.fim) a.fim(); } }
    let j = 0; for (const f of Figs.l) if (!f.morta) Figs.l[j++] = f; Figs.l.length = j;
  },
  desenha() { const C = this.cam; if (!this._a) { this._a = []; this._b = []; } this._a.length = this._b.length = 0; for (const f of Figs.l) (f.top ? this._b : this._a).push(f); this.lA.monta(this._a, C); this.lB.monta(this._b, C); const d = G.p && G.on && G.p.x > 7600; this.ceu.visible = !d; this.mar.visible = !d && (C.position.z > 1500 || this.titulo); const lg = (G.lowRes > 1 ? .5 : G.lowRes ? .75 : 1) * (1 - .4 * Clima.k); this.cena.fog.near = d ? 9e3 : 1300 * lg; this.cena.fog.far = d ? 1e4 : 4600 * lg; this.uM.fa.value = 1300 * lg; this.uM.fb.value = 4600 * lg; this.r.info.reset(); const sm = this.r.shadowMap; if (G.lowRes === 1) { sm.autoUpdate = false; if ((this.ns = (this.ns || 0) + 1) % 2 === 0 || G.snap) sm.needsUpdate = true; } else sm.autoUpdate = true; Neon.upd(); this.r.setClearColor(d ? 0x17151f : 0xcfe9f7); this.r.render(this.cena, C); }
};
const tween = (o, to, ms, fim, e) => { const de = {}; for (const k in to) de[k] = o[k]; Motor.tw.push({ o, to, de, ms, fim, e, t: 0 }); };
const QUICA = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
const salaDe = x => Object.values(ROOMS).find(r => x > r.x - 60 && x < r.x + r.w + 60);
