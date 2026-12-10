import { gsap, ScrollTrigger, $, RM, haptic } from './env.js';
import { FX } from './fx.js';
import { CONFIG } from '../config.js';

/* Replies are always kept on the guest's device (so the thank-you persists),
   and are also posted to a Google Sheet when CONFIG.rsvpEndpoint is set. */
export function initRsvp() {
  const form = $('#form'), section = $('#rsvp'), yes = $('#yes'), send = form.querySelector('button[type=submit]');
  let guests = 1;
  const setGuests = (n) => { guests = Math.max(1, Math.min(8, n)); $('#gn').textContent = guests; };
  $('#gm').addEventListener('click', () => setGuests(guests - 1));
  $('#gp').addEventListener('click', () => setGuests(guests + 1));

  form.addEventListener('change', (e) => {
    if (e.target.name === 'att') {
      yes.hidden = e.target.value !== 'yes';
      $('#fA').classList.remove('bad');
      if (!yes.hidden && !RM) gsap.from('#yes', { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power3.out' });
      ScrollTrigger.refresh();
    }
    if (e.target.name === 'ev') $('#fE').classList.remove('bad');
  });
  $('#nm').addEventListener('input', () => $('#fN').classList.remove('bad'));

  function thanks(d, animate) {
    const first = d.name.split(' ')[0];
    $('#thxH').textContent = d.att === 'yes' ? `Thank you, ${first}!` : `We'll miss you, ${first}`;
    $('#thxP').textContent = d.att === 'yes'
      ? `We can't wait to celebrate with you. ${d.guests} ${d.guests > 1 ? 'guests' : 'guest'} for the ${d.ev.join(' and ').toLowerCase()}.`
      : 'Thank you for letting us know. Your blessings mean the world to us.';
    section.classList.add('done');
    if (animate && !RM) {
      gsap.from('#thx', { autoAlpha: 0, y: 20, duration: 0.7, ease: 'power3.out' });
      gsap.fromTo('#stamp', { scale: 2.4, autoAlpha: 0, rotation: -24 }, {
        scale: 1, autoAlpha: 1, rotation: 0, duration: 0.55, ease: 'power4.in', delay: 0.25,
        onComplete: () => {
          haptic(24);
          gsap.fromTo('#thx', { x: -3 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,.3)' });
          const r = $('#stamp').getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, 36);
        },
      });
    }
    ScrollTrigger.refresh();
  }

  async function post(d) {
    if (!CONFIG.rsvpEndpoint) return true;
    try {
      // text/plain keeps this a "simple" request, which Apps Script accepts without CORS preflight.
      await fetch(CONFIG.rsvpEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) });
      return true;
    } catch (e) { return false; }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#nm').value.trim();
    const att = (form.querySelector('[name=att]:checked') || {}).value;
    const ev = [...form.querySelectorAll('[name=ev]:checked')].map((i) => i.value);
    let ok = true;
    if (!name) { $('#fN').classList.add('bad'); ok = false; }
    if (!att) { $('#fA').classList.add('bad'); ok = false; }
    if (att === 'yes' && !ev.length) { $('#fE').classList.add('bad'); ok = false; }
    if (!ok) { const f = form.querySelector('.bad input'); f && f.focus(); haptic(30); return; }

    const d = { name, phone: $('#ph').value.trim(), att, ev: att === 'yes' ? ev : [], guests: att === 'yes' ? guests : 0,
      meal: att === 'yes' ? (form.querySelector('[name=meal]:checked') || {}).value : '', msg: $('#msg').value.trim(), at: new Date().toISOString() };
    send.disabled = true; send.textContent = 'Sending your reply';
    const sent = await post(d);
    send.disabled = false; send.textContent = 'Send my reply';
    if (!sent) { $('#sendErr').hidden = false; return; }
    $('#sendErr').hidden = true;
    try { localStorage.setItem(CONFIG.rsvpStorageKey, JSON.stringify(d)); } catch (err) { /* private mode */ }
    thanks(d, true);
  });

  $('#edit').addEventListener('click', () => { section.classList.remove('done'); $('#nm').focus(); ScrollTrigger.refresh(); });

  try {
    const d = JSON.parse(localStorage.getItem(CONFIG.rsvpStorageKey) || 'null');
    if (d && d.name) {
      $('#nm').value = d.name; $('#ph').value = d.phone || '';
      const a = form.querySelector(`[name=att][value="${d.att}"]`);
      if (a) { a.checked = true; yes.hidden = d.att !== 'yes'; }
      setGuests(d.guests || 1); $('#msg').value = d.msg || '';
      thanks(d, false);
    }
  } catch (err) { /* ignore bad data */ }

  if (CONFIG.rsvpEndpoint) $('#fine').textContent = 'Your reply goes straight to Prabhsimran and Aarzoo.';
}
