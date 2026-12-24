// The speaker in the Sleep room, and the cat. Made in the browser, no files.
let ac, cur = null; const LEN = 12, TAU = Math.PI * 2;
const ctx = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.().catch(() => {}); return ac; };
// one ear: soft tones, the right ear 2.5 Hz higher. Everything fits into 12 seconds, so the loop has no seam.
export function make(rate, ear) { const n = LEN * rate, o = new Float32Array(n), d = ear * 2.5; for (let i = 0; i < n; i++) { const t = i / rate, u = t / LEN; o[i] = (.5 * Math.sin(TAU * (110 + d) * t) + .3 * Math.sin(TAU * (165 + d) * t) * (.7 + .3 * Math.sin(TAU * u)) + .24 * Math.sin(TAU * (220 + d) * t) * (.7 + .3 * Math.cos(TAU * u)) + .09 * Math.sin(TAU * (330 + d) * t) * (.5 + .5 * Math.sin(TAU * u * 2))) * .32; } return o; }
let buf;
export const humming = () => !!cur;
export function hum(on, t = 1.8) { try { const c = ctx(), n = c.currentTime;
  if (!on) { if (!cur) return; const {s, g} = cur; cur = null; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + t); s.stop(n + t + .1); return; }
  if (cur) return; if (!buf) { buf = c.createBuffer(2, LEN * c.sampleRate, c.sampleRate); for (const e of [0, 1]) buf.copyToChannel(make(c.sampleRate, e), e); }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = true; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.7, n + t); s.connect(g).connect(c.destination); s.start(); cur = {s, g}; } catch { } }
export const mute = m => { if (cur) cur.g.gain.setTargetAtTime(m ? 0 : .7, ac.currentTime, .2); };
export function purr() { try { const c = ctx(), n = Math.floor(c.sampleRate * 2.4), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; l += (Math.random() * 2 - 1 - l) * .06; const p = Math.max(0, Math.sin(t * TAU * 25)) ** 2; d[i] = l * p * (.55 + .45 * Math.sin(t * 5.2 - 1)) * Math.min(1, t * 5, (2.4 - t) * 3) * 2.2; } const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = .2; s.connect(g).connect(c.destination); s.start(); } catch { } }
