import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, RM, haptic } from '../lib/gsap.js';
import { FX } from '../lib/fx.js';
import { NOTES, SIDES, SITE } from '../data/content.js';
import { toast } from './Toast.jsx';

export default function Sweet() {
  const ref = useRef(null);
  const wis = useRef(null);
  const say = useRef(null);
  const [side, setSide] = useState(null);
  const [card, setCard] = useState(0);

  const { contextSafe } = useGSAP(() => {}, { scope: ref });

  const choose = contextSafe((t, e) => {
    setSide(t);
    haptic(10);
    const r = e.currentTarget.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + 30, 12);
    if (RM) { say.current.textContent = SIDES[t]; return; }
    gsap.to(say.current, { autoAlpha: 0, y: -6, duration: 0.2, onComplete: () => {
      say.current.textContent = SIDES[t];
      gsap.fromTo(say.current, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' });
    } });
  });

  const step = () => wis.current.querySelector('.wc').getBoundingClientRect().width + 14;
  const go = (dir) => wis.current.scrollBy({ left: dir * step(), behavior: RM ? 'auto' : 'smooth' });
  const onScroll = () => requestAnimationFrame(() => {
    const el = wis.current; if (!el) return;
    const c = el.scrollLeft + el.clientWidth / 2;
    let k = 0, best = 1e9;
    [...el.querySelectorAll('.wc')].forEach((w, i) => { const d = Math.abs(w.offsetLeft + w.offsetWidth / 2 - c); if (d < best) { best = d; k = i; } });
    setCard(k);
  });
  const copy = async () => {
    try { await navigator.clipboard.writeText(SITE.hashtag); toast('Hashtag copied'); } catch (e) { toast(SITE.hashtag); }
  };

  return (
    <section className="sec swt" ref={ref}>
      <div className="hd"><span className="eb" data-r="">Before you arrive</span><h2 data-split="">A few sweet things</h2></div>
      <div className="side" data-r="">
        <p className="q">So, which side are you on?</p>
        <div className={`pick${side && side !== 'x' ? ' chosen' : ''}`} role="group" aria-label="Choose your side">
          <button className="pk" aria-pressed={side === 'g'} onClick={(e) => choose('g', e)}>
            <span className="md"><svg viewBox="0 0 60 60"><use href="#phul" width="60" height="60" /></svg></span><b>Ladkewale</b><small>the groom's side</small>
          </button>
          <span className="or">or</span>
          <button className="pk" aria-pressed={side === 'b'} onClick={(e) => choose('b', e)}>
            <span className="md"><svg viewBox="0 0 60 60"><use href="#mari" width="60" height="60" /></svg></span><b>Ladkiwale</b><small>the bride's side</small>
          </button>
        </div>
        <button className="both" aria-pressed={side === 'x'} onClick={(e) => choose('x', e)}>Honestly? Both.</button>
        <p className="say" ref={say} aria-live="polite">Pick a side. We promise not to tell the other one.</p>
      </div>
      <div className="wwrap">
        <div className="wis" ref={wis} onScroll={onScroll} tabIndex={0} aria-label="Wedding notes, swipe for more"
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } }}>
          {NOTES.map((n) => (
            <div className="wc" key={n.title}>
              <div className="il"><img src={n.art} alt="" decoding="async" /></div>
              <b>{n.title}</b>
              <span>{n.text}{n.tag && <> <em className="tag">{SITE.hashtag}</em></>}</span>
              {n.tag && <button className="btn sm" style={{ marginTop: 14 }} onClick={copy}>Copy hashtag</button>}
            </div>
          ))}
        </div>
        <button className="wnav p" aria-label="Previous note" disabled={card === 0} onClick={() => go(-1)}><svg viewBox="0 0 18 18"><path d="M11 3L5 9l6 6" /></svg></button>
        <button className="wnav n" aria-label="Next note" disabled={card === NOTES.length - 1} onClick={() => go(1)}><svg viewBox="0 0 18 18"><path d="M7 3l6 6-6 6" /></svg></button>
      </div>
      <div className="wdots" aria-hidden="true">{NOTES.map((n, i) => <i key={n.title} className={i === card ? 'on' : ''} />)}</div>
    </section>
  );
}
