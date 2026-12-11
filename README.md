# APEC Visits — Registration Home Page

Responsive React + Vite + Tailwind v4 landing page for the APEC Visits registration home page.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>).

```bash
npm run build     # emits dist/index.html plus the logos/ folder
npm run preview   # preview that build
```

## Page sections

1. **Hero** — a red four-blade APEC pinwheel floats on a dark starry void. Hover it to rotate it;
   scroll down to split it into the glowing red timeline backbone.
2. **Timeline** — the red energy line wraps the active **APEC Visits** node and branches into four
   dotted paths: Electrical, Mechanical, Civil and Architecture. Hover, tap or keyboard-focus a
   branch to reveal its sub-departments.
3. **Register CTA** — a red rift-framed registration block.
4. **FAQ** — short field-visit notes.
5. **Footer** — APEC wordmark, partner logos and contact handles.

Removed from the page: "Why this edition?", the visit journey, destinations, the IT prototype lab,
all non-Visits timeline branches, the colliding Academic/Workfield worlds and all non-APEC colors.

## Brand palette

Only these colors are used in the UI:

- APEC Red `#d71f2f`
- Glowing Crimson `#ef4444`
- Deep Void Black `#04030a`
- Crisp White `#ffffff`
- Metallic grays (`#9ca3af`, `#d1d5db`) for secondary text and stars

## File map

```
index.html                     fonts, meta, red pinwheel favicon, mount point
vite.config.js                 React + Tailwind + single-file build
public/logos/                  partner logos supplied by the APEC team
src/
  main.jsx                     React entry
  App.jsx                      section order
  data.js                      disciplines, FAQs, partners, REGISTRATION_URL
  index.css                    palette tokens, keyframes, rift/energy-line styles
  components/
    Navbar.jsx                 responsive nav + mobile menu
    Hero.jsx                   pinwheel split, scroll trigger, energy line
    MultiverseTimeline.jsx     red timeline, active node, dotted branches + reveals
    RegisterCTA.jsx            registration call-to-action
    Faq.jsx                    field notes accordion
    Footer.jsx                 logo, partner images, contact
    Logo.jsx                   SVG pinwheel + wordmark
    Reveal.jsx                 IntersectionObserver reveal helper
```

## Editing notes

- Set `REGISTRATION_URL` in `src/data.js` to the real form URL before going live.
- The rift colors and energy line live in `src/index.css` under `.rift-frame`, `.rift-inner` and
  `.energy-line`. Branch accents come from `DISCIPLINES[].color` in `src/data.js`.
- Partner logo files are in `public/logos/`. Only Alumil and Siemens are shown in the footer strip;
  replace the files there to update them.
- Animations use transform/opacity only, scroll listeners are passive and rAF-throttled, and
  `prefers-reduced-motion` is respected.
