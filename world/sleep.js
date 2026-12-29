// What happens when you walk up to something in the Sleep room.
import {hooks} from './shops.js';
import {TIPS} from './data.js';
import {hum, humming, mute, purr} from './sleep-sound.js';
const off = () => ['Music off', KL('Music off')].includes(document.querySelector('[data-music]').textContent);
const speaker = live => { const on = !humming(); if (on && off()) hooks.music(); hooks.quiet(on); hum(on); live.play = on; };
hooks.hush = live => { if (humming()) { hum(false); hooks.quiet(false); } live.play = false; };
document.addEventListener('click', e => { if (e.target.closest('[data-music]')) mute(off()); });
export const spot = (k, live) => k === 'speaker' ? (live?.play ? ['Sleep frequency', 'Playing now. The piano is waiting.', 'Back to the piano', () => speaker(live)] : ['The speaker', 'A deep, soft hum instead of the piano. Nicest with headphones.', 'Play sleep frequency', () => speaker(live)])
  : k === 'bed' ? ['The bed', live?.slept == null ? 'Cool, big and freshly made. One night takes a few seconds.' : `Your last night: ${live.slept} out of 10.`, 'Go to sleep', () => hooks.night()]
  : k === 'lamp' ? (live?.want.light ? ['The floor lamp', 'Bright as noon. Nobody sleeps next to that.', 'Switch it off', () => live.want.light = 0] : ['The floor lamp', 'Off. Now it feels like night.', 'Switch it on', () => live.want.light = 1])
  : k === 'cat' ? ['The cat', 'Asleep since this morning. She lives here.', 'Pet her', () => { purr(); live.purr = 2.6; }]
  : k === 'curtain' ? (live?.want.curtain ? [...TIPS.curtain, 'Open them', () => live.want.curtain = 0] : ['The window', 'Lovely moon. But I like it dark at night.', 'Close the curtains', () => live.want.curtain = 1]) : TIPS[k];
