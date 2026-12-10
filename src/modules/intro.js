import { gsap, ScrollTrigger, SplitText, $, root, RM, wait, haptic } from './env.js';
import { FX } from './fx.js';

/* ---------------- splash ---------------- */
export function runPreloader() {
  const img = $('#heroImg');
  const imgReady = new Promise((r) => {
    if (img.complete) r();
    else { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }
  });
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const bar = $('#bar');
  const prog = { v: 0 };
  const setBar = (v) => { bar.style.transform = `scaleX(${v})`; };

  if (!RM) {
    const pm = '#pmono';
    gsap.set('#pre .nm,#pre .dt,#pre .bar', { autoAlpha: 0 });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(`${pm} .fo,${pm} .fi`, { drawSVG: '50% 50%', duration: 1.6, ease: 'power2.inOut', stagger: 0.15 }, 0)
      .from(`${pm} .fd`, { autoAlpha: 0, y: -6, duration: 0.6 }, 1)
      .from(`${pm} .fl path`, { drawSVG: 0, duration: 0.9, ease: 'power2.inOut' }, 1.1)
      .from(`${pm} .mA`, { autoAlpha: 0, x: 12, filter: 'blur(6px)', duration: 1.1 }, 0.7)
      .from(`${pm} .mP`, { autoAlpha: 0, x: -12, filter: 'blur(6px)', duration: 1.1 }, 0.85)
      .from(`${pm} .hb`, { autoAlpha: 0, scaleX: 0, transformOrigin: '50% 50%', duration: 0.8 }, 1.4)
      .to('#pre .nm', { autoAlpha: 1, duration: 0.9 }, 1.5)
      .fromTo('#pre .nm', { y: 8 }, { y: 0, duration: 0.9 }, 1.5)
      .to('#pre .dt,#pre .bar', { autoAlpha: 1, duration: 0.8 }, 1.8);
    gsap.to(prog, { v: 0.85, duration: 2.2, ease: 'power1.out', onUpdate: () => setBar(prog.v) });
  }

  return Promise.all([Promise.race([Promise.all([imgReady, fontsReady]), wait(6000)]), wait(RM ? 200 : 2600)]).then(() => {
    setBar(1);
    if (RM) { $('#pre').style.display = 'none'; return; }
    gsap.timeline({ delay: 0.25 })
      .to('#pre', { autoAlpha: 0, duration: 0.8, ease: 'power2.inOut' })
      .from('.envl', { y: 50, autoAlpha: 0, scale: 0.96, duration: 1.2, ease: 'power3.out' }, '-=.4')
      .from('.sTop,.sHint', { autoAlpha: 0, y: 10, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, '-=.7')
      .add(() => gsap.fromTo('#seal .pulse', { scale: 0.9, autoAlpha: 0.9 }, { scale: 1.35, autoAlpha: 0, duration: 1.8, repeat: -1, ease: 'power2.out' }));
  });
}

/* ---------------- envelope ---------------- */
export function initEnvelope(onOpened) {
  const stage = $('#stage');
  const envl = $('#envl');
  let opened = false;

  // On desktop the envelope leans toward the cursor, like an object on a table.
  let tiltX, tiltY;
  if (!RM) {
    gsap.set(envl, { transformPerspective: 1100 });
    tiltX = gsap.quickTo(envl, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    tiltY = gsap.quickTo(envl, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    stage.addEventListener('pointermove', (e) => {
      if (opened || e.pointerType !== 'mouse') return; // touch: never move under the finger
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      tiltX(nx * 10); tiltY(-ny * 8);
    });
    stage.addEventListener('pointerleave', () => { if (!opened) { tiltX(0); tiltY(0); } });
  }

  function finish() {
    root.classList.remove('lock');
    scrollTo(0, 0);
    onOpened();
  }

  function open(fast) {
    if (opened) return;
    opened = true;
    gsap.killTweensOf('#seal .pulse');
    if (RM || fast) {
      gsap.to(stage, { autoAlpha: 0, duration: 0.5, onComplete: () => { stage.remove(); finish(); ScrollTrigger.refresh(); } });
      $('#pre').style.display = 'none';
      return;
    }
    const card = $('#ecard'), flap = $('#flap');
    gsap.to(envl, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl.to('#seal', { scale: 1.08, duration: 0.18, ease: 'power2.out' })
      .to('#sHint,.sTop,.sSkip', { autoAlpha: 0, duration: 0.4 }, 0)
      .set('#seal', { autoAlpha: 0 })
      .set('.half', { visibility: 'visible' })
      .add(() => {
        haptic(14);
        const r = $('#seal').getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, 14);
      })
      .to('.half.a', { x: -22, y: 60, rotation: -28, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 'crack')
      .to('.half.b', { x: 22, y: 66, rotation: 24, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 'crack')
      .to('#fshadow', { autoAlpha: 0, duration: 0.35 }, 'crack')
      .to(flap, { rotationX: 166, duration: 1.35, ease: 'power2.inOut' }, 'crack+=.1')
      .to('.flap .dim', { opacity: 1, duration: 0.65, ease: 'power1.in' }, 'crack+=.1')
      .set(flap, { zIndex: 0 }, 'crack+=.75')
      .to(card, { yPercent: -58, duration: 1.4, ease: 'power2.inOut' }, 'crack+=1.15')
      .add('lift')
      .add(() => {
        // The envelope drops away, the card glides to the centre and settles,
        // then dissolves softly into the invitation underneath.
        const r = card.getBoundingClientRect(), cx = innerWidth / 2, cy = innerHeight / 2;
        gsap.set(card, { zIndex: 9 });
        gsap.timeline()
          .to('.shell,.eshadow', { y: '+=105vh', duration: 1.4, ease: 'power2.in' }, 0)
          .to('.shell,.eshadow', { autoAlpha: 0, duration: 0.3 }, 1.15)
          .to(card, { x: `+=${cx - (r.left + r.width / 2)}`, y: `+=${cy - (r.top + r.height / 2)}`, duration: 1.6, ease: 'expo.inOut' }, 0.1)
          .to(card, { scale: 1.06, duration: 1.6, ease: 'sine.inOut' }, 1.5)
          .to(stage, { backgroundColor: '#F8F2E8', duration: 1.2, ease: 'sine.inOut' }, 1.3)
          .to(card, { autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, ease: 'sine.inOut' }, 2.0)
          .add(finish, 2.2)
          .to(stage, { autoAlpha: 0, duration: 0.9, ease: 'sine.inOut', onComplete: () => { stage.remove(); ScrollTrigger.refresh(); } }, 2.4);
      }, 'lift+=.2');
  }

  $('#seal').addEventListener('click', () => open());
  envl.addEventListener('click', (e) => { if (e.target.closest('#ecard')) open(); });
  $('#skipIntro').addEventListener('click', () => open(true));
}

/* ---------------- hero reveal ---------------- */
export function heroIntro(onPainting) {
  if (RM) { onPainting && onPainting(); return; }
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.canopy', { autoAlpha: 0, y: -10, duration: 0.9 }, 0)
    .from('#lampA,#lampB', { rotation: (i) => (i ? -14 : 14), autoAlpha: 0, duration: 2.2, ease: 'elastic.out(1,.35)', stagger: 0.12 }, 0.4)
    .from('.medal .rg', { drawSVG: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.1 }, 0)
    .from('.medal .rg2,.mid', { autoAlpha: 0, duration: 0.8 }, 0.4)
    .from('.glyph', { autoAlpha: 0, scale: 0.85, transformOrigin: '50% 50%', duration: 1.1, stagger: 0.12, filter: 'blur(6px)' }, 0.3)
    .from('.ganesh', { autoAlpha: 0, y: 8, duration: 1 }, 0.7)
    .fromTo('#pv', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power3.inOut' }, 0.45)
    .from('#heroImg,#lake', { scale: 1.22, duration: 2.6, ease: 'power2.out' }, 0.5)
    .add(() => onPainting && onPainting(), 0.5)
    .from('.frame path', { drawSVG: '50% 50%', duration: 1.8, stagger: 0.08, ease: 'power2.inOut' }, 0.5)
    .from('.finial', { autoAlpha: 0, y: -8, duration: 0.8 }, 1.6)
    .from('#flL', { x: -40, y: 20, autoAlpha: 0, rotation: -6, duration: 1.4 }, 1.5)
    .from('#flR', { x: 40, y: 20, autoAlpha: 0, rotation: 6, duration: 1.4 }, 1.6);
  const split = SplitText.create('#n1,#n2', { type: 'chars' });
  tl.from(split.chars, { autoAlpha: 0, y: 24, filter: 'blur(8px)', duration: 1, stagger: 0.045 }, 1.7)
    .from('#nAmp', { autoAlpha: 0, scale: 0.6, duration: 0.8 }, 2.2)
    .from('#hwhen', { autoAlpha: 0, y: 12, duration: 1 }, 2.6)
    .from('#cue', { scaleY: 0, duration: 1 }, 2.9);
  gsap.to('#lampA', { rotation: 2.5, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
  gsap.fromTo('#lampB', { rotation: 2 }, { rotation: -2.5, duration: 2.9, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
  gsap.to('#cue', { opacity: 0.3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 4 });
  FX.motes(true);

  // Parallax as the hero scrolls away.
  gsap.to('#heroImg,#lake', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#flL', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
  gsap.to('#flR', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
}
