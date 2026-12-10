import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

/* A sealed envelope on sage velvet. Tap the seal: it cracks, the flap lifts,
   the card rises, glides to the centre and dissolves into the invitation. */
export default function Envelope({ active, onOpen, onGone }) {
  const ref = useRef(null);
  const opened = useRef(false);

  const { contextSafe } = useGSAP(() => {
    if (!active) return;
    const envl = ref.current.querySelector('#envl');
    if (RM) return;
    gsap.timeline()
      .from(envl, { y: 50, autoAlpha: 0, scale: 0.96, duration: 1.2, ease: 'power3.out' })
      .from('.sTop,.sHint', { autoAlpha: 0, y: 10, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, '-=.7')
      .add(() => gsap.fromTo('#seal .pulse', { scale: 0.9, autoAlpha: 0.9 }, { scale: 1.35, autoAlpha: 0, duration: 1.8, repeat: -1, ease: 'power2.out' }));

    // Desktop only: the envelope leans toward the cursor like an object on a table.
    gsap.set(envl, { transformPerspective: 1100 });
    const tx = gsap.quickTo(envl, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const ty = gsap.quickTo(envl, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const move = (e) => {
      if (opened.current || e.pointerType !== 'mouse') return;
      tx((e.clientX / innerWidth - 0.5) * 10); ty(-(e.clientY / innerHeight - 0.5) * 8);
    };
    ref.current.addEventListener('pointermove', move);
    return () => ref.current && ref.current.removeEventListener('pointermove', move);
  }, { scope: ref, dependencies: [active] });

  const open = contextSafe((fast) => {
    if (opened.current) return;
    opened.current = true;
    const stage = ref.current;
    gsap.killTweensOf('#seal .pulse');
    if (RM || fast) {
      onOpen();
      gsap.to(stage, { autoAlpha: 0, duration: 0.5, onComplete: () => { onGone(); ScrollTrigger.refresh(); } });
      return;
    }
    const card = stage.querySelector('#ecard'), flap = stage.querySelector('#flap'), envl = stage.querySelector('#envl');
    gsap.to(envl, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to('#seal', { scale: 1.08, duration: 0.18, ease: 'power2.out' })
      .to('#sHint,.sTop,.sSkip', { autoAlpha: 0, duration: 0.4 }, 0)
      .set('#seal', { autoAlpha: 0 })
      .set('.half', { visibility: 'visible' })
      .add(() => {
        haptic(14);
        const r = stage.querySelector('#seal').getBoundingClientRect();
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
        const r = card.getBoundingClientRect(), cx = innerWidth / 2, cy = innerHeight / 2;
        gsap.set(card, { zIndex: 9 });
        gsap.timeline()
          .to('.shell,.eshadow', { y: '+=105vh', duration: 1.4, ease: 'power2.in' }, 0)
          .to('.shell,.eshadow', { autoAlpha: 0, duration: 0.3 }, 1.15)
          .to(card, { x: `+=${cx - (r.left + r.width / 2)}`, y: `+=${cy - (r.top + r.height / 2)}`, duration: 1.6, ease: 'expo.inOut' }, 0.1)
          .to(card, { scale: 1.06, duration: 1.6, ease: 'sine.inOut' }, 1.5)
          .to(stage, { backgroundColor: '#F8F2E8', duration: 1.2, ease: 'sine.inOut' }, 1.3)
          .to(card, { autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, ease: 'sine.inOut' }, 2.0)
          .add(onOpen, 2.2)
          .to(stage, { autoAlpha: 0, duration: 0.9, ease: 'sine.inOut', onComplete: () => { onGone(); ScrollTrigger.refresh(); } }, 2.4);
      }, 'lift+=.2');
  });

  return (
    <div id="stage" ref={ref} aria-label="Sealed invitation">
     <button className="sSkip" id="skipIntro" onClick={() => open(true)}>Skip intro</button>
     <div className="sTop"><div className="t">An invitation for you<br />and your family</div></div>
     <div className="envl" id="envl">
      <div className="eshadow"></div>
      <div className="eback shell"></div>
      <div className="ecard" id="ecard" onClick={() => open()}>
       <div className="cw" id="cw">
        <svg className="ring" viewBox="0 0 200 260" aria-hidden="true"><use href="#mono"/></svg>
        <div className="n">Prabhsimran<br /><span className="am2">&amp;</span> Aarzoo</div>
        <div className="d num">31 . 01 . 2027</div>
        <img src="art/flor.webp" alt="" decoding="async" />
       </div>
      </div>
      <div className="pw l shell"><i></i></div>
      <div className="pw r shell"><i></i></div>
      <div className="pw b shell"><i></i></div>
      <div className="fshadow shell" id="fshadow"></div>
      <div className="flap shell" id="flap"><div className="f ff"><i></i><b className="dim"></b></div><div className="f fb"><i></i></div></div>
      <div className="half a"><img src="art/seal.webp" alt="" draggable="false" /></div><div className="half b"><img src="art/seal.webp" alt="" draggable="false" /></div>
      <button id="seal" onClick={() => open()} aria-label="Break the seal and open the invitation"><span className="pulse"></span><img src="art/seal.webp" alt="" draggable="false" /><i className="sheen"></i></button>
     </div>
     <div className="sHint" id="sHint">Tap the seal to open</div>
    </div>
  );
}
