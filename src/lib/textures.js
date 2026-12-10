import { root, $$ } from './gsap.js';

/* Paper emboss, jaali lattice, damask lining and canopy valance are generated
   as tiny SVG tiles so they stay sharp on every screen and cost no requests. */
function motif() {
  let p = '';
  for (let k = 0; k < 8; k++) p += `<ellipse cx="70" cy="56" rx="6.5" ry="13" transform="rotate(${k * 45} 70 70)"/>`;
  p += '<circle cx="70" cy="70" r="5.5"/><circle cx="70" cy="70" r="2"/>';
  for (const [x, y] of [[0, 0], [140, 0], [0, 140], [140, 140]]) {
    for (let k = 0; k < 6; k++) p += `<ellipse cx="${x}" cy="${y - 8}" rx="3.6" ry="7" transform="rotate(${k * 60} ${x} ${y})"/>`;
    p += `<circle cx="${x}" cy="${y}" r="2.4"/>`;
  }
  p += '<path d="M0 70C18 58 30 82 50 70M90 70C110 58 122 82 140 70M70 0C58 18 82 30 70 50M70 90C58 110 82 122 70 140"/>';
  return p;
}

const url = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export function initTextures() {
  const M = motif();
  const paper = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" fill="none" stroke-width="1"><g transform="translate(.8 .8)" stroke="rgba(130,95,50,.13)">${M}</g><g transform="translate(-.6 -.6)" stroke="rgba(255,255,255,.9)">${M}</g></svg>`;
  const jaali = '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" fill="none" stroke="#E9C983" stroke-width="1"><path d="M28 4L34 22L52 28L34 34L28 52L22 34L4 28L22 22Z"/><circle cx="28" cy="28" r="6"/><path d="M0 0L10 10M56 0L46 10M0 56L10 46M56 56L46 46"/></svg>';
  const damask = '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" fill="none" stroke="#D8BD84" stroke-width=".9" opacity=".55"><path d="M22 6C16 14 16 20 22 26C28 20 28 14 22 6Z"/><path d="M22 26C14 26 10 32 10 38M22 26C30 26 34 32 34 38"/><circle cx="22" cy="40" r="1.5"/><circle cx="0" cy="22" r="2"/><circle cx="44" cy="22" r="2"/></svg>';
  const valance = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30"><path d="M0 7H24V9C24 16 18 21 12 21C6 21 0 16 0 9Z" fill="#F3E6CC" stroke="#C9A45F" stroke-width=".8"/><path d="M3 9C3 14 7 18 12 18C17 18 21 14 21 9" fill="none" stroke="#D8BD84" stroke-width=".6"/><path d="M0 9V12" stroke="#C9A45F"/><circle cx="0" cy="14" r="2" fill="#C9A45F"/><circle cx="24" cy="14" r="2" fill="#C9A45F"/><circle cx="12" cy="24" r="1.6" fill="#B08A44"/></svg>';
  root.style.setProperty('--paper', url(paper));
  root.style.setProperty('--jaali', url(jaali));
  root.style.setProperty('--valance', url(valance));
  root.style.setProperty('--lining', `${url(damask)},linear-gradient(170deg,#7A2A40,#5A1A2B)`);

  $$('[data-seal]').forEach((el) => {
    el.innerHTML = '<img src="art/seal.webp" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;display:block">';
  });
}
