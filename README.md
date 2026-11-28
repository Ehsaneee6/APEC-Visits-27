<<<<<<< HEAD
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
=======
# APEC Site

Mecha / Nexus themed website. React + Vite + React Router + Framer Motion.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run build
```

## Structure
```
src/
  styles/        tokens.css (colors, fonts, spacing) and global.css      -> Member 1
  components/
    ui/          Button, Card, CrtPanel, Placeholder                     -> Member 1
    layout/      Layout, Navbar, Footer, Backdrop                        -> Member 1
  features/
    landing/     HomePage                                                -> Member 2
    results/     ResultsPage                                             -> Member 2
    nexus/       NexusPage, ChoosePage, MultiversePage                   -> Member 3
    forms/       ApplyPage                                               -> Member 4
    admin/       AdminPage                                               -> Member 4
  lib/           API / Supabase client (Phase 2)                         -> Member 4
```
Routes live in `src/App.jsx`. Import with the `@/` alias, e.g. `@/components/ui/Button`.

## Rules
1. Never push to `main`. Branch as `feat/<area>-<thing>` (e.g. `feat/nexus-terminal`) and open a pull request.
2. One owner per folder (see `.github/CODEOWNERS`). Need a change in someone else's folder? Ask them.
3. Shared components and tokens are Member 1's. Request changes in an issue.
4. No hard-coded colors, fonts or spacing. Use the `var(--token)` values in `tokens.css`.
5. Every interactive element is keyboard reachable, with a visible focus ring. Respect `prefers-reduced-motion`.
6. Build with mock data until the backend is ready.
7. Check at phone width (390px) before you ask for review.
>>>>>>> 2f807b57734063dc7dd9919114fb0de16584a9f6
