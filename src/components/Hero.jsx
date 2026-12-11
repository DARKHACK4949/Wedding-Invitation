import { useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';

/* Canopy and lanterns, the P A monogram crest, the jharokha arch with the
   living lake (three.js, loaded in the background) and the couple's names.
   Sized from the viewport so everything fits the first screen. */
export default function Hero({ play }) {
  const ref = useRef(null);
  const lake = useRef(null);

  useEffect(() => {
    let alive = true;
    import('../lib/lake.js').then((m) => { if (alive) lake.current = m.initLake(); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useGSAP(() => {
    if (!play) return;
    if (RM) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.canopy', { autoAlpha: 0, y: -10, duration: 0.9 }, 0)
      .from('#lampA,#lampB', { rotation: (i) => (i ? -14 : 14), autoAlpha: 0, duration: 2.2, ease: 'elastic.out(1,.35)', stagger: 0.12 }, 0.4)
      .from('.cmono', { autoAlpha: 0, y: 8, filter: 'blur(6px)', duration: 1.2 }, 0.2)
      .from('.crest .mid.l', { autoAlpha: 0, x: 14, duration: 1 }, 0.5)
      .from('.crest .mid.r', { autoAlpha: 0, x: -14, duration: 1 }, 0.5)
      .fromTo('#pv', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power3.inOut' }, 0.45)
      .from('#heroImg,#lake', { scale: 1.22, duration: 2.6, ease: 'power2.out' }, 0.5)
      .add(() => lake.current && lake.current.welcome(), 0.5)
      .from('.frame path', { drawSVG: '50% 50%', duration: 1.8, stagger: 0.08, ease: 'power2.inOut' }, 0.5)
      .from('.finial', { autoAlpha: 0, y: -8, duration: 0.8 }, 1.6)
      .from('#flL', { x: -40, y: 20, autoAlpha: 0, rotation: -6, duration: 1.4 }, 1.5)
      .from('#flR', { x: 40, y: 20, autoAlpha: 0, rotation: 6, duration: 1.4 }, 1.6);
    const split = SplitText.create('#n1,#n2', { type: 'chars' });
    tl.from(split.chars, { autoAlpha: 0, y: 18, filter: 'blur(8px)', duration: 1, stagger: 0.05 }, 1.7)
      .from('#nAmp', { autoAlpha: 0, scale: 0.6, duration: 0.8 }, 2.2)
      .from('#hwhen', { autoAlpha: 0, y: 12, duration: 1 }, 2.6)
      .from('#cue', { scaleY: 0, duration: 1 }, 2.9);
    gsap.to('#lampA', { rotation: 2.5, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
    gsap.fromTo('#lampB', { rotation: 2 }, { rotation: -2.5, duration: 2.9, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.8 });
    gsap.to('#cue', { opacity: 0.3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 4 });
    FX.motes(true);
    gsap.to('#heroImg,#lake', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#flL', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
    gsap.to('#flR', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#archw', start: 'center center', end: 'bottom top', scrub: true } });
  }, { scope: ref, dependencies: [play] });

  return (
    <section className="hero" id="hero" ref={ref} aria-label="Invitation">
     <div className="canopy" aria-hidden="true"></div>
     <div className="lamp a" id="lampA"><svg><use href="#lantern"/></svg></div>
     <div className="lamp b" id="lampB"><svg><use href="#lantern"/></svg></div>
     <div className="bless crest">
      <svg className="mid l" aria-hidden="true"><use href="#orn"/></svg>
      <svg className="cmono" viewBox="0 0 200 260" role="img" aria-label="P and A monogram"><use href="#mono"/></svg>
      <svg className="mid r" aria-hidden="true"><use href="#orn"/></svg>
     </div>

     <div className="archw" id="archw">
      <svg className="finial" viewBox="0 0 22 30" aria-hidden="true"><path d="M11 0l3 6-3 6-3-6z" fill="url(#gG)"/><path d="M11 12v6M5 22c2-4 10-4 12 0M3 28h16" stroke="#A9843F" fill="none"/><circle cx="11" cy="20" r="2" fill="#A9843F"/></svg>
      <div className="arch" id="arch" aria-label="Painting of the lake palace. Touch the water to make it ripple.">
       <div className="pv" id="pv">
       <canvas id="lake" aria-hidden="true"></canvas>
       <img id="heroImg" src="art/day.webp" alt="Painting of a lake palace at dusk with floating diyas" fetchPriority="high" />
       <div className="shim"></div>
       <i className="glw" style={{left:"17%",top:"92%"}}></i><i className="glw" style={{left:"87%",top:"86.5%",animationDelay:"-1s"}}></i><i className="glw" style={{left:"15.5%",top:"77%",width:"8%",animationDelay:"-1.8s"}}></i>
       </div>
      </div>
      <svg className="frame" viewBox="0 0 100 132" preserveAspectRatio="none" aria-hidden="true">
       <path id="fr1" d="M6 132V58.1C6 38.3 25 31 36 21.8C44 15.2 49 9.2 50 0C51 9.2 56 15.2 64 21.8C75 31 94 38.3 94 58.1V132" stroke="url(#gG)" strokeWidth="2.2"/>
       <path id="fr2" d="M2.5 132V57C2.5 35.5 22.5 27.5 33.5 18C41.5 11.5 47 5.5 50 -4.5C53 5.5 58.5 11.5 66.5 18C77.5 27.5 97.5 35.5 97.5 57V132" stroke="#C9A45F" strokeWidth="1"/>
       <path id="fr3" d="M9.5 132V59C9.5 41 27 34 38 25C45.5 19 49.5 13.5 50 6C50.5 13.5 54.5 19 62 25C73 34 90.5 41 90.5 59V132" stroke="#F1DFB0" strokeWidth="1" strokeDasharray="1 4"/>
      </svg>
      <div className="flw l" id="flL"><img src="art/florL.webp" alt="" /></div>
      <div className="flw r" id="flR"><img src="art/florR.webp" alt="" /></div>
     </div>

     <h1 className="names" id="names"><span className="ln" id="n1">Prabhsimran</span><span className="am" id="nAmp">&amp;</span><span className="ln" id="n2">Aarzoo</span></h1>
     <div className="hwhen" id="hwhen"><div className="cap"><span className="num">31</span> January &amp; <span className="num">1</span> February <span className="num">2027</span></div><span className="pl">Chandigarh</span></div>
     <p className="touch" id="touch">Touch the lake</p>
     <i className="cue" id="cue"></i>
    </section>
  );
}
