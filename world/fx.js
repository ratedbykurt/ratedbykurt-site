// How the town looks: sky light, color grade, contact shade, surface grain, water, steam and lantern light.
// Everything here runs inside the normal drawing of the town. There is no extra full-screen pass, so it stays light on a phone.
// The rooms keep their own look: view(false) switches all of it off while you are inside one.
import * as T from 'three';
const V3 = (...a) => new T.Vector3(...a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), SPAN = 64, RES = 512;

// ---------- color grade, inside the material shaders: soft highlights, a little more color and depth
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 CustomToneMapping( vec3 c ) {
  if ( toneMappingExposure < 0. ) return c;
  c *= toneMappingExposure;
  float l = dot( c, vec3( .2126, .7152, .0722 ) );
  c = max( vec3( 0. ), mix( vec3( l ), c, 1.09 ) );
  c = mix( c, c * c * ( 3. - 2. * min( c, vec3( 1. ) ) ), .16 );
  c *= mix( vec3( .97, .99, 1.04 ), vec3( 1.012, 1., .985 ), smoothstep( .05, .75, l ) );
  vec3 h = max( c - .72, vec3( 0. ) );
  return min( c, vec3( .72 ) ) + .28 * ( 1. - exp( -h / .28 ) );
}`);

// ---------- surface grain: one small tiling texture for every material
const noise = (() => {
  const n = 256, d = new Uint8Array(n * n * 4); let q = 77; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const layer = cells => { const g = Array.from({length: cells * cells}, R), s = t => t * t * (3 - 2 * t); return (x, y) => { const X = x / n * cells, Y = y / n * cells, i = X | 0, j = Y | 0, a = s(X - i), b = s(Y - j), G = (p, r) => g[(r % cells) * cells + p % cells]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; }; };
  const [a, b, c, e] = [8, 24, 64, 128].map(layer);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d[i] = 255 * (.4 * b(x, y) + .35 * c(x, y) + .25 * e(x, y)); d[i + 1] = 255 * (.65 * a(x, y) + .35 * b(x, y)); }
  const at = (x, y) => d[((y + n) % n * n + (x + n) % n) * 4] * .5 + d[((y + n) % n * n + (x + n) % n) * 4 + 1] * .5; // slope of the pattern, for the relief
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d[i + 2] = clamp(128 + (at(x + 1, y) - at(x - 1, y)) * 2, 0, 255); d[i + 3] = clamp(128 + (at(x, y + 1) - at(x, y - 1)) * 2, 0, 255); }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
const U = {fxN: {value: noise}, fxH: {value: blank}, fxOn: {value: 1}, fxT: {value: 0}, fxEnv: {value: null}, fxSun: {value: V3(0, 1, 0)}, fxSunC: {value: new T.Color()}, fxLx: {value: V3()}, fxLz: {value: V3()}, fxHi: {value: 0}, fxFall: {value: new T.Vector2(0, 99)}}; // fxHi: 1 on a strong device, see fine.js
const STRONG = !matchMedia('(pointer:coarse)').matches;

// [size of the pattern across, along, color strength, relief]
const KIND = {wood: [.55, .07, .26, .25], stone: [.2, .2, .12, .3], leaf: [.5, .5, .3, .75], bloom: [.5, .5, .1, .5], grass: [.13, .13, .17, .12], wall: [.2, .2, .07, .15], roof: [.3, .3, .13, .3]};
const OF = {};
const of = (k, s) => s.split(' ').forEach(c => OF['#' + c] = KIND[k]);
of('wood', 'A98B6D 8F6F5A B98658 CDA072 C9A27E D3A878 C08E5F B57F55 C98F62 BE8357 D29B70 8C5C3C 70482E DDB088 D9B58C BE966B B07A4F D9AC84 A97B57 8C4B33 CDB48C 5B4A3E');
of('stone', 'E6DCCD D9D0C3 C9BFAF EFE6DA F3EBDF CFC4B3 BFB3A1 D9CFC0 B3A794 E7DAC8 EADFCF A79B8A EFE2CB F3EBDC D9C3A0 E9DCC8 6F6A64 8B857E A9A29A');
of('leaf', '93A07F 74825F 9DAA88 8A9A6C 8A9A5B A3AF8D A3B36B 93A46C 8FA07A A9BC8C 98AE80 84926F');
of('bloom', 'EFC3D2 F7DCE5 F9E6EC');
of('grass', 'BFC8A6 A8B48E');
of('wall', 'F3E3B8 F0E1C4 E2A183');
of('roof', '5D6790 6E7C5B B5573C 4E8C93 A9553B BC6547');
const WATER = {'#8FC4C0': 1, '#DCEBE8': -1};

const VERT = 'varying vec3 fxP,fxW,fxNo;\n', FRAG = `varying vec3 fxP,fxW,fxNo;uniform sampler2D fxN,fxH;uniform vec4 fxK;uniform float fxOn,fxT;uniform vec3 fxLx,fxLz;
float fxAO(){ vec2 h=texture2D(fxH,fxW.xz/${SPAN}.+.5).rg*5.5-1.3; return 1.-fxOn*(.30*clamp((h.r-fxW.y)*1.1,0.,1.)+.20*clamp((h.g-fxW.y)*.5,0.,1.)); }`;
const vert = s => s.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\nfxP=position;fxNo=normal;fxW=(modelMatrix*vec4(position,1.)).xyz;');
export function tex(m, c, o = {}) {
  if (o.e || o.a) return m;
  const wet = WATER[c];
  if (wet) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, {fxN: U.fxN, fxH: U.fxH, fxOn: U.fxOn, fxT: U.fxT, fxEnv: U.fxEnv, fxSun: U.fxSun, fxSunC: U.fxSunC, fxHi: U.fxHi, fxK: {value: new T.Vector4(0, 0, 0, wet)}}); s.vertexShader = vert(s.vertexShader);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG + 'uniform samplerCube fxEnv;uniform vec3 fxSun,fxSunC;uniform float fxHi;').replace('#include <aomap_fragment>', 'float fxa=fxAO();reflectedLight.indirectDiffuse*=fxa;')
        .replace('#include <envmap_fragment>', `if(fxOn>0.){ if(fxK.w<0.){ float t=fxT*.012,d=length(fxW.xz*vec2(.86,1.)); float a=texture2D(fxN,fxW.xz*vec2(.012,.03)+vec2(t*.5,t)).g+texture2D(fxN,fxW.zx*vec2(.027,.011)-vec2(t,t*.3)).g; float shore=1.-smoothstep(26.,33.+a*3.,d);
          vec3 deep=outgoingLight*vec3(.66,.87,.93),pale=outgoingLight*vec3(.90,1.,1.); outgoingLight=mix(deep,pale,clamp(shore*.75+smoothstep(.98,1.2,a)*.35,0.,1.)); outgoingLight+=outgoingLight*smoothstep(.03,.0,abs(a-1.08))*.10; } else {
          vec2 q=fxW.xz*.11; float t=fxT*.018; vec2 r=texture2D(fxN,q+vec2(t,t*.6)).rg+texture2D(fxN,q*1.7-vec2(t*.8,-t)).rg-1.;
          vec3 n=normalize(vec3(r.x*.34,1.,r.y*.34)),e=normalize(cameraPosition-fxW),R=reflect(-e,n); R.y=abs(R.y); float f=.10+.90*pow(1.-max(dot(e,n),0.),4.);
          outgoingLight=mix(outgoingLight*(1.+r.y*.22),textureCube(fxEnv,vec3(-R.x,R.yz)).rgb,clamp(f*(2.1+fxHi*.5)*fxK.w,0.,.62+fxHi*.1)); outgoingLight+=fxSunC*(pow(max(dot(R,fxSun),0.),90.)*.5+fxHi*pow(max(dot(R,fxSun),0.),420.)*1.3)*fxK.w; } }\n#include <envmap_fragment>`); };
    m.customProgramCacheKey = () => 'fx-water'; return m; }
  const k = KIND[o.k] || OF[c] || [.3, .3, 0, 0], damp = STRONG && k === KIND.stone; // stone near the pond and the waterfall is wet
  m.onBeforeCompile = s => { Object.assign(s.uniforms, {fxN: U.fxN, fxH: U.fxH, fxOn: U.fxOn, fxT: U.fxT, fxLx: U.fxLx, fxLz: U.fxLz, fxK: {value: new T.Vector4(...k)}}); if (damp) Object.assign(s.uniforms, {fxEnv: U.fxEnv, fxSun: U.fxSun, fxSunC: U.fxSunC, fxHi: U.fxHi, fxFall: U.fxFall}); s.vertexShader = vert(s.vertexShader);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG + (damp ? 'uniform samplerCube fxEnv;uniform vec3 fxSun,fxSunC;uniform float fxHi;uniform vec2 fxFall;float fxwet=0.;' : ''))
      .replace('#include <envmap_fragment>', damp ? `if(fxwet>.01){ vec3 e=normalize(cameraPosition-fxW),n=normalize(vec3(fxd.x*.22,1.,fxd.z*.22)),R=reflect(-e,n); float f=.06+.94*pow(1.-max(dot(e,n),0.),4.);
        outgoingLight=mix(outgoingLight,textureCube(fxEnv,vec3(-R.x,abs(R.y),R.z)).rgb,clamp(f*1.5,0.,.5)*fxwet); outgoingLight+=fxSunC*pow(max(dot(R,fxSun),0.),60.)*.3*fxwet*fxa; }\n#include <envmap_fragment>` : '#include <envmap_fragment>')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fxd=vec3(0.);
        if(fxK.z*fxOn>0.){ vec3 w=fxNo*fxNo;w*=w;w*=w;w/=w.x+w.y+w.z; vec3 dx=dFdx(fxP),dy=dFdy(fxP); vec2 s=fxK.xy; float g=0.; // flat faces, so most of the screen, read the pattern only once
          if(w.y>.03){ vec4 a=textureGrad(fxN,fxP.xz*s.yx,dx.xz*s.yx,dy.xz*s.yx)*w.y; g+=a.r*.6+a.g*.4; fxd.xz+=a.ba-.502*w.y; }
          if(w.x>.03){ vec4 a=textureGrad(fxN,fxP.zy*s,dx.zy*s,dy.zy*s)*w.x; g+=a.r*.6+a.g*.4; fxd.zy+=a.ba-.502*w.x; }
          if(w.z>.03){ vec4 a=textureGrad(fxN,fxP.xy*s,dx.xy*s,dy.xy*s)*w.z; g+=a.r*.6+a.g*.4; fxd.xy+=a.ba-.502*w.z; }
          diffuseColor.rgb*=1.+(g-.5)*2.*fxK.z; fxd*=2.; }${damp ? `
        if(fxHi*fxOn>0.&&fxNo.y>.6){ float a=length(fxW.xz),b=length((fxW.xz-fxFall)*vec2(.72,1.)),p=texture2D(fxN,fxW.xz*.09).g; fxwet=max(1.-smoothstep(2.6,4.6,a),1.-smoothstep(2.4,4.6,b)); fxwet=fxHi*fxOn*smoothstep(.3,.75,fxwet*(.55+p*.8)); diffuseColor.rgb*=1.-fxwet*vec3(.15,.12,.09); }` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(fxK.w*fxOn>0.)normal=normalize(normal-(viewMatrix*vec4(fxd*fxK.w,0.)).xyz);`)
      .replace('#include <aomap_fragment>', 'float fxa=fxAO();reflectedLight.indirectDiffuse=max(vec3(0.),reflectedLight.indirectDiffuse+fxOn*BRDF_Lambert(diffuseColor.rgb)*(fxLx*fxNo.x+fxLz*fxNo.z))*fxa;reflectedLight.directDiffuse*=mix(1.,fxa,.45);'); };
  m.customProgramCacheKey = () => damp ? 'fx-damp' : 'fx-solid'; return m;
}

// ---------- the sky as light: a painted sky turned into light from every side, and into the reflections in the water
const skyAt = (d, s, out) => { // color of the sky in one direction
  const y = d.y, sunny = Math.max(0, d.dot(s.dir)); out.copy(y > 0 ? s.up : s.low); if (y > 0) out.lerp(s.rim, (1 - y) ** 3 * .8); else out.lerp(s.rim, (1 + y) ** 6 * .5); return out.add(s.halo.clone().multiplyScalar(sunny ** 5)); };
function cloudSky() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const dome = new T.Mesh(new T.SphereGeometry(120, 24, 16), new T.MeshBasicMaterial({map: t, side: T.BackSide, toneMapped: false, depthWrite: false, fog: false})); dome.visible = false;
  dome.userData.paint = (top, rim, glow) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(.5, rim); g.addColorStop(1, rim); x.fillStyle = g; x.fillRect(0, 0, 512, 256); let q = 5; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
    if (glow > .5) { x.fillStyle = '#fff'; for (let i = 0; i < 160; i++) x.fillRect(R() * 512, R() * 120, 1.4, 1.4); } else for (let i = 0; i < 26; i++) { const X = R() * 512, Y = 20 + R() * 85, w = 26 + R() * 50; for (let k = 0; k < 7; k++) { const a = X + (R() - .5) * w, b = Y + (R() - .5) * 13, r = 7 + R() * 13, h = x.createRadialGradient(a, b, 0, a, b, r); h.addColorStop(0, '#ffffff88'); h.addColorStop(1, '#ffffff00'); x.fillStyle = h; x.fillRect(a - r, b - r, r * 2, r * 2); } } t.needsUpdate = true; };
  return dome; }

export function makeLook({r, sc, sun, hemi, sunDir, calm, low}) {
  r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1;
  const probe = new T.LightProbe(), up = V3(0, 1, 0), dn = V3(0, -1, 0), si = V3(1, 0, 0), fr = V3(0, 0, 1), I = V3(), J = V3(); // only used to add the sky up, not as a lamp
  const dome = cloudSky(); sc.add(dome);
  const rt = new T.WebGLCubeRenderTarget(low ? 96 : 160, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter}), eye = new T.CubeCamera(.3, 200, rt); eye.position.set(0, .7, 3.1); U.fxEnv.value = rt.texture; sc.add(eye);
  const S = {up: new T.Color(), low: new T.Color(), rim: new T.Color(), halo: new T.Color(), dir: V3()}, dirs = []; for (let i = 0; i < 200; i++) { const y = 1 - (i + .5) / 100, a = i * 2.39996, q = Math.sqrt(1 - y * y); dirs.push(V3(Math.cos(a) * q, y, Math.sin(a) * q)); }
  const parts = [], hide = []; let seen = null, stamp = -1;

  // light from every side, from the same colors sky.js picked for this hour
  function light(glow) {
    S.up.copy(hemi.color); S.low.copy(hemi.groundColor).multiplyScalar(.9); S.dir.copy(sunDir); S.rim.set(glow > .5 ? '#7C86B8' : '#FFF1DC'); S.halo.copy(sun.color).multiplyScalar(glow > .5 ? .25 : .8);
    const sh = probe.sh.coefficients, b = [], c = new T.Color(); sh.forEach(v => v.set(0, 0, 0)); for (const d of dirs) { skyAt(d, S, c); T.SphericalHarmonics3.getBasisAt(d, b); for (let k = 0; k < 9; k++) { sh[k].x += c.r * b[k]; sh[k].y += c.g * b[k]; sh[k].z += c.b * b[k]; } } probe.sh.scale(4 * Math.PI / dirs.length);
    const all = hemi.intensity, at = (n, o) => probe.sh.getIrradianceAt(n, o).multiplyScalar(1 / Math.PI), mix = (c, v) => c.lerp(new T.Color(v.x, v.y, v.z), .64);
    mix(hemi.color, at(up, I)); mix(hemi.groundColor, at(dn, I)); // from above and below in the sky lamp, from the sides in the materials
    U.fxLx.value.copy(at(si, I)).sub(at(si.clone().negate(), J)).multiplyScalar(.32 * all); U.fxLz.value.copy(at(fr, I)).sub(at(fr.clone().negate(), J)).multiplyScalar(.32 * all);
    U.fxSun.value.copy(sunDir); U.fxSunC.value.copy(sun.color).multiplyScalar(glow > .5 ? .35 : 1);
    parts.forEach(p => p.light?.(glow));
    if (stamp < 0 || Math.abs(glow - stamp) > .2 || (glow !== stamp && (glow === 0 || glow === 1))) { stamp = glow; seen = glow; } }
  // the water's picture of the town: taken once, and again when day turns into night
  function mirror() { if (seen == null) return; const g = seen; seen = null; dome.userData.paint(g > .5 ? '#2F3D6B' : '#8DBBD6', g > .5 ? '#6E7DB0' : '#F6EBDD', g); const off = hide.filter(o => o.visible); off.forEach(o => o.visible = false); dome.visible = true; const e = r.toneMappingExposure, a = r.shadowMap.autoUpdate; eye.update(r, sc); r.shadowMap.autoUpdate = a; r.toneMappingExposure = e; dome.visible = false; off.forEach(o => o.visible = true); }

  // contact shade: look at the town once from straight above, remember how high things are, and blur that
  function ground(root) {
    const t = new T.WebGLRenderTarget(RES, RES), top = new T.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 1, 60); top.position.set(0, 40, 0); top.up.set(0, 0, -1); top.lookAt(0, 0, 0);
    const m = new T.ShaderMaterial({vertexShader: 'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float h;void main(){float v=clamp((h+2.)*16.,0.,255.);gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}', side: T.DoubleSide});
    const s = new T.Scene(), px = new Uint8Array(RES * RES * 4), was = r.shadowMap.autoUpdate, cl = r.getClearColor(new T.Color()), ca = r.getClearAlpha(); s.overrideMaterial = m; const put = root.filter(o => o.isMesh); put.forEach(o => s.add(o)); r.shadowMap.autoUpdate = false; r.setRenderTarget(t); r.setClearColor(0x0c0000, 1); r.clear(); r.render(s, top); r.readRenderTargetPixels(t, 0, 0, RES, RES, px); r.setRenderTarget(null); r.setClearColor(cl, ca); r.shadowMap.autoUpdate = was; put.forEach(o => sc.add(o)); t.dispose(); m.dispose();
    let h = new Float32Array(RES * RES); for (let i = 0; i < h.length; i++) h[i] = Math.min(4.2, (px[i * 4] + px[i * 4 + 1] / 255) / 16 - 2);
    const blur = (src, k) => { let a = src; for (let p = 0; p < 4; p++) { const b = new Float32Array(a.length), sx = p % 2 ? RES : 1, sy = p % 2 ? 1 : RES; for (let j = 0; j < RES; j++) { let v = 0; for (let i = -k; i <= k; i++) v += a[j * sy + clamp(i, 0, RES - 1) * sx]; for (let i = 0; i < RES; i++) { b[j * sy + i * sx] = v / (2 * k + 1); v += a[j * sy + Math.min(RES - 1, i + k + 1) * sx] - a[j * sy + Math.max(0, i - k) * sx]; } } a = b; } return a; };
    const a = blur(h, 2), b = blur(h, 9), d = new Uint8Array(RES * RES * 4), H = v => clamp((v + 1.3) / 5.5, 0, 1) * 255; // rows run the other way round in the picture from above
    for (let y = 0; y < RES; y++) for (let x = 0; x < RES; x++) { const i = (RES - 1 - y) * RES + x, o = (y * RES + x) * 4; d[o] = H(a[i]); d[o + 1] = H(b[i]); }
    const q = new T.DataTexture(d, RES, RES); q.magFilter = q.minFilter = T.LinearFilter; q.needsUpdate = true; U.fxH.value = q; }

  // steam and mist: soft puffs that move on the graphics chip. from: [x, y, z, spread, height, size, how many, strength]
  function steam(from) {
    const n = from.reduce((s, f) => s + f[6], 0), p = new Float32Array(n * 3), a = new Float32Array(n * 4), b = new Float32Array(n * 2); let i = 0;
    for (const [x, y, z, w, h, s, c, k] of from) for (let j = 0; j < c; j++, i++) { const q = j * 2.4, d = Math.sqrt((j + .5) / c) * w; p.set([x + Math.cos(q) * d, y, z + Math.sin(q) * d * .6], i * 3); a.set([j / c, h, s, k], i * 4); b.set([q, .11 + (j * 37 % 10) / 160], i * 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 4)); g.setAttribute('b', new T.BufferAttribute(b, 2));
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {t: U.fxT, n: U.fxN, px: {value: 1}, c: {value: new T.Color('#fff')}},
      vertexShader: 'attribute vec4 a;attribute vec2 b;uniform float t,px;varying float o,s;void main(){float k=fract(a.x+t*b.y);vec3 p=position;p.y+=k*a.y;p.x+=sin(b.x+t*.5+k*3.)*.22*k*a.y*.4+k*k*a.y*.16;p.z+=cos(b.x+k*2.)*.1*k;o=a.w*smoothstep(0.,.18,k)*(1.-k)*(1.-k*.4);s=b.x;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(220.,a.z*(.55+k*1.1)*px/-v.z);}',
      fragmentShader: 'uniform sampler2D n;uniform vec3 c;uniform float t;varying float o,s;void main(){vec2 q=gl_PointCoord-.5;float d=1.-smoothstep(.08,.5,length(q));float w=texture2D(n,q*.28+vec2(s,t*.02)).g;gl_FragColor=vec4(c,o*d*(.45+w*.9));\n#include <colorspace_fragment>\n}'});
    const q = new T.Points(g, m); q.frustumCulled = false; q.renderOrder = 3; sc.add(q); hide.push(q); q.onBeforeRender = (R, S, cam) => { m.uniforms.px.value = R.domElement.height * cam.projectionMatrix.elements[5]; };
    parts.push({light: k => m.uniforms.c.value.set('#ffffff').lerp(new T.Color('#9AA6D6'), k * .8)}); return q; }

  // light that falls from the lanterns after dark. at: [x, height, z, radius on the ground]
  function beams(at) {
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {k: {value: 0}},
      vertexShader: 'varying float y;varying vec3 n,e;void main(){y=position.y+1.;vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*normal;e=-w.xyz;gl_Position=projectionMatrix*w;}',
      fragmentShader: 'uniform float k;varying float y;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.66,.3),k*.55*f*f*y*y);\n#include <colorspace_fragment>\n}'});
    const g = new T.CylinderGeometry(.16, 1, 1, low ? 14 : 24, 1, true).translate(0, -.5, 0), q = new T.InstancedMesh(g, m, at.length), o = new T.Object3D(); at.forEach(([x, h, z, R], i) => { o.position.set(x, h, z); o.scale.set(R, h - .1, R); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; q.renderOrder = 2; sc.add(q); hide.push(q);
    parts.push({light: k => { q.visible = k > .02; m.uniforms.k.value = k; }}); }

  // soft beams of sun between the trees by day, on strong devices. at: [x, z, width]
  function rays(at) {
    const m = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {k: {value: 0}, t: U.fxT},
      vertexShader: 'uniform float t;varying float y,s;varying vec3 n,e;void main(){y=position.y;s=.7+.3*sin(t*.35+instanceMatrix[3].x);vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z);e=-w.xyz;gl_Position=projectionMatrix*w;}',
      fragmentShader: 'uniform float k;varying float y,s;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.9,.68),k*s*.15*f*f*f*smoothstep(0.,.25,y)*(1.-smoothstep(.45,1.,y)));\n#include <colorspace_fragment>\n}'});
    const q = new T.InstancedMesh(new T.CylinderGeometry(.55, 1, 1, 20, 1, true).translate(0, .5, 0), m, at.length), o = new T.Object3D(); o.quaternion.setFromUnitVectors(up, sunDir); at.forEach(([x, z, w], i) => { o.position.set(x, 0, z); o.scale.set(w, 9, w); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; q.renderOrder = 2; q.visible = false; sc.add(q); hide.push(q);
    let day = 0; parts.push({light: k => { day = 1 - k; }}); sunny = () => { const k = day * U.fxHi.value; q.visible = k > .02; m.uniforms.k.value = k; }; }
  let sunny = null;

  // if a phone still can't keep up, draw a little less sharp. It never goes back up, so it can't flicker
  const steps = [low ? 1.5 : 1.75, 1.25, 1].filter((q, i) => !i || q < devicePixelRatio); let lvl = 0, slow = 0, n = 0;
  const pace = ms => { if (document.hidden || ms > 250) return; n++; slow += ms > 27 ? 1 : 0; if (n >= 90) { if (slow > 54 && lvl < steps.length - 1) { r.setPixelRatio(Math.min(devicePixelRatio, steps[++lvl])); look.resized?.(); } n = slow = 0; } };
  let odd = 0, last = null;
  const look = {light, mirror, ground, steam, beams, rays, pace, U, get level() { return lvl; },
    step(dt) { if (!calm) U.fxT.value += dt; sunny?.(); },
    // before every frame. On touch screens the shadows are redrawn every second frame, which saves more than all of the above costs
    view(town, scene) { U.fxOn.value = town ? 1 : 0; r.toneMappingExposure = town ? 1.05 : -1; r.shadowMap.autoUpdate = false; odd ^= 1; if (!low || odd || last !== scene) r.shadowMap.needsUpdate = true; last = scene; if (town && seen != null) mirror(); }};
  return look;
}
