# Prabhsimran & Aarzoo

A digital wedding invitation built for phones first.

The guest opens a sealed envelope on sage velvet. The wax seal cracks, the flap lifts and the card slides out, then grows into a painted lake palace at dusk framed by a jharokha arch. The lake is live WebGL: it ripples gently, catches the light, and sends rings out wherever the guest touches the water. The invitation ends at the same palace at night, with 3D sky lanterns drifting up through the sky.

## Running it

```bash
npm install
npm run dev       # local preview, also reachable from your phone on the same Wi-Fi
npm run build     # production build in dist/
```

Pushing to `main` builds and publishes to GitHub Pages automatically
(Settings > Pages > Source: **GitHub Actions**, once).

## Editing the details

| What | Where |
| --- | --- |
| Wedding time for the countdown, hashtag, RSVP endpoint | `src/config.js` |
| Names, parents, venues, timings, dress codes, all wording | `index.html` |
| Colours and type | top of `src/styles/main.css` |
| Paintings, florals, seal, illustrations | `public/art/` |

Replies go to a Google Sheet once you follow [docs/RSVP-SETUP.md](docs/RSVP-SETUP.md).
Until then they are kept only on each guest's own phone.

## How it is built

- **Vite** with plain ES modules, no framework.
- **GSAP** (ScrollTrigger, SplitText, DrawSVG) for every animation.
- **three.js**, loaded in the background while the splash plays:
  - `src/modules/lake.js`: the painting is redrawn with a water shader below the shoreline (layered ripples, warm glints, touch rings).
  - `src/modules/finale.js`: sky lanterns as depth-sorted point sprites drawn in the fragment shader.
- WebGL only starts on capable devices, renders only while on screen, and falls back to the still painting otherwise.
- `prefers-reduced-motion` turns the intro into a simple fade and removes all ambient motion.
- Haptic ticks on Android when the seal cracks, while scratching, and when the RSVP is stamped.

## Structure

```
index.html            all content and SVG symbols
src/main.js           boot order
src/config.js         editable settings
src/modules/
  env.js              gsap setup, helpers, device checks
  textures.js         generated paper, jaali, damask and valance tiles
  fx.js               petal bursts and gold motes
  intro.js            splash, envelope, hero reveal
  lake.js             WebGL lake (three.js)
  sections.js         reveals, scratch card, calendar, countdown, side picker, notes
  rsvp.js             form, validation, Google Sheet posting
  finale.js           WebGL sky lanterns (three.js)
public/art/           artwork (WebP) and the link-preview image
docs/                 RSVP backend script and setup guide
```
