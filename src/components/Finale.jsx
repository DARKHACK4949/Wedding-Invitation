import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM, haptic } from '../lib/gsap.js';

const LINES = [
  'Your blessing is rising to them.',
  'Another light for the couple.',
  'They will see this one too.',
];

/* The same palace at night. 3D sky lanterns drift up through the painting,
   and guests can light a diya that releases a lantern of their own. */
export default function Finale() {
  const ref = useRef(null);
  const lanterns = useRef(null);
  const [lit, setLit] = useState(0);

  // three.js loads only as the guest approaches the end.
  useEffect(() => {
    const el = ref.current;
    let alive = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import('../lib/lanterns.js').then((m) => { if (alive) lanterns.current = m.initLanterns(); }).catch(() => {});
    }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, []);

  const { contextSafe } = useGSAP(() => {
    gsap.fromTo('#finBg', { yPercent: -4 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    if (!RM) gsap.to('.dflame path:first-child', { scaleY: 1.08, scaleX: 0.94, duration: 0.18, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' });
  }, { scope: ref });

  const light = contextSafe(() => {
    haptic(18);
    setLit((n) => n + 1);
    if (!RM) {
      gsap.fromTo('.dflame', { scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(2)', transformOrigin: '50% 100%', overwrite: 'auto' });
      gsap.fromTo('.dglow', { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.2, ease: 'power2.out' });
      gsap.fromTo('.dmsg', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' });
    }
    if (lanterns.current) lanterns.current.release();
    else if (!RM) {
      // No WebGL: a simple glowing lantern rises from the diya instead.
      const l = document.createElement('i');
      l.className = 'sl';
      ref.current.querySelector('.sky').appendChild(l);
      gsap.fromTo(l, { left: '50%', bottom: '18%', autoAlpha: 0 }, { bottom: '92%', x: (Math.random() - 0.5) * 80, autoAlpha: 1, duration: 9, ease: 'sine.in', onComplete: () => l.remove() });
    }
  });

  return (
    <footer className="fin" id="fin" ref={ref}>
      <div className="bg" id="finBg" />
      <div className="sky" id="sky" />
      <div className="tx">
        <span className="s" data-r=""><img src="art/seal.webp" alt="" /></span>
        <p className="w" data-r="">With love and gratitude,</p>
        <p className="nn" data-r=""><span>Prabhsimran</span><span className="am">&amp;</span><span>Aarzoo</span></p>
        <p className="fy" data-r="">and the Singh &amp; Garg families</p>
      </div>
      <div className="diya-w">
        <button className={`diya${lit ? ' on' : ''}`} onClick={light} aria-label="Light a diya for the couple">
          <svg viewBox="0 0 120 90" aria-hidden="true">
            <defs>
              <radialGradient id="dg" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFE9AE" stopOpacity=".9" /><stop offset="1" stopColor="#FFB347" stopOpacity="0" /></radialGradient>
              <linearGradient id="dc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9925A" /><stop offset="1" stopColor="#8E4A26" /></linearGradient>
              <linearGradient id="df" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF8A1F" /><stop offset=".6" stopColor="#FFC94A" /><stop offset="1" stopColor="#FFF6D6" /></linearGradient>
            </defs>
            <circle className="dglow" cx="60" cy="38" r="38" fill="url(#dg)" />
            <path d="M14 52C22 72 40 80 60 80C80 80 98 72 106 52C92 58 78 60 60 60C42 60 28 58 14 52Z" fill="url(#dc)" />
            <path d="M14 52C28 58 42 60 60 60C78 60 92 58 106 52" fill="none" stroke="#F3C98B" strokeWidth="1.5" />
            <path d="M30 68c8 4 52 4 60 0" fill="none" stroke="#E9B77A" strokeWidth="1" strokeDasharray="2 3" />
            <g className="dflame"><path d="M60 22C52 34 52 44 60 52C68 44 68 34 60 22Z" fill="url(#df)" /><path d="M60 34C57 40 57 45 60 49C63 45 63 40 60 34Z" fill="#FFFBEA" /></g>
          </svg>
        </button>
        <p className="dl">Light a diya</p>
        <p className="dmsg" aria-live="polite">{lit ? LINES[(lit - 1) % LINES.length] : 'Tap the diya to send them your blessing'}</p>
      </div>
      <button className="btn top" onClick={() => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })}>Back to the top</button>
    </footer>
  );
}
