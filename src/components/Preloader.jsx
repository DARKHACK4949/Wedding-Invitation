import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, $, RM, wait } from '../lib/gsap.js';

/* Monogram draws itself in gold while the painting and fonts load. */
export default function Preloader({ onDone }) {
  const ref = useRef(null);
  useGSAP(() => {
    const img = $('#heroImg');
    const imgReady = new Promise((r) => {
      if (img.complete) r();
      else { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }
    });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const bar = $('#bar', ref.current);
    const prog = { v: 0 };
    const setBar = (v) => { bar.style.transform = `scaleX(${v})`; };
    if (!RM) {
      gsap.set('.nm,.dt,.bar', { autoAlpha: 0 });
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('#pmono .fo,#pmono .fi', { drawSVG: '50% 50%', duration: 1.6, ease: 'power2.inOut', stagger: 0.15 }, 0)
        .from('#pmono .fd', { autoAlpha: 0, y: -6, duration: 0.6 }, 1)
        .from('#pmono .fl path', { drawSVG: 0, duration: 0.9, ease: 'power2.inOut' }, 1.1)
        .from('#pmono .mA', { autoAlpha: 0, x: 12, filter: 'blur(6px)', duration: 1.1 }, 0.7)
        .from('#pmono .mP', { autoAlpha: 0, x: -12, filter: 'blur(6px)', duration: 1.1 }, 0.85)
        .from('#pmono .hb', { autoAlpha: 0, scaleX: 0, transformOrigin: '50% 50%', duration: 0.8 }, 1.4)
        .to('.nm', { autoAlpha: 1, duration: 0.9 }, 1.5)
        .fromTo('.nm', { y: 8 }, { y: 0, duration: 0.9 }, 1.5)
        .to('.dt,.bar', { autoAlpha: 1, duration: 0.8 }, 1.8);
      gsap.to(prog, { v: 0.85, duration: 2.2, ease: 'power1.out', onUpdate: () => setBar(prog.v) });
    }
    Promise.all([Promise.race([Promise.all([imgReady, fontsReady]), wait(6000)]), wait(RM ? 200 : 2600)]).then(() => {
      setBar(1);
      if (RM) { onDone(); return; }
      gsap.to(ref.current, { autoAlpha: 0, duration: 0.8, delay: 0.25, ease: 'power2.inOut', onStart: onDone });
    });
  }, { scope: ref });

  return (
    <div id="pre" ref={ref} role="status" aria-label="Loading invitation">
     <div className="in">
      <svg viewBox="0 0 200 260" aria-hidden="true" id="pmono"><path className="fo" d="M20 244V112C20 78 56 66 76 52C90 42 98 30 100 14C102 30 110 42 124 52C144 66 180 78 180 112V244Z" fill="none" stroke="url(#mg)" strokeWidth="1.6"/>
    <path className="fi" d="M28 236V114C28 84 60 73 80 60C92 51 98 42 100 30C102 42 108 51 120 60C140 73 172 84 172 114V236Z" fill="none" stroke="#C9A45F" strokeWidth=".7"/>
    <path className="fd" d="M100 1l4 6-4 6-4-6z" fill="url(#mg)"/>
    <g className="fl" fill="none" stroke="#B08A44" strokeWidth=".9"><path d="M100 252c-4-6-4-11 0-16c4 5 4 10 0 16zM100 252c-6-1-11-5-13-11c6 0 11 4 13 11zM100 252c6-1 11-5 13-11c-6 0-11 4-13 11z"/></g><path d="M425 -468V-507H1064V-468ZM831 -1529 1347 -39H1503V0H892V-39H1089L703 -1234L286 -39H498V0H57V-39H241L765 -1529Z" transform="translate(77.26 198.00) scale(0.05494)" className="mA" fill="#6B2337"/><path d="M676 -1500Q859 -1500 975.5 -1446.5Q1092 -1393 1148.0 -1296.0Q1204 -1199 1204 -1069Q1204 -939 1148.0 -845.0Q1092 -751 975.5 -700.0Q859 -649 676 -649H462V-39H641V0H57V-39H238V-1461H57V-1500ZM462 -688H664Q734 -688 787.0 -722.0Q840 -756 876.5 -812.0Q913 -868 931.5 -935.0Q950 -1002 950 -1069Q950 -1136 931.5 -1205.0Q913 -1274 876.5 -1332.0Q840 -1390 787.0 -1425.5Q734 -1461 664 -1461H462Z" transform="translate(36.97 198.00) scale(0.05600)" className="mP" fill="url(#mg)" stroke="#F8F2E8" strokeWidth="40" paintOrder="stroke"/><path className="hb" d="M64 210H136" stroke="#C9A45F" strokeWidth=".7"/><path className="hb" d="M100 206l3 4-3 4-3-4z" fill="#C9A45F"/></svg>
      <div className="nm">Prabhsimran<span className="am2">&amp;</span>Aarzoo</div>
      <div className="dt"><span className="num">31 . 01 . 2027</span></div>
      <div className="bar"><i id="bar"></i></div>
     </div>
    </div>
  );
}
