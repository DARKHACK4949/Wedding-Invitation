# Prabhsimran & Aarzoo

A digital wedding invitation built for phones first.

The guest opens a sealed envelope on sage velvet. The wax seal cracks, the flap lifts and the card slides out, then grows into a painted lake palace at dusk framed by a jharokha arch. The lake is live WebGL: it ripples gently, catches the light, and sends rings out wherever the guest touches the water. The invitation ends at the same palace at night, with 3D sky lanterns drifting up through the sky.

## Running it

```bash
npm install
npm run dev       # local preview, also reachable from your phone on the same Wi-Fi
npm run build     # production build in dist/
```

## Deploying

**Vercel (recommended).** On vercel.com choose *Add New > Project*, import this
GitHub repository and press *Deploy*. `vercel.json` already sets everything.
Every push to `main` then redeploys on its own, and pull requests get preview links.

**GitHub Pages** also works: `.github/workflows/deploy.yml` publishes on every push
(Settings > Pages > Source: GitHub Actions).

## Editing the details

| What | Where |
| --- | --- |
| Functions (names, dates, times, venues, dress codes, notes) | `src/data/content.js` |
| Countdown time, hashtag, RSVP date and endpoint | `SITE` in `src/data/content.js` |
| Parents' names and invitation wording | `src/components/Invitation.jsx` |
| Colours and type | `src/styles/main.css` |
| Paintings, florals, seal, illustrations | `public/art/` |

Replies go to a Google Sheet once you follow [docs/RSVP-SETUP.md](docs/RSVP-SETUP.md).

## Type

- **Cormorant Garamond**: the couple's names in spaced capitals, headings, body, every number
- **Pinyon Script**: function names, "with", "Light a diya" and other flourishes
- **Jost**: small labels, buttons and date tabs
- **Noto Serif Gurmukhi**: the ੴ, drawn as a vector so it renders on every phone

## How it is built

React 18 + Vite, GSAP via `@gsap/react` (`useGSAP` scopes and cleans up every
animation), ScrollTrigger, SplitText, DrawSVG, and three.js loaded in the background.

```
src/App.jsx                 phases: splash > envelope > invitation
src/data/content.js         all editable content
src/components/
  Preloader.jsx             monogram draws itself
  Envelope.jsx              seal cracks, flap lifts, card glides out
  Hero.jsx                  canopy, medallions, living lake, names
  Invitation.jsx            formal wording fills in word by word as you scroll
  SaveTheDate.jsx           gold-leaf scratch card and calendar heart
  Countdown.jsx
  Functions.jsx             pinned stacked deck, date tabs with a filling rail, flip for details
  Sweet.jsx                 side picker and notes carousel
  Rsvp.jsx                  form, Google Sheet posting, wax-seal stamp
  Finale.jsx                night palace, 3D lanterns, light a diya
src/lib/
  lake.js                   WebGL water shader over the painting
  lanterns.js               WebGL sky lanterns, including those released by guests
  fx.js, textures.js, gsap.js
```

WebGL starts only on capable devices and renders only while on screen.
`prefers-reduced-motion` turns the deck into a plain list and removes ambient motion.
