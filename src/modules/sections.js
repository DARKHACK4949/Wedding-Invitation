import { gsap, ScrollTrigger, SplitText, $, $$, RM, haptic } from './env.js';
import { FX } from './fx.js';
import { CONFIG } from '../config.js';

/* ---------------- quiet reveals ----------------
   Content simply fades in. The bigger moments (line art, heart, stamp)
   get their own choreography below. */
export function initReveals() {
  if (RM) { $$('[data-r]').forEach((e) => (e.style.opacity = 1)); return; }
  $$('[data-r]').forEach((el) => {
    if (el.closest('#hero')) return;
    gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  document.fonts.ready.then(() => {
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { autoAlpha: 0, y: 12, filter: 'blur(5px)', duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      });
    });
  });
  gsap.from('.icard .cf.l', { x: -30, y: 20, autoAlpha: 0, rotation: -5, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.icard .cf', start: 'top 95%', once: true } });
  gsap.from('.icard .cf.r', { x: 30, y: 20, autoAlpha: 0, rotation: 5, duration: 1.4, ease: 'power3.out', delay: 0.1, scrollTrigger: { trigger: '.icard .cf', start: 'top 95%', once: true } });

  // Event cards: the mandap and chandelier sketch themselves as you scroll.
  $$('.ev').forEach((ev) => {
    gsap.from(ev.querySelectorAll('.art path,.art circle:not(.dot)'), { drawSVG: 0, ease: 'none', stagger: 0.02, scrollTrigger: { trigger: ev, start: 'top 82%', end: 'top 30%', scrub: 0.6 } });
    gsap.from(ev.querySelectorAll('.art .dot,.art .fl'), { scale: 0, transformOrigin: '50% 50%', stagger: 0.04, duration: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: ev, start: 'top 45%', once: true } });
    gsap.from(ev.querySelectorAll('.sch li'), { autoAlpha: 0, y: 14, stagger: 0.12, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: ev.querySelector('.sch'), start: 'top 85%', once: true } });
    gsap.from(ev.querySelectorAll('.sw div'), { autoAlpha: 0, y: 12, stagger: 0.07, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: ev.querySelector('.sw'), start: 'top 90%', once: true } });
  });

  gsap.fromTo('#finBg', { yPercent: -4 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: '#fin', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* ---------------- scratch-to-reveal gold leaf ---------------- */
export function initScratch() {
  const win = $('#win'), foil = $('#foil'), ctx = foil.getContext('2d', { willReadFrequently: true });
  let done = false, moves = 0, last = null, touched = false, lastBuzz = 0;

  // A soft highlight that follows the finger, so the leaf reads as metal.
  const sheen = document.createElement('i');
  sheen.className = 'leafsheen';
  win.appendChild(sheen);
  const sx = gsap.quickTo(sheen, '--x', { duration: 0.5, ease: 'power3.out' });
  const sy = gsap.quickTo(sheen, '--y', { duration: 0.5, ease: 'power3.out' });
  if (!RM) gsap.to(sheen, { '--x': 80, '--y': 70, duration: 3.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  function paint() {
    const r = win.getBoundingClientRect();
    if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1);
    foil.width = r.width * d; foil.height = r.height * d;
    const w = foil.width, h = foil.height;
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    [[0, '#D9B66C'], [0.22, '#F4E2AE'], [0.4, '#C59A52'], [0.58, '#F7E9BE'], [0.78, '#B98C45'], [1, '#E3C783']].forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < h; k += d * 1.5) { ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,250,230' : '110,75,25'},${Math.random() * 0.12})`; ctx.fillRect(0, k, w, d * (Math.random() < 0.2 ? 1.4 : 0.6)); }
    for (let k = 0; k < 1800; k++) { ctx.fillStyle = `rgba(${Math.random() < 0.6 ? '255,252,236' : '95,62,20'},${Math.random() * 0.3})`; ctx.fillRect(Math.random() * w, Math.random() * h, d, d); }
    ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#6E4A18'; ctx.font = `400 ${22 * d}px "Pinyon Script"`; ctx.textAlign = 'center';
    for (let y = 0; y < h + 40 * d; y += 46 * d) for (let x = (y / (46 * d)) % 2 ? 0 : 34 * d; x < w + 40 * d; x += 68 * d) ctx.fillText('P A', x, y);
    ctx.restore();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const t = (s, y, f, a, b) => { ctx.font = f; ctx.fillStyle = a; ctx.fillText(s, w / 2 + d, y + d); ctx.fillStyle = b; ctx.fillText(s, w / 2, y); };
    t('Scratch here', h * 0.5, `400 ${40 * d}px "Pinyon Script"`, 'rgba(255,246,214,.85)', 'rgba(107,35,55,.85)');
    t('to reveal the date', h * 0.5 + 38 * d, `italic 500 ${18 * d}px "Cormorant Garamond"`, 'rgba(255,246,214,.7)', 'rgba(74,40,20,.8)');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }
  const pos = (e) => { const r = foil.getBoundingClientRect(), d = foil.width / r.width; return [(e.clientX - r.left) * d, (e.clientY - r.top) * d, e.clientX, e.clientY, r]; };
  function scratch(e) {
    if (done) return;
    const [px, py, cx, cy, r] = pos(e), d = foil.width / r.width;
    ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineWidth = 46 * d;
    ctx.beginPath(); ctx.moveTo(...(last || [px, py])); ctx.lineTo(px, py); ctx.stroke(); last = [px, py];
    sx(((cx - r.left) / r.width) * 100); sy(((cy - r.top) / r.height) * 100);
    if (Math.random() < 0.18) FX.burst(cx, cy, 1);
    const now = performance.now(); if (now - lastBuzz > 90) { haptic(4); lastBuzz = now; }
    if (++moves % 8 === 0) check();
  }
  function check() {
    const { data } = ctx.getImageData(0, 0, foil.width, foil.height);
    let c = 0, n = 0;
    for (let k = 3; k < data.length; k += 96) { n++; if (data[k] < 30) c++; }
    if (c / n > 0.42) reveal();
  }
  function reveal() {
    if (done) return;
    done = true; haptic(20);
    $('#alt').style.visibility = 'hidden';
    const r = win.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height * 0.45, 40);
    if (RM) { foil.style.display = 'none'; sheen.remove(); gsap.set('#after', { autoAlpha: 1 }); return; }
    gsap.to([foil, sheen], { autoAlpha: 0, scale: 1.04, filter: 'blur(6px)', duration: 0.9, ease: 'power2.out' });
    gsap.fromTo('#dn', { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.6, ease: 'power2.inOut', delay: 0.3 });
    gsap.to('#after', { autoAlpha: 1, duration: 1, delay: 0.5 });
    gsap.from('#after > *', { y: 20, duration: 1, stagger: 0.15, delay: 0.5, ease: 'power3.out' });
    gsap.fromTo('.cal .m path', { drawSVG: 0, fillOpacity: 0 }, { drawSVG: '100%', duration: 1.3, ease: 'power2.inOut', delay: 1.2 });
    gsap.to('.cal .m path', { fillOpacity: 1, duration: 0.6, delay: 2.4 });
    gsap.fromTo('.cal .m svg', { scale: 1 }, { scale: 1.12, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut', delay: 2.6 });
    setTimeout(() => ScrollTrigger.refresh(), 1600);
  }
  foil.addEventListener('pointerdown', (e) => {
    foil.setPointerCapture(e.pointerId); last = null;
    if (!touched) { touched = true; gsap.to('#trace', { autoAlpha: 0, duration: 0.3 }); }
    scratch(e);
  });
  foil.addEventListener('pointermove', (e) => { if (foil.hasPointerCapture(e.pointerId)) scratch(e); });
  foil.addEventListener('pointerup', () => { last = null; if (!done) check(); });
  $('#alt').addEventListener('click', reveal);
  (document.fonts ? document.fonts.load('40px "Pinyon Script"').catch(() => {}) : Promise.resolve()).then(paint);
  new ResizeObserver(() => { if (!done) paint(); }).observe(win);

  if (!RM) {
    const tp = $('#tp'), L = tp.getTotalLength(), o = { t: 0 };
    gsap.to(o, { t: 1, duration: 2.2, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.8, onUpdate: () => {
      if (touched) return;
      const p = tp.getPointAtLength(o.t * L);
      gsap.set('#tdot', { attr: { cx: p.x, cy: p.y }, opacity: Math.sin(o.t * Math.PI) });
    } });
  } else $('#trace').style.display = 'none';

  // Calendar for January 2027 with a heart around the 31st.
  const first = new Date(2027, 0, 1).getDay();
  let h = '';
  ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((l) => (h += `<b>${l}</b>`));
  for (let k = 0; k < first; k++) h += '<span></span>';
  for (let d = 1; d <= 31; d++) {
    h += d === 31
      ? '<span class="m">31<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M22 40C11 32 3 25 3 16C3 9 8 4 14 4C18 4 21 7 22 10C23 7 26 4 30 4C36 4 41 9 41 16C41 25 33 32 22 40Z"/></svg></span>'
      : `<span>${d}</span>`;
  }
  $('#cal').innerHTML = h;
}

/* ---------------- countdown ---------------- */
export function initCountdown() {
  const T = Date.parse(CONFIG.weddingAt), pad = (n) => String(n).padStart(2, '0'), prev = {};
  function set(id, val) {
    if (prev[id] === val) return;
    const el = $(id), n = document.createElement('span');
    n.textContent = val; el.replaceChildren(n);
    if (prev[id] !== undefined && !RM) gsap.from(n, { yPercent: -70, autoAlpha: 0, filter: 'blur(3px)', duration: 0.55, ease: 'power3.out' });
    prev[id] = val;
  }
  function tick() {
    const s = Math.max(0, Math.floor((T - Date.now()) / 1000));
    if (!s) { $('#cd').innerHTML = '<p class="today">Today is the day</p>'; return; }
    set('#cdD', String(Math.floor(s / 86400))); set('#cdH', pad(Math.floor((s % 86400) / 3600)));
    set('#cdM', pad(Math.floor((s % 3600) / 60))); set('#cdS', pad(s % 60));
  }
  tick(); setInterval(tick, 1000);
}

/* ---------------- sweet things ---------------- */
export function initSweet() {
  const lines = {
    g: 'Welcome, baraati! Warm up those shoulders. The bhangra begins the moment the dhol does.',
    b: 'Welcome, ladkiwale! The joota chupai committee meets at the mandap. Negotiations will be fierce.',
    x: 'A true diplomat. Double the blessings, double the dessert, and no sides taken.',
  };
  const say = $('#say'), pick = $('#pick');
  function choose(t, el) {
    $$('.pk').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t));
    $('#both').setAttribute('aria-pressed', t === 'x');
    pick.classList.toggle('chosen', t !== 'x');
    haptic(10);
    if (!RM) gsap.to(say, { autoAlpha: 0, y: -6, duration: 0.2, onComplete: () => { say.textContent = lines[t]; gsap.fromTo(say, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }); } });
    else say.textContent = lines[t];
    const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + 30, 12);
  }
  $$('.pk').forEach((b) => b.addEventListener('click', () => choose(b.dataset.t, b)));
  $('#both').addEventListener('click', (e) => choose('x', e.currentTarget));

  const wis = $('#wis');
  const cards = [...wis.querySelectorAll('.wc')], dots = $$('#wdots i');
  const step = () => cards[0].getBoundingClientRect().width + 14;
  const go = (dir) => wis.scrollBy({ left: dir * step(), behavior: RM ? 'auto' : 'smooth' });
  $('#wPrev').addEventListener('click', () => go(-1));
  $('#wNext').addEventListener('click', () => go(1));
  function update() {
    const c = wis.scrollLeft + wis.clientWidth / 2;
    let k = 0, best = 1e9;
    cards.forEach((w, i) => { const d = Math.abs(w.offsetLeft + w.offsetWidth / 2 - c); if (d < best) { best = d; k = i; } });
    dots.forEach((d, i) => d.classList.toggle('on', i === k));
    $('#wPrev').disabled = k === 0; $('#wNext').disabled = k === cards.length - 1;
  }
  wis.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  wis.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  $('#copyTag').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CONFIG.hashtag); toast('Hashtag copied'); } catch (e) { toast(CONFIG.hashtag); }
  });
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
}

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.style.opacity = 0), 2200);
}
