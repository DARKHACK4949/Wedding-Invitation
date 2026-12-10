import './styles/main.css';
import { root } from './modules/env.js';
import { initTextures } from './modules/textures.js';
import { runPreloader, initEnvelope, heroIntro } from './modules/intro.js';
import { initReveals, initScratch, initCountdown, initSweet } from './modules/sections.js';
import { initRsvp } from './modules/rsvp.js';

initTextures();

// three.js is split into its own chunk and fetched while the splash plays,
// so the first paint on a phone only waits for the light code.
const lakeReady = import('./modules/lake.js').then((m) => m.initLake()).catch(() => null);

initEnvelope(() => {
  heroIntro(() => lakeReady.then((lake) => lake && lake.welcome()));
});
runPreloader();

initReveals();
initScratch();
initCountdown();
initSweet();
initRsvp();

// The finale's lanterns load only when the guest is approaching the end.
const fin = document.getElementById('fin');
const io = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  import('./modules/finale.js').then((m) => m.initFinale()).catch(() => {});
}, { rootMargin: '900px 0px' });
io.observe(fin);

root.classList.add('ready');
