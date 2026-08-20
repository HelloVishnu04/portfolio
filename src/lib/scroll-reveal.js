// src/lib/scroll-reveal.js
// ----------------------------------------------------------------------------
// Reveal engine: wires Scroll.js + Motion UI together.
//
// scroll.js is a tiny jQuery plugin: on `init()` it snapshots every `.scroll`
// element, then on scroll adds an `active` class to the topmost one that has
// crossed into view (one-shot reveals, staggered by `delay`). Crucially it
// references bare `$('body')` / `$(window)` at *module-eval* time, so jQuery
// must already be installed on `window` before this module's dynamic import
// runs — hence the `import $ from 'jquery'` at the top.
//
// Motion UI's CSS (motion-ui.css, imported in motion.js) hides an element that
// carries `.mui-enter` + a named animation class (`.fade-in`, `.slide-in-up`,
// …) and animates it once `.mui-enter-active` is appended. So we simply tell
// scroll.js to use `.mui-enter-active` as its trigger class — one class
// addition drives the whole reveal, with Motion UI owning the transition.
// ----------------------------------------------------------------------------
import $ from 'jquery';

// Install jQuery for scroll.js (and optionally Motion UI's JS helpers).
if (typeof window !== 'undefined') {
  window.jQuery = $;
  window.$ = $;
}

let inited = false;

/**
 * Plant Motion UI's hidden base state on every not-yet-prepared `.scroll`
 * element: `.mui-enter` + the named animation from its `data-reveal` attribute
 * (defaulting to `fade-in`). Idempotent via a data-mui-ready guard.
 */
export function markRevealElements(scope = document) {
  const els = scope.querySelectorAll('.scroll:not([data-mui-ready])');
  els.forEach((el) => {
    const anim = el.dataset.reveal || 'fade-in';
    el.classList.add('mui-enter', anim, 'is-reveal');
    el.dataset.muiReady = 'true';
  });
  return els.length;
}

/**
 * Boot the reveal engine. Call AFTER renderApp() has placed `.scroll` elements
 * into the DOM. In-view elements become visible immediately (no FOHC);
 * below-fold elements animate in as the user scrolls.
 */
export async function initReveal() {
  // 1. Plant the hidden base state on every reveal element (synchronous).
  markRevealElements();

  if (inited) return;
  inited = true;

  try {
    // 2. Lazy-import scroll.js. window.$ is set above, so its top-level
    //    $('body') / $(window) calls resolve without error.
    const mod = await import('scroll.js');
    const init = mod.init || (mod.default && mod.default.init);

    if (typeof init !== 'function') {
      throw new Error('scroll.js did not expose init()');
    }

    // 3. Hand scroll.js the trigger class Motion UI expects.
    init({
      selector: '.scroll',
      active: 'mui-enter-active', // Motion UI's transition "end" trigger
      delay: 80, // ms stagger between sequential reveals
      delayHorizontal: 60,
      gap: 0.15, // reveal when an element is 15% above the viewport bottom
      priority: 'scroll-priority', // elements with this class reveal first
    });
  } catch (e) {
    // Fallback: if scroll.js fails to load, drop the hidden base state so the
    // `.fade-in` / `.slide-in-up` classes (no standalone styles) resolve to
    // visible instead of trapping content as opacity:0.
    document.querySelectorAll('.scroll[data-mui-ready]').forEach((el) => {
      el.classList.remove('mui-enter');
    });
    console.warn('scroll.js unavailable; reveals shown immediately.', e);
  }
}
