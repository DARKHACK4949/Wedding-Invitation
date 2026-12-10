import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, SplitText, RM } from '../lib/gsap.js';

/* The formal wording. As the guest scrolls, each word fills in from a
   faint watermark to ink, as if it were being written for them. */
export default function Invitation() {
  const ref = useRef(null);
  useGSAP(() => {
    if (RM) return;
    document.fonts.ready.then(() => {
      const split = SplitText.create(ref.current.querySelectorAll('[data-fill]'), { type: 'words' });
      gsap.fromTo(split.words, { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: ref.current.querySelector('.icard'), start: 'top 70%', end: 'bottom 75%', scrub: 0.6 },
      });
    });
    gsap.from('.inm,.with', { autoAlpha: 0, y: 14, filter: 'blur(6px)', duration: 1.2, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: '.inm', start: 'top 85%', once: true } });
    gsap.from('.cf.l', { x: -30, y: 20, autoAlpha: 0, rotation: -5, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.cf', start: 'top 95%', once: true } });
    gsap.from('.cf.r', { x: 30, y: 20, autoAlpha: 0, rotation: 5, duration: 1.4, ease: 'power3.out', delay: 0.1, scrollTrigger: { trigger: '.cf', start: 'top 95%', once: true } });
  }, { scope: ref });

  return (
    <section className="inv" id="inv" ref={ref}>
     <div className="icard">
      <svg className="co tl"><use href="#corner"/></svg><svg className="co tr"><use href="#corner"/></svg><svg className="co bl"><use href="#corner"/></svg><svg className="co br"><use href="#corner"/></svg>
      <p className="grace" data-fill="">With the grace of Waheguru Ji and the blessings of Lord Ganesha</p>
      <svg className="orn" data-r=""><use href="#orn"/></svg>
      <p className="par" data-fill=""><b>Sardarni Harpreet Kaur</b><b>&amp; Sardar Gurmeet Singh</b></p>
      <p className="req" data-fill="">request the honour of your presence at the wedding of their son</p>
      <p className="inm">Prabhsimran</p>
      <p className="with">with</p>
      <p className="inm" style={{marginTop:"0"}}>Aarzoo</p>
      <p className="req" data-fill="">daughter of</p>
      <p className="par" data-fill="" style={{marginTop:"6px"}}><b>Smt. Neelam Garg</b><b>&amp; Shri Rakesh Garg</b></p>
      <p className="note" style={{marginTop:"26px"}}>Family names are placeholders for now.</p>
      <img className="cf l" src="art/florL.webp" alt="" /><img className="cf r" src="art/florR.webp" alt="" />
     </div>
    </section>
  );
}
