# APEC Visits — Registration Home Page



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

1. **Hero** — Academic and Workfield worlds collide on scroll, then the glowing green timeline
   reveals with "A new timeline has revealed!"
2. **Timeline** — the single glowing green path. `APEC Visits` is the active anomaly: a spinning
   **APEC-red** conic border around a black void. Four dotted sub-branches (Electrical, Mechanical,
   Civil, Architecture) reveal their sub-departments on hover, tap or keyboard focus.
3. **Register CTA** — the red rift-framed registration block.
4. **FAQ** — short field-visit notes.
5. **Footer** — APEC wordmark, partner logos and contact handles.

Removed from the page: "Why this edition?", the visit journey, destinations, the IT prototype lab,
and all non-Visits timeline branches.

## File map

```
index.html                     fonts, meta, mount point
vite.config.js                 React + Tailwind + single-file build
public/logos/                  partner logos supplied by the APEC team
src/
  main.jsx                     React entry
  App.jsx                      section order
  data.js                      disciplines, FAQs, partners, REGISTRATION_URL
  index.css                    design tokens, keyframes, rift/HUD styles
  components/
    Navbar.jsx                 responsive nav + mobile menu
    Hero.jsx                   scroll-driven collision + quote
    MultiverseTimeline.jsx     green timeline, red rift, dotted branches + tooltips
    RegisterCTA.jsx            registration call-to-action
    Faq.jsx                    field notes accordion
    Footer.jsx                 logo, partner images, contact
    Logo.jsx                   SVG pinwheel + wordmark
    Reveal.jsx                 IntersectionObserver reveal helper
```

## Editing notes

- Set `REGISTRATION_URL` in `src/data.js` to the real form URL before going live.
- The rift color lives in `src/index.css` under `.rift-frame` / `.rift-inner` (APEC red `#d71f2f`
  / `#ef4444`). The timeline itself stays green as the Time Stone accent.
- Partner logo files are in `public/logos/`. Only Alumil and Siemens are shown in the footer strip;
  replace the files there to update them.
- Animations use transform/opacity only, scroll listeners are passive and rAF-throttled, and
  `prefers-reduced-motion` is respected.
