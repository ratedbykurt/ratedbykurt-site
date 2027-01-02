// The detailed buildings. The town opens with its light buildings, then the detailed ones arrive one by one, the nearest first.
// Close by you see every board, further away a simpler copy, and a device that can't keep up gets less by itself.
// If anything here fails, the light building simply stays. To look at the town without it: ?fine=0. To force a level: ?fine=1, 2 or 3.
import * as T from 'three';
const q = new URLSearchParams(location.search).get('fine'), FILE = {Sauna: 'sauna', Sleep: 'sleep', Recovery: 'recovery', Library: 'library', Massage: 'massage', 'Travel Agency': 'travel', 'Game House': 'gamehouse'};
const SKIN = ['wood', 'stone', 'plaster', 'metal', 'fabric', 'bark'];
// for each surface: [pattern, strength of the pattern, relief, roughness] and [metal, light by day, light at night, shine on a soft day]
const A = [[0, 1.3, .8, .68], [1, 1.1, .7, .8], [2, .9, .6, .9], [3, 1, .4, .5], [4, .9, .7, .95], [5, 1.3, 1, .92], [2, .25, .14, .32], [2, .5, .1, .6], [2, 0, 0, .12], [2, 0, .5, .06], [3, .5, .2, .32]];
const B = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [.55, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, .34, 1.5, 0], [.1, 0, 0, 0], [.5, 0, 0, 0]];

export function makeFine({r, sc, look3, leaves, places, turnScale = 1.15, low}) {
  if (q === '0' || !r.capabilities.isWebGL2 || typeof DecompressionStream === 'undefined') return null;
  const saving = navigator.connection?.saveData, weak = low && ((navigator.deviceMemory || 4) < 3 || (navigator.hardwareConcurrency || 4) < 4);
  let level = q ? Math.min(3, Math.max(1, +q || 1)) : saving || weak ? 1 : low ? 2 : 3, stopped = false; // 3: all detailed, 2: detailed close by, 1: the simpler copy everywhere
  const U = {fnT: {value: null}, fnA: {value: A.map(a => new T.Vector4(...a))}, fnB: {value: B.map(a => new T.Vector4(...a))}, fnG: {value: 0}, fxLx: look3.U.fxLx, fxLz: look3.U.fxLz, fxT: look3.U.fxT};
  const light = {}, houses = {}; // the light building that is there from the start
  for (const m of sc.children) if (m.userData.shop) (light[m.userData.shop] ??= []).push(m);

  const patch = (m, fade, rich) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U, {fnF: fade});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;attribute vec4 tint;varying vec4 fnC;varying vec2 fnUv;varying vec3 fnN,fnP;flat varying int fnK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfnC=tint;fnUv=uv;fnK=int(kind+.5);fnN=mat3(modelMatrix)*normal;fnP=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        precision highp sampler2DArray;uniform sampler2DArray fnT;uniform vec4 fnA[11],fnB[11];uniform float fnG,fnF,fxT;uniform vec3 fxLx,fxLz;varying vec4 fnC;varying vec2 fnUv;varying vec3 fnN,fnP;flat varying int fnK;vec4 fna,fnb;vec3 fnt;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(fnF<1.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fnF)discard;
        fna=fnA[fnK];fnb=fnB[fnK];vec2 fnu=fnUv;if(fnK==9)fnu+=vec2(fxT*.03,fxT*.02);
        fnt=texture(fnT,vec3(fnu,fna.x)).rgb;diffuseColor.rgb=pow(fnC.rgb,vec3(2.2))*max(.12,1.+(fnt.r-.5)*2.3*fna.y);`)
        .replace('#include <normal_fragment_maps>', `if(fna.z>0.){ vec3 p0=dFdx(-vViewPosition),p1=dFdy(-vViewPosition);vec2 u0=dFdx(fnUv),u1=dFdy(fnUv);vec3 a=cross(p1,normal),b=cross(normal,p0);vec3 t=a*u0.x+b*u1.x,o=a*u0.y+b*u1.y;float d=max(dot(t,t),dot(o,o));d=d==0.?0.:inversesqrt(d);vec2 h=(fnt.gb*2.-1.)*fna.z*1.5;normal=normalize(normal+t*d*h.x+o*d*h.y); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(fna.w+(.5-fnt.r)*.35*fna.y,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=fnb.x;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*mix(fnb.y,fnb.z,fnG);')
        .replace('#include <lights_fragment_maps>', rich ? '#ifdef USE_ENVMAP\nradiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);\n#endif' : '')
        .replace('#include <aomap_fragment>', `float fno=fnC.a;reflectedLight.indirectDiffuse=max(vec3(0.),reflectedLight.indirectDiffuse+BRDF_Lambert(diffuseColor.rgb)*(fxLx*fnN.x+fxLz*fnN.z))*fno;reflectedLight.directDiffuse*=mix(1.,fno,.35);${rich ? 'reflectedLight.indirectSpecular*=fno*fno;' : ''}`); };
    m.customProgramCacheKey = () => 'fine' + rich; return m; };
  const skin = fade => patch(level > 1 ? new T.MeshStandardMaterial({side: T.DoubleSide, envMap: sheen(), envMapIntensity: .8}) : new T.MeshLambertMaterial({side: T.DoubleSide}), fade, level > 1);

  // what polished things mirror: a soft picture of the sky
  let env = null; const sheen = () => { if (env) return env; const s = new T.Scene(), g = new T.SphereGeometry(5, 24, 16), c = new Float32Array(g.attributes.position.count * 3), up = new T.Color('#9DB8CE'), rim = new T.Color('#FFF0DC'), lo = new T.Color('#7d8060'), x = new T.Color(); for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i) / 5; x.copy(rim).lerp(y > 0 ? up : lo, Math.min(1, Math.abs(y) * 1.7)); x.toArray(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide, toneMapped: false}))); const p = new T.PMREMGenerator(r), e = r.toneMappingExposure; env = p.fromScene(s, .02).texture; r.toneMappingExposure = e; p.dispose(); return env; };

  // the six patterns go into one picture stack, so a whole house is a single thing to draw
  let skins = null; const pattern = () => skins ??= (async () => { const n = level > 2 ? 1024 : 512, rt = new T.WebGLArrayRenderTarget(n, n, SKIN.length, {depthBuffer: false}); Object.assign(rt.texture, {generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: low ? 2 : 8});
    const m = new T.ShaderMaterial({uniforms: {t: {value: null}}, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}', depthTest: false, depthWrite: false}), s = new T.Scene(), c = new T.Camera(), p = new T.Mesh(new T.PlaneGeometry(2, 2), m); p.frustumCulled = false; s.add(p);
    const all = await Promise.all(SKIN.map(k => new T.TextureLoader().loadAsync(new URL(`fine-${k}.webp`, import.meta.url).href))); for (let i = 0; i < all.length; i++) { all[i].generateMipmaps = true; m.uniforms.t.value = all[i]; const was = r.getRenderTarget(), a = r.shadowMap.needsUpdate; r.setRenderTarget(rt, i); r.render(s, c); r.setRenderTarget(was); r.shadowMap.needsUpdate = a; all[i].dispose(); await rest(); }
    m.dispose(); p.geometry.dispose(); U.fnT.value = rt.texture; })();
  const rest = () => new Promise(f => setTimeout(f, 30));

  // numbers back into a shape
  async function shape(file) {
    const {parts, data} = await import(`./fine-${file}.js`), raw = Uint8Array.from(atob(data), c => c.charCodeAt(0)), D = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), out = {}; let p = 0;
    for (const {n, v, t, lo, hi} of parts) { const g = new T.BufferGeometry(), two = (w, k, f) => { for (let j = 0; j < w; j++) { const a = p, b = p + k; let s = 0; for (let i = 0; i < k; i++) { s = s + D[a + i] + D[b + i] * 256 & 65535; f(i, j, s); } p += 2 * k; } }, one = (w, f, step = 1) => { for (let j = 0; j < w; j++) { let s = 0; for (let i = 0; i < v; i++) { s = step ? s + D[p + i] & 255 : D[p + i]; f(i, j, s); } p += v; } };
      const P = new Float32Array(v * 3), N = new Float32Array(v * 3), O = new Float32Array(v * 2), W = new Float32Array(v * 2), C = new Uint8Array(v * 4), F = new Uint8Array(v), I = v > 65535 ? new Uint32Array(t * 3) : new Uint16Array(t * 3);
      two(3, v, (i, j, s) => P[i * 3 + j] = lo[j] + s / 65535 * (hi[j] - lo[j])); one(2, (i, j, s) => O[i * 2 + j] = (s > 127 ? s - 256 : s) / 127); two(2, v, (i, j, s) => W[i * 2 + j] = s / 1024); one(3, (i, j, s) => C[i * 4 + j] = s); one(1, (i, j, s) => C[i * 4 + 3] = s); one(1, (i, j, s) => F[i] = s, 0);
      for (let i = 0; i < v; i++) { let x = O[i * 2], y = O[i * 2 + 1], z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(a)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
      let last = 0; for (let i = 0, k = t * 3; i < k; i++) { const z = D[p + i] + D[p + k + i] * 256; last += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = last; } p += t * 6;
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(W, 2)); g.setAttribute('tint', new T.BufferAttribute(C, 4, true)); g.setAttribute('kind', new T.BufferAttribute(F, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); out[n] = g; }
    return out; }

  const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.visible = false; return o; };
  async function build(n) { const h = houses[n] = {fade: {value: 0}, t: 0}; await pattern(); const far = await shape(FILE[n] + '-lo'); await rest(); const near = level > 1 ? await shape(FILE[n]) : null; if (stopped) return;
    h.m = skin(h.fade); const [x, z, a] = places[n]; h.far = mesh(far.body, h.m); if (near) h.near = mesh(near.body, h.m); for (const o of [h.far, h.near]) if (o) { o.position.set(x, 0, z); o.rotation.y = a; o.scale.setScalar(turnScale); sc.add(o); }
    const door = leaves[n], g = (near || far).leaf; if (door && g) { h.old = door.children.filter(o => !o.userData.deco); h.leaf = mesh(g, h.m); door.add(h.leaf); }
    await r.compileAsync(sc, cam, sc).catch(() => {}); h.ok = true; }

  const at = (n, p) => Math.hypot(places[n][0] - p.x, places[n][1] - p.z); let busy = false, cam = null, wait = 0, tries = 0, slow = 0, frames = 0;
  const less = () => { level--; for (const n in houses) { const h = houses[n]; if (level < 2 && h.m && h.near) { h.near.visible = false; } } };
  return {get level() { return level; }, houses,
    // called before every frame of the town
    step(dt, p, c, glow, wide) { cam = c; U.fnG.value = glow; wait += dt; const hi = look3.U.fxHi; hi.value += ((level > 2 ? 1 : 0) - hi.value) * Math.min(1, dt * 2);
      if (!busy && !stopped && wait > .4) { const next = Object.keys(FILE).filter(n => !houses[n] && light[n]).sort((a, b) => at(a, p) - at(b, p))[0]; if (next) { busy = true; build(next).catch(e => { console.warn('detail not loaded:', next, e.message); if (++tries > 2) stopped = true; }).finally(() => { busy = false; wait = 0; }); } }
      for (const n in houses) { const h = houses[n]; if (!h.ok) continue; if (h.fade.value < 1) { h.fade.value = Math.min(1, h.fade.value + dt * 1.6); if (h.leaf) h.leaf.visible = true; if (h.fade.value === 1) { light[n].forEach(o => o.visible = false); h.old?.forEach(o => o.visible = false); } }
        const d = at(n, p), close = h.near && level > 1 && (level > 2 ? !wide || !low : !wide && d < (h.near.visible ? 15 : 13)); h.far.visible = !close; if (h.near) h.near.visible = !!close; } },
    // a slow device: first fewer boards, only then a less sharp picture (fx.js)
    pace(ms) { if (q || document.hidden || ms > 250 || level < 2 || !Object.values(houses).some(h => h.ok)) return true; frames++; if (ms > 27) slow++; if (frames < 80) return slow < 20; const bad = slow > 46; frames = slow = 0; if (bad) less(); return !bad; }};
}
