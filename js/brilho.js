// Materiais: reflexo do céu em lataria e vidro, relevo de parede, chão molhado e néon.
const Brilho = { ch: { value: 0 }, q: { value: 1 }, u: null, neon: null, halo: null,
  // todos os materiais dividem os mesmos valores do céu
  poe(s) { const u = Motor.uC; Object.assign(s.uniforms, { bT: u.topo, bH: u.hor, bS: u.solC, bD: u.sol, bN: u.noite, bP: u.tp, bNu: u.nu, bC: this.ch, bQ: this.q }); }
};
const CEU_R = `
uniform vec3 bT,bH,bS,bD; uniform float bN,bP,bC,bQ; uniform sampler2D bNu;
float bh1(float n){ return fract(sin(n*12.717)*4375.85); }
vec3 ceuR(vec3 r){ vec3 c=mix(bH,bT,smoothstep(0.,.75,r.y));
 if(bQ>.5){ float a=atan(r.x,r.z)*8., i=floor(a), h=.07+.3*bh1(i+3.); float p=smoothstep(h+.012,h-.012,r.y); vec3 k=mix(bH*.5,vec3(.035,.035,.07),bN); k+=bN*step(.62,bh1(i*7.+floor(r.y*46.)*3.+floor(fract(a)*5.)*19.))*vec3(1.,.66,.3)*.7; c=mix(c,k,p*.85); }
 c=mix(c,vec3(.16,.15,.14)*(bH+.15),smoothstep(.02,-.08,r.y)); float s=max(dot(r,bD),0.); c+=bS*(pow(s,420.)*5.+pow(s,30.)*.3)*(1.-bN*.75)*(1.-bC); return c; }
`;
const refl = 'inverseTransformDirection(reflect(-normalize(vViewPosition),nr),viewMatrix)';
// lataria: verniz com reflexo mais forte de raspão
function lataria(m) { m.onBeforeCompile = s => { Brilho.poe(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CEU_R).replace('#include <opaque_fragment>', `vec3 nr=normal; float nv=max(dot(normalize(vViewPosition),nr),0.); float esc=1.-smoothstep(.0,.12,dot(diffuseColor.rgb,vec3(.333))); float fr=.09+.1*esc+.62*pow(1.-nv,3.5); outgoingLight=mix(outgoingLight,ceuR(${refl}),fr);\n#include <opaque_fragment>`); }; return m; }
// janelas: só o vidro (o que é azulado na textura) reflete; cada vão um pouco torto
function vidraca(m, f) { m.onBeforeCompile = s => { Brilho.poe(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CEU_R).replace('#include <opaque_fragment>', `float vd=smoothstep(.03,.12,sampledDiffuseColor.b-sampledDiffuseColor.r); if(vd>.01){ vec2 cl=floor(vMapUv*4.); vec3 nr=normalize(normal+(vec3(bh1(cl.x+cl.y*5.),bh1(cl.x*3.+cl.y),.5)-.5)*.07); float nv=max(dot(normalize(vViewPosition),nr),0.); float fr=(${f}+.6*pow(1.-nv,3.))*vd; outgoingLight=mix(outgoingLight,ceuR(${refl}),fr*(1.-bN*.45)); }\n#include <opaque_fragment>`); }; return m; }
// chão: escurece, junta poça e reflete o céu enquanto chove
function molhado(m) { m.onBeforeCompile = s => { Brilho.poe(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;').replace('#include <project_vertex>', '#include <project_vertex>\nvPm=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;\n' + CEU_R).replace('#include <map_fragment>', `#include <map_fragment>
 float po=0.; if(bC>.01){ vec2 q=vPm.xz; float n=texture2D(bNu,q/640.).b*.62+texture2D(bNu,q/150.).b*.38; po=smoothstep(.6-.09*bC,.66-.09*bC,n)*(1.-smoothstep(.1,.22,diffuseColor.r-diffuseColor.b)*.85)*min(1.,bC*1.6); diffuseColor.rgb*=mix(1.,mix(.62,.4,po),bC); }`)
  .replace('#include <opaque_fragment>', `if(bC>.01){ vec3 v=normalize(cameraPosition-vPm), nn=vec3(0.,1.,0.); float ds=length(cameraPosition-vPm); if(bQ>.5&&ds<520.){ for(int k=0;k<2;k++){ vec2 g=vPm.xz/(k==0?15.:23.)+float(k)*.37, id=floor(g), f=fract(g)-.5; float t=fract(bP*(k==0?1.5:1.1)+bh1(id.x*1.7+id.y*7.3)), d=length(f)+.001, w=smoothstep(.07,0.,abs(d-t*.46))*(1.-t); nn.xz+=f/d*w*.32*bC; } nn=normalize(nn); } float nv=max(dot(v,nn),0.); outgoingLight=mix(outgoingLight,ceuR(reflect(-v,nn)),(.05+.8*pow(1.-nv,3.))*(po*.92+.2*bC)); }\n#include <opaque_fragment>`); }; return m; }
// relevo nas paredes só no gráfico bonito
const RELEVO = { reboco: .9, concreto: 1.4, tijolo: 3, telha: 3.5, madeira: 2, pedra: 3, palha: 2.5, tronco: 3 };
function relevo(liga) { for (const k in Cid.mats) { const m = Cid.mats[k], n = k.replace('~', ''); if (!RELEVO[n]) continue; const t = liga ? TX[n] : null; if (m.bumpMap !== t) { m.bumpMap = t; m.bumpScale = RELEVO[n]; m.needsUpdate = true; } } }

/* ---------- néon: tubos e halos da cidade inteira em duas malhas ---------- */
const NEON = ['#ff3d8b', '#22d3ee', '#ffb020', '#8b5cff', '#4ade80', '#ff5a36'];
const Neon = {
  t: new Malha(), h: new Malha(),
  // tubo reto encostado numa parede sul (z fixo), com halo em volta
  tubo(x0, y0, x1, y1, z, cor, g = 1.100, r = 15) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); this.t.geo(prim('box'), mat4(cx, cy, z + 1.500, 0, 0, a, L + g, g * 2, g * 2), cor); this.h.geo(prim('plano'), mat4(cx, cy, z + 2.700, 0, 0, a, L + r * 2, r * 2, 1), cor, [0, 0, 1, 1]); },
  quadro(x0, y0, x1, y1, z, cor) { this.tubo(x0, y0, x1, y0, z, cor); this.tubo(x0, y1, x1, y1, z, cor); this.tubo(x0, y0, x0, y1, z, cor); this.tubo(x1, y0, x1, y1, z, cor); },
  // luz derramada na calçada
  chao(x, z, w, d, cor) { this.h.geo(prim('plano'), mat4(x, .95, z, -Math.PI / 2, 0, 0, w, d, 1), cor, [0, 0, 1, 1]); },
  fim() { const tx = textura(tela(128, 64, (c, w, h) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.min(1, Math.min(x, w - 1 - x) / 26), v = 1 - Math.abs(y - h / 2 + .5) / (h / 2), k = 255 * Math.pow(v, 2.200) * u * u * (3 - 2 * u), i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }), 0); this.mt = new THREE.MeshBasicMaterial({ vertexColors: true }); this.mh = new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); this.a = new THREE.Mesh(this.t.fim(), this.mt); this.b = new THREE.Mesh(this.h.fim(), this.mh); this.b.renderOrder = 9; for (const m of [this.a, this.b]) { m.matrixAutoUpdate = false; Motor.cena.add(m); } this.t = this.h = null; },
  upd() { if (!this.mt) return; const n = G.p && G.p.x > 7600 ? 0 : Math.max(G.night, Brilho.ch.value * .55); this.mt.color.setScalar(.5 + n * 2.200); this.b.visible = n > .08; this.mh.opacity = n * (.86 + .05 * Math.sin(G.t * 31)); }
};
