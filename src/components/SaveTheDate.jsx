import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

const HEART = 'M22 40C11 32 3 25 3 16C3 9 8 4 14 4C18 4 21 7 22 10C23 7 26 4 30 4C36 4 41 9 41 16C41 25 33 32 22 40Z';
const first = new Date(2027, 0, 1).getDay();

/* Gold leaf over the date. Scratch it away with a finger; a sheen follows
   the touch so it reads as metal. A heart then draws itself on the calendar. */
export default function SaveTheDate() {
  const ref = useRef(null);
  useGSAP(() => {
    const el = ref.current;
    const win = el.querySelector('#win'), foil = el.querySelector('#foil');
    const ctx = foil.getContext('2d', { willReadFrequently: true });
    let done = false, moves = 0, last = null, touched = false, lastBuzz = 0;
    const sheen = el.querySelector('.leafsheen');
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
      ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#6E4A18'; ctx.font = `500 ${18 * d}px "Cormorant Garamond"`; ctx.textAlign = 'center';
      for (let y = 0; y < h + 40 * d; y += 46 * d) for (let x = (y / (46 * d)) % 2 ? 0 : 34 * d; x < w + 40 * d; x += 68 * d) ctx.fillText('P A', x, y);
      ctx.restore();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const t = (s, y, f, a, b) => { ctx.font = f; ctx.fillStyle = a; ctx.fillText(s, w / 2 + d, y + d); ctx.fillStyle = b; ctx.fillText(s, w / 2, y); };
      t('Scratch here', h * 0.5, `400 ${42 * d}px "Pinyon Script"`, 'rgba(255,246,214,.85)', 'rgba(107,35,55,.85)');
      t('TO REVEAL THE DATE', h * 0.5 + 38 * d, `400 ${11 * d}px Jost`, 'rgba(255,246,214,.7)', 'rgba(74,40,20,.8)');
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
      el.querySelector('#alt').style.visibility = 'hidden';
      const r = win.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height * 0.45, 40);
      if (RM) { foil.style.display = 'none'; sheen.style.display = 'none'; gsap.set('#after', { autoAlpha: 1 }); return; }
      gsap.to([foil, sheen], { autoAlpha: 0, scale: 1.04, filter: 'blur(6px)', duration: 0.9, ease: 'power2.out' });
      gsap.fromTo('#dn', { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.6, ease: 'power2.inOut', delay: 0.3 });
      gsap.to('#after', { autoAlpha: 1, duration: 1, delay: 0.5 });
      gsap.from('#after > *', { y: 20, duration: 1, stagger: 0.15, delay: 0.5, ease: 'power3.out' });
      gsap.fromTo('.cal .m path', { drawSVG: 0, fillOpacity: 0 }, { drawSVG: '100%', duration: 1.3, ease: 'power2.inOut', delay: 1.2 });
      gsap.to('.cal .m path', { fillOpacity: 1, duration: 0.6, delay: 2.4 });
      gsap.fromTo('.cal .m svg', { scale: 1 }, { scale: 1.12, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut', delay: 2.6 });
      setTimeout(() => ScrollTrigger.refresh(), 1600);
    }
    const down = (e) => {
      foil.setPointerCapture(e.pointerId); last = null;
      if (!touched) { touched = true; gsap.to('#trace', { autoAlpha: 0, duration: 0.3 }); }
      scratch(e);
    };
    const move = (e) => { if (foil.hasPointerCapture(e.pointerId)) scratch(e); };
    const up = () => { last = null; if (!done) check(); };
    foil.addEventListener('pointerdown', down);
    foil.addEventListener('pointermove', move);
    foil.addEventListener('pointerup', up);
    const alt = el.querySelector('#alt');
    alt.addEventListener('click', reveal);
    (document.fonts ? document.fonts.load('40px "Pinyon Script"').catch(() => {}) : Promise.resolve()).then(paint);
    const ro = new ResizeObserver(() => { if (!done) paint(); });
    ro.observe(win);

    if (!RM) {
      const tp = el.querySelector('#tp'), L = tp.getTotalLength(), o = { t: 0 };
      gsap.to(o, { t: 1, duration: 2.2, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.8, onUpdate: () => {
        if (touched) return;
        const p = tp.getPointAtLength(o.t * L);
        gsap.set('#tdot', { attr: { cx: p.x, cy: p.y }, opacity: Math.sin(o.t * Math.PI) });
      } });
    }
    return () => {
      ro.disconnect();
      foil.removeEventListener('pointerdown', down); foil.removeEventListener('pointermove', move); foil.removeEventListener('pointerup', up);
      alt.removeEventListener('click', reveal);
    };
  }, { scope: ref });

  const days = [];
  for (let k = 0; k < first; k++) days.push(<span key={`b${k}`} />);
  for (let d = 1; d <= 31; d++) {
    days.push(d === 31
      ? <span key={d} className="m">31<svg viewBox="0 0 42 42" aria-hidden="true"><path d={HEART} /></svg></span>
      : <span key={d}>{d}</span>);
  }

  return (
    <section className="sec std" id="std" ref={ref}>
     <div className="hd"><span className="eb" data-r="">The wedding day</span><h2 data-split="">Save the date</h2><p data-r="">Scratch the gold leaf to reveal our wedding day</p></div>
     <div className="win" id="win" data-r="">
      <div className="dt" aria-live="polite"><span className="dw">Sunday</span><span className="dn" id="dn">31</span><span className="dm">January 2027</span></div>
      <canvas id="foil" aria-label="Gold leaf. Scratch to reveal the date."></canvas>
      <i className="leafsheen"></i>
      <svg className="trace" id="trace" viewBox="0 0 300 366" aria-hidden="true"><path id="tp" d="M70 200C110 160 150 250 190 200S240 170 250 190" fill="none"/><circle r="6" id="tdot"/></svg>
     </div>
     <button className="alt" id="alt">Reveal without scratching</button>
     <div className="after" id="after">
      <p>And the celebrations continue with our reception on Monday, <span className="num">1</span> February.</p>
      <div className="cal"><div className="ch">January <span className="num">2027</span></div><div className="g" id="cal">{days}</div></div>
     </div>
    </section>
  );
}
