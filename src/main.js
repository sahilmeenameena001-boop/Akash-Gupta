import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { heroLight } from './hero-gl.js';
import { site } from './content.mjs';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, ScrambleTextPlugin, CustomEase);
CustomEase.create('soft', 'M0,0 C0.25,0.75 0.15,1 1,1');
gsap.defaults({ ease: 'soft', duration: 1 });

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => matchMedia('(min-width: 901px)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const store = (k, v) => {
  try {
    return v === undefined ? sessionStorage.getItem(k) : v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v);
  } catch {
    return null;
  }
};

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.2, smoothWheel: true, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.4, offset: typeof y === 'number' ? 0 : -40 }) : (typeof y === 'number' ? window.scrollTo({ top: y }) : y.scrollIntoView()));

/* ---------- shutter: the blinds that open the site and close between pages ---------- */
const slats = () => $$('.shutter i');
function openShutter(delay = 0) {
  return gsap.to(slats(), { scaleY: 0, duration: 0.9, ease: 'power3.inOut', stagger: { each: 0.05, from: 'center' }, delay, onComplete: () => root.classList.remove('arriving') });
}
function transitions() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || /\.\w+$/.test(url.pathname) && !url.pathname.endsWith('.html')) return;
    e.preventDefault();
    if (reduced) return (location.href = url.href);
    store('ag-leave', '1');
    gsap.set(slats(), { transformOrigin: '50% 0%' });
    gsap.fromTo(slats(), { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'power3.in', stagger: { each: 0.04, from: 'edges' }, onComplete: () => (location.href = url.href) });
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) gsap.set(slats(), { scaleY: 0 });
  });
}

/* ---------- loader ---------- */
function loader() {
  const el = $('.loader');
  const first = root.classList.contains('first-visit') && !reduced;
  const arriving = root.classList.contains('arriving');
  store('ag-leave', null);
  if (!first) {
    el.remove();
    if (arriving && !reduced) return openShutter(0.05).then();
    gsap.set(slats(), { scaleY: 0 });
    root.classList.remove('arriving');
    return Promise.resolve();
  }
  store('ag-loaded', '1');
  const path = $('.ld-path', el);
  const count = $('[data-ld-count]', el);
  const n = { v: 0 };
  const tl = gsap.timeline();
  tl.fromTo(path, { drawSVG: '0%', fillOpacity: 0 }, { drawSVG: '100%', duration: 1.8, ease: 'power2.inOut' })
    .to(path, { fillOpacity: 1, strokeOpacity: 0, duration: 0.7 }, '-=0.35')
    .from($$('.ld-word .g', el), { opacity: 0, y: 6, stagger: 0.025, duration: 0.6 }, '-=0.7')
    .to(n, { v: 100, duration: 2.4, ease: 'power1.inOut', onUpdate: () => (count.textContent = pad(Math.round(n.v))) }, 0)
    .to(el, { opacity: 0, duration: 0.6, onComplete: () => el.remove() }, '+=0.15')
    .add(openShutter(), '<');
  return tl.then();
}
const pad = (v) => String(v).padStart(2, '0');

/* ---------- header and menu ---------- */
function header() {
  const h = $('[data-header]');
  let last = 0;
  const onScroll = (y) => {
    h.classList.toggle('is-scrolled', y > 40);
    h.classList.toggle('is-hidden', y > last && y > 400 && !root.classList.contains('menu-open'));
    last = y;
    // Light header text over dark sections.
    const probe = 36;
    const dark = $$('[data-theme="dark"]').some((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    h.classList.toggle('on-dark', dark);
  };
  lenis ? lenis.on('scroll', ({ scroll }) => onScroll(scroll)) : addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);

  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const tl = gsap
    .timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo($$('.menu-slats i', menu), { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'power3.inOut', stagger: 0.05, transformOrigin: '50% 0%' })
    .from($$('.menu-links a', menu), { yPercent: 110, duration: 0.8, stagger: 0.07 }, '-=0.2')
    .from($('.menu-foot', menu), { opacity: 0, duration: 0.6 }, '-=0.5');
  burger.addEventListener('click', () => {
    const open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    if (open) {
      lenis?.stop();
      tl.timeScale(1).play();
    } else {
      lenis?.start();
      tl.timeScale(1.6).reverse();
    }
  });
}

/* ---------- reveals ---------- */
function reveals() {
  $$('[data-reveal]').forEach((el) => gsap.from(el, { y: 26, opacity: 0, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
  $$('[data-split]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' });
    gsap.from(split.lines, { yPercent: 105, duration: 1.2, stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });
  ScrollTrigger.batch('[data-rise]', { start: 'top 90%', once: true, onEnter: (b) => gsap.from(b, { y: 40, opacity: 0, duration: 1, stagger: 0.08 }) });
  // Words light up one by one as the passage scrolls through the middle of the screen.
  $$('[data-words]').forEach((el) => {
    gsap.fromTo($$('.w', el), { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 } });
  });
  // Photographs: the slatted light drifts across each one as it scrolls.
  $$('[data-lit]').forEach((f) => {
    const s = $('.lit-slats', f);
    if (s) gsap.fromTo(s, { backgroundPositionX: '0px' }, { backgroundPositionX: '220px', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------- hero ---------- */
function hero(intro) {
  const el = $('[data-hero]');
  const ph = $('.ph');
  const target = el || ph;
  if (!target) return;
  const lines = $('[data-hero-lines]', target);
  const fades = $$('[data-hero-in]', target);
  // Home: each line is already wrapped (.hl > span). Page heroes: split into masked lines.
  let rows = [];
  if (lines) {
    // Characters rise out of masked lines, coming into focus as they land.
    const split = SplitText.create($$('.hl > span', lines).length ? $$('.hl > span', lines) : lines, { type: 'lines,chars', mask: 'lines', linesClass: 'line', charsClass: 'ch' });
    rows = split.chars;
  }
  if (!reduced) gsap.set(rows, { yPercent: 115, filter: 'blur(8px)' });
  if (!reduced) gsap.set(fades, { opacity: 0, y: 20 });
  intro.then(() => {
    if (reduced) return;
    const tl = gsap.timeline();
    if (rows.length) tl.to(rows, { yPercent: 0, filter: 'blur(0px)', duration: 1.3, stagger: { each: 0.028, from: 'start' }, ease: 'expo.out' });
    tl.to(fades, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, '-=1');
  });

  // Scroll: the photograph sinks slower than the page.
  const media = $('.hero-media, .ph-photo', target);
  if (media && !reduced) gsap.to(media, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: target, start: 'top top', end: 'bottom top', scrub: true } });

  if (!reduced) {
    const inner = $('.hero-inner, .ph-inner', target);
    gsap.to(inner, { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: target, start: 'top top', end: 'bottom top', scrub: true } });
    if (finePointer && lines) {
      const tx = gsap.quickTo(lines, 'x', { duration: 1.2, ease: 'power3' });
      const ty = gsap.quickTo(lines, 'y', { duration: 1.2, ease: 'power3' });
      target.addEventListener('pointermove', (e) => (tx((e.clientX / innerWidth - 0.5) * -18), ty((e.clientY / innerHeight - 0.5) * -10)));
    }
  }

  if (!el) return;
  const canvas = $('.hero-gl', el);
  if (reduced) return;
  const light = heroLight(canvas, '/images/sc-facade.webp', { reduced });
  if (!light) return;
  light.loaded.then(() => {
    el.classList.add('gl-on');
    light.start();
    intro.then(() => gsap.to(light.state, { intro: desktop() ? 1 : 0.6, duration: 2.6, ease: 'power2.out' }));
  });
  ScrollTrigger.create({
    trigger: el,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (s) => (light.state.scroll = s.progress),
    onToggle: (s) => light.setVisible(s.isActive),
  });
  if (finePointer) el.addEventListener('pointermove', (e) => light.pointer(e.clientX / innerWidth, e.clientY / innerHeight));
}

/* ---------- effects: cursor, progress, statute band, values ring, blinds reveals, tilt, timeline ---------- */
function effects() {
  // Reading progress.
  const bar = $('.progress i');
  if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Cursor: a ring that trails the pointer and names what a click will do.
  const cur = $('.cursor');
  if (cur && finePointer && !reduced) {
    root.classList.add('has-cursor');
    const ring = $('.cursor-ring', cur), dot = $('.cursor-dot', cur), label = $('.cursor-label', cur);
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    addEventListener('pointermove', (e) => (rx(e.clientX), ry(e.clientY), dx(e.clientX), dy(e.clientY), cur.classList.add('on')));
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cursor], a, button, summary, select, input, textarea');
      cur.classList.toggle('is-link', !!t);
      const text = t?.dataset?.cursor || '';
      label.textContent = text;
      cur.classList.toggle('has-label', !!text);
    });
    addEventListener('pointerdown', () => cur.classList.add('down'));
    addEventListener('pointerup', () => cur.classList.remove('down'));
  }

  // Statute band: two rows drifting in opposite directions, quickening with the scroll.
  const rows = $$('[data-band]');
  if (rows.length && !reduced) {
    const loops = rows.map((r) => {
      const dir = +r.dataset.band;
      const set = $('.band-set', r);
      const tw = gsap.fromTo(r, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 60, ease: 'none', repeat: -1 });
      return tw;
    });
    let boost = 0;
    ScrollTrigger.create({ trigger: '.band', start: 'top bottom', end: 'bottom top', onUpdate: (st) => (boost = Math.min(Math.abs(st.getVelocity()) / 300, 6)) });
    gsap.ticker.add(() => {
      boost *= 0.92;
      loops.forEach((l) => l.timeScale(1 + boost));
    });
  }

  // Values ring: turns slowly, and faster as you scroll past.
  $$('[data-ring] .ring-text').forEach((svg) => {
    if (reduced) return;
    gsap.to(svg, { rotation: 360, duration: 40, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    gsap.fromTo(svg, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, scrollTrigger: { trigger: svg, start: 'top 85%', once: true } });
  });

  // Blinds reveal: every photograph opens like a set of blinds as it comes into view.
  $$('.lit, .fd-photo').forEach((f) => {
    if (reduced || f.closest('.hero') || f.classList.contains('cta-photo') || f.classList.contains('pre-photo')) return;
    const n = 7;
    const blinds = document.createElement('span');
    blinds.className = 'blinds';
    blinds.setAttribute('aria-hidden', 'true');
    blinds.innerHTML = '<i></i>'.repeat(n);
    f.appendChild(blinds);
    const im = $('img', f);
    const inHero = f.classList.contains('ph-photo');
    const tl = gsap.timeline({ paused: !inHero, delay: inHero ? 0.2 : 0 });
    tl.to($$('i', blinds), { scaleY: 0, duration: 1.1, ease: 'power3.inOut', stagger: 0.07 });
    if (im) tl.from(im, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0.1);
    if (!inHero) ScrollTrigger.create({ trigger: f, start: 'top 85%', once: true, onEnter: () => tl.play() });
  });

  // Tilt: cards lean towards the pointer, with a light that follows it.
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach((c) => {
      const rx = gsap.quickTo(c, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: 0.6, ease: 'power3' });
      gsap.set(c, { transformPerspective: 900 });
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        rx((0.5 - y) * 7);
        ry((x - 0.5) * 9);
        c.style.setProperty('--mx', `${x * 100}%`);
        c.style.setProperty('--my', `${y * 100}%`);
      });
      c.addEventListener('pointerleave', () => (rx(0), ry(0)));
    });
  }

  // High Court timeline: the line draws itself and each stage lights up as it is reached.
  $$('[data-timeline]').forEach((t) => {
    const path = $('.tl-line path', t);
    const steps = $$('.tl-step', t);
    if (reduced) return steps.forEach((s) => s.classList.add('on'));
    gsap.fromTo(path, { drawSVG: '0%' }, {
      drawSVG: '100%', ease: 'none',
      scrollTrigger: { trigger: t, start: 'top 80%', end: 'bottom 55%', scrub: 0.6, onUpdate: (st) => steps.forEach((s, i) => s.classList.toggle('on', st.progress >= i / steps.length + 0.02)) },
    });
  });

  // Section glow follows the pointer.
  $$('.hc').forEach((sec) => {
    const g = $('.hc-glow', sec);
    if (!g || !finePointer) return;
    const gx = gsap.quickTo(g, 'x', { duration: 1.4, ease: 'power3' }), gy = gsap.quickTo(g, 'y', { duration: 1.4, ease: 'power3' });
    sec.addEventListener('pointermove', (e) => {
      const r = sec.getBoundingClientRect();
      gx(e.clientX - r.left);
      gy(e.clientY - r.top);
    });
  });

  // Eyebrow labels decode themselves as they appear.
  if (!reduced)
    $$('.eyebrow .eb-t').forEach((t) => {
      const text = t.textContent;
      ScrollTrigger.create({ trigger: t, start: 'top 90%', once: true, onEnter: () => gsap.to(t, { duration: 1.2, scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPRSTUVW§', speed: 0.5, revealDelay: 0.2 } }) });
    });

  // Practice rows and FAQ items arrive one after another, lines drawing in.
  if (!reduced) {
    ScrollTrigger.batch('.toc-row', { start: 'top 92%', once: true, onEnter: (b) => gsap.from(b, { opacity: 0, x: -40, duration: 1, stagger: 0.08 }) });
    ScrollTrigger.batch('.faq-item', { start: 'top 92%', once: true, onEnter: (b) => gsap.from(b, { opacity: 0, y: 24, duration: 0.9, stagger: 0.08 }) });
    $$('.fd-name').forEach((n) => gsap.fromTo(n, { letterSpacing: '0.12em' }, { letterSpacing: '-0.01em', ease: 'none', scrollTrigger: { trigger: n, start: 'top 95%', end: 'top 40%', scrub: true } }));
    $$('.pre-text').forEach((t) => gsap.fromTo($('.pre-photo img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: t.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  }
}

/* ---------- exhibits: a pinned horizontal gallery with a loupe ---------- */
function exhibits() {
  const sec = $('[data-exhibits]');
  if (!sec) return;
  const track = $('[data-ex-track]', sec);
  const bar = $('.ex-progress i', sec);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    const dist = () => track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none' });
    const st = ScrollTrigger.create({
      trigger: sec,
      pin: $('.ex-pin', sec),
      start: 'top top',
      end: () => '+=' + dist(),
      scrub: 0.8,
      animation: tween,
      invalidateOnRefresh: true,
      onUpdate: (s) => gsap.set(bar, { scaleX: s.progress }),
    });
    // Each exhibit settles from a slight tilt-free drift: photos move a little slower than their frames.
    $$('.ex-media img', track).forEach((im) => gsap.fromTo(im, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: im.closest('.ex'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }));
    return () => st.kill();
  });

  if (!finePointer) return;
  $$('[data-loupe]', sec).forEach((fig) => {
    const media = $('.ex-media', fig);
    const lens = $('.loupe', fig);
    const im = $('img', fig);
    lens.style.backgroundImage = `url(${im.currentSrc || im.src})`;
    const Z = 2.4;
    media.addEventListener('pointerenter', () => {
      lens.style.backgroundImage = `url(${im.currentSrc || im.src})`;
      gsap.to(lens, { scale: 1, opacity: 1, duration: 0.45 });
    });
    media.addEventListener('pointerleave', () => gsap.to(lens, { scale: 0.4, opacity: 0, duration: 0.4 }));
    media.addEventListener('pointermove', (e) => {
      const r = media.getBoundingClientRect();
      const ir = im.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      gsap.set(lens, { x, y });
      lens.style.backgroundSize = `${ir.width * Z}px ${ir.height * Z}px`;
      lens.style.backgroundPosition = `${-(e.clientX - ir.left) * Z + 90}px ${-(e.clientY - ir.top) * Z + 90}px`;
    });
  });
}

/* ---------- practice index: a preview that comes into focus beside the cursor ---------- */
function toc() {
  const list = $('[data-toc]');
  if (!list || !finePointer) return;
  const prev = $('.toc-preview');
  const pim = $('img', prev);
  const xTo = gsap.quickTo(prev, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(prev, 'y', { duration: 0.6, ease: 'power3' });
  let shown = false;
  $$('.toc-row', list).forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const src = row.dataset.preview;
      if (!pim.src.endsWith(src)) {
        pim.src = src;
        gsap.fromTo(pim, { filter: 'blur(14px)', scale: 1.15 }, { filter: 'blur(0px)', scale: 1, duration: 0.8 });
      }
      if (!shown) gsap.to(prev, { opacity: 1, scale: 1, duration: 0.5 });
      shown = true;
    });
  });
  list.addEventListener('pointerleave', () => {
    shown = false;
    gsap.to(prev, { opacity: 0, scale: 0.85, duration: 0.4 });
  });
  list.addEventListener('pointermove', (e) => {
    xTo(e.clientX + 30);
    yTo(e.clientY - 110);
  });
}

/* ---------- process: cards that stack as you scroll ---------- */
function stack() {
  $$('[data-stack]').forEach((s) => {
    const cards = $$('.stack-card', s);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      cards.slice(0, -1).forEach((c, i) => {
        gsap.to(c, { scale: 0.92 + i * 0.015, filter: 'brightness(0.72)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 30%', scrub: true } });
      });
    });
  });
}

/* ---------- faq ---------- */
function faq() {
  $$('[data-faq]').forEach((list) => {
    $$('.faq-item', list).forEach((item) => {
      const q = $('.faq-q', item);
      const a = $('.faq-a', item);
      q.addEventListener('click', () => {
        const open = q.getAttribute('aria-expanded') !== 'true';
        $$('.faq-q[aria-expanded="true"]', list).forEach((o) => {
          if (o !== q) {
            o.setAttribute('aria-expanded', 'false');
            gsap.to(o.nextElementSibling, { height: 0, duration: 0.6 });
          }
        });
        q.setAttribute('aria-expanded', open);
        gsap.to(a, { height: open ? 'auto' : 0, duration: 0.7, onComplete: () => ScrollTrigger.refresh() });
      });
    });
  });
}

/* ---------- small details ---------- */
function details() {
  if (finePointer && !reduced) {
    $$('[data-magnetic]').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener('pointerleave', () => (xTo(0), yTo(0)));
    });
  }
  $$('[data-scroll-to]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const t = $(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      scrollTo(t);
    })
  );
  $('[data-to-top]')?.addEventListener('click', () => scrollTo(0));
  // Recalculate pinned sections when images settle in.
  $$('img[loading="lazy"]').forEach((im) => im.complete || im.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }));
}

/* ---------- disclaimer (Bar Council) ---------- */
function disclaimer(intro) {
  const box = $('[data-disclaimer]');
  const key = 'ag-agree';
  let agreed = false;
  try {
    agreed = localStorage.getItem(key) === '1';
  } catch {}
  const open = () => {
    box.hidden = false;
    lenis?.stop();
    gsap.fromTo($('.dc-card', box), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 });
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    $('[data-disclaimer-agree]', box).focus({ preventScroll: true });
  };
  $('[data-disclaimer-agree]', box).addEventListener('click', () => {
    try {
      localStorage.setItem(key, '1');
    } catch {}
    gsap.to(box, { opacity: 0, duration: 0.4, onComplete: () => ((box.hidden = true), lenis?.start()) });
  });
  $$('[data-disclaimer-open]').forEach((b) => b.addEventListener('click', open));
  if (!agreed) intro.then(() => setTimeout(open, 900));
}

/* ---------- contact form ---------- */
function form() {
  const f = $('[data-form]');
  if (!f) return;
  const status = $('[data-form-status]', f);
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach((i) => {
      const bad = !i.value.trim() || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10);
      i.closest('.field').classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      status.textContent = 'Please fill in the highlighted fields.';
      gsap.fromTo(f, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
      return;
    }
    const d = Object.fromEntries(new FormData(f));
    const text = `Enquiry for the ${site.firm}\n\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email || '-'}\nArea: ${d.area}\n\n${d.message}`;
    if (site.whatsapp) {
      open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      status.textContent = 'Thank you. WhatsApp has opened with your message ready to send.';
    } else if (site.email) {
      location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Consultation request: ${d.area}`)}&body=${encodeURIComponent(text)}`;
      status.textContent = 'Thank you. Your email app has opened with your message ready to send.';
    } else {
      status.textContent = 'Thank you. Online enquiries open shortly; the chambers’ contact details will be published here.';
    }
  });
}

/* ---------- boot ---------- */
async function boot() {
  transitions();
  header();
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1800))]);
  const intro = loader();
  await fonts;
  if (!reduced) reveals();
  hero(intro);
  effects();
  exhibits();
  toc();
  stack();
  faq();
  details();
  disclaimer(intro);
  form();
  ScrollTrigger.refresh();
}
boot();
