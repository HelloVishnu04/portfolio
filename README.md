# best-modern-cv

A data-driven, motion-rich single-page CV/resume site built with **Vite**, **Morphism**, **Motion UI**, and **Scroll.js**.

> Live data (profile, experience, work, projects, education) lives in `public/data/*.json`, is fetched at runtime, and is transformed into view-models by **Morphism** schemas before being rendered. **Scroll.js** drives scroll-triggered reveals and **Motion UI** owns every transition.

---

## Highlights

- **Zero-runtime icon dependencies** — GitHub & LinkedIn marks were extracted once from `simple-icons` and interface icons from `feather-icons`; the resulting SVGs are committed as static strings in [`src/icons.js`](./src/icons.js), so the dependency tree stays tiny and there are no CDN calls to break.
- **Schema-driven data layer** — raw JSON never reaches the renderer. `src/schemas.js` (Morphism) turns 5 heterogeneous JSON files into uniform view-models (normalising work-acase links, contact channels, and heterogeneous degree/certification shapes). `src/data.js` fetches + transforms in parallel.
- **Scroll.js + Motion UI reveal engine** — every reveal element is a `.scroll` with a `data-reveal="<anim>"` (`fade-in`, `slide-in-up`, `slide-in-left`, …). `src/lib/scroll-reveal.js` plants Motion UI's hidden base class (`.mui-enter` + animation) and hands Scroll.js the trigger class `.mui-enter-active` — exactly the pair Motion UI's CSS expects, so one class addition drives the whole animation.
- **Motion UI JS** for explicit, code-driven motion (the contact-form success toast), and **Typed.js** for the hero typewriter.
- **Custom canvas** node-link background in the hero (rAF, paused on tab-hide, disabled under `prefers-reduced-motion`).
- **Progressive enhancements** — `prefers-reduced-motion`, `prefers-color-scheme` (persisted theme), lazy images (lazySizes), and a dedicated **print-friendly `resume.html`** that re-fetches the same data.
- **Strict dependencies** — `scroll.js@1.0.5` (the real library, not the deprecated `2.0.0` placeholder), `typed.js@2.0.16`, `jquery@3.x`, `motion-ui@2.0.8`, `morphism@1.12.3`.

---

## Stack

| Concern | Choice |
| --- | --- |
| Build / bundler | [Vite](https://vitejs.dev) |
| Data transform | [morphism](https://m.io) (schema objects) |
| Date formatting | [dayjs](https://day.js.org) (inside schemas) |
| Animations (CSS) | [motion-ui](https://zurb.github.io/motion/) (compiled `motion-ui.css`) |
| Animations (JS) | Motion UI `MotionUI.animateIn / animateOut` |
| Scroll reveals | [scroll.js](https://github.com/Emrecan07/scroll.js) `@1.0.5` |
| DOM glue | jQuery (required by scroll.js; set on `window.$` before scroll.js loads) |
| Typewriter | [typed.js](https://github.com/mehph564/typed.js) `@2.0.16` |
| Lazy images | [lazysizes](https://github.com/aFarkas/lazysizes) |
| Icons | static inline SVGs (extracted from `simple-icons` + `feather-icons`) |

---

## Project structure

```
portfolio/
├── public/
│   ├── data/            # the editable "stored data"
│   │   ├── profile.json
│   │   ├── experience.json
│   │   ├── work.json
│   │   ├── projects.json
│   │   └── academic.json
│   ├── favicon.svg
│   └── resume.html      # print-friendly / PDF résumé (re-fetches the same data)
├── src/
│   ├── icons.js         # static SVG icon map (no icon deps at runtime)
│   ├── schemas.js       # Morphism schemas: raw JSON -> view-models
│   ├── data.js          # fetch all 5 JSON files + run schemas -> load()
│   ├── render.js        # pure template functions that consume view-models
│   ├── ui.js            # Typed, theme toggle, nav, scroll-spy, canvas, form
│   ├── main.js          # orchestrator: load -> render -> reveal -> ui
│   ├── lib/
│   │   ├── scroll-reveal.js   # jQuery global + dynamic scroll.js import
│   │   └── motion.js          # re-exports Motion UI CSS + JS API
│   └── styles/          # base, theme, layout, components, animations
├── tests/data.mjs       # validates the Morphism data layer
├── index.html
├── vite.config.js
└── package.json
```

---

## Data layer in action

`public/data/profile.json` is the **source of truth**:

```json
{
  "name": "Vishnu Kumar",
  "title": "Full-Stack & AI/ML Engineer",
  "github": "https://github.com/HelloVishnu04/",
  "linkedin": "https://www.linkedin.com/in/vishnu-kumar-07654a2a1/",
  "email": "dev.vishnu.git@gmail.com",
  "phone": "+91 90278 72285",
  "skills": { "Languages": ["TypeScript", "…"], "Frontend": ["…"], … }
}
```

`src/schemas.js` maps that raw shape to a **view-model** the renderer reads:

```js
export const profileSchema = {
  name: 'name',
  title: 'title',
  // …
  contactLinks: ({ github, linkedin, email, phone }) => [
    { label: 'GitHub', href: github, icon: 'github', tone: 'accent' },
    { label: 'LinkedIn', href: linkedin, icon: 'linkedin', tone: 'accent' },
    { label: email, href: `mailto:${email}`, icon: 'mail', tone: 'neutral' },
    { label: phone, href: `tel:${phone}`, icon: 'phone', tone: 'neutral' },
  ],
  skillGroups: ({ skills }) =>
    Object.entries(skills).map(([label, items]) => ({ label, items: [...items] })),
};
```

So changing `profile.json` re-skins the hero, header, footer, and contact section with no code changes. `experience.json`'s `"2022-03"` → `period: "Mar 2022 — Present"` and `years: "4 yr"` via dayjs inside the schema. `academic.json` unifies degrees and certifications onto a single view-model. The full contract is locked by [`tests/data.mjs`](./tests/data.mjs) (`npm run test:data`).

---

## Development

> Requires Node 20+ (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:5173 — Hot reload enabled
npm run test:data    # validate the Morphism data layer
npm run build        # production bundle in dist/
npm run preview      # preview the production build
```

**On the `scroll.js` deprecation warning:** `npm install` prints
`scroll.js@1.0.5 is deprecated …` — this is expected and harmless. npm's
`latest` tag resolves to `2.0.0`, a placeholder that is *not* the real library;
pinning `1.0.5` (as this project does) is deliberate and correct.

---

## How the pieces fit together at runtime

1. **`main.js`** waits for `DOMContentLoaded`, then `loadData()` → fetches the 5
   JSON files in parallel and runs each through its Morphism schema.
2. **`renderApp(data)`** writes the entire page into `#app` — every reveal
   element carries `class="… scroll"` + `data-reveal`, and every remote image
   carries `class="lazyload" data-src`.
3. **`initReveal()`** (from `src/lib/scroll-reveal.js`) plants `.mui-enter` + the
   named animation on each `.scroll`, then **dynamically** `import('scroll.js')`
   (after installing `window.$ = jQuery`) and calls `Scroll.init({ active:
   'mui-enter-active', … })`. Scroll.js now adds `mui-enter-active` on scroll →
   Motion UI animates it.
4. **`bootUI(data, MotionUI)`** wires Typed.js, the theme toggle, mobile nav,
   scroll-spy, the canvas background, lazySizes, the contact form → Motion UI
   JS toast, and the back-to-top button.

---

## Notes for maintainers

- The icon set is intentionally **static** (`src/icons.js`). To regenerate it you
  no longer need `simple-icons` / `feather-icons` at runtime — they were only
  used once to harvest the SVG paths and are **not** in `package.json`.
- All contact channels required by the brief (GitHub, Mail, Phone, LinkedIn)
  are present in `profile.json` and surfaced as `contactLinks` in the hero,
  footer, and contact section.
- Theme is persisted in `localStorage` under `theme` and respects
  `prefers-color-scheme` on first load.
- `public/resume.html` is a standalone, print-optimised page that fetches the
  same `public/data/*.json` and renders a single-column résumé. The main page's
  `@media print` rules also collapse to a clean print view.

## For projects.json
* {
    "id": 1,
    "title": "SentiScan – NLP Sentiment Engine",
    "description": "Flask microservice serving a Bidirectional LSTM (92.4% accuracy, 50K reviews) with real-time inference endpoints.",
    "thumbnail": "https://images.unsplash.com/photo-1542744095-fcf48d80941d?auto=format&fit=crop&w=500&h=320&q=80",
    "screenshots": [
      "https://images.unsplash.com/photo-1542744095-fcf48d80941d?auto=format&fit=crop&w=1200&h=630&q=80"
    ],
    "technologies": [
      "Flask",
      "NLP",
      "Bidirectional LSTM"
    ],
    "tags": [
      "Machine Learning",
      "API"
    ],
    "links": {
      "github": "https://github.com/HelloVishnu04"
    }
  }
*