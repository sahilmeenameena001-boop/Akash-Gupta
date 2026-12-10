// Generates every HTML page from src/content.mjs and writes pages.json for Vite.
// Run with `npm run pages` (also runs automatically before `npm run dev` and `npm run build`).
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { site, values, statutes, hcMatters, hcSteps, forums, exhibits, preamble, steps, practice, faqs, disclaimer, credits } from '../src/content.mjs';
import { LOGOS, NAME, NAME_VIEWBOX, CHAMBERS, CHAMBERS_VIEWBOX } from '../src/marks.js';

const ROOT = join(import.meta.dirname, '..');
const YEAR = new Date().getFullYear();
const FONTS = 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Lato:wght@300;400;700&display=swap';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const round = (d) => d.replace(/(\.\d)\d+/g, '$1');

/* ---------- marks and lettering ---------- */
const LOGO = LOGOS[site.logo];
// The mark is defined once per page in a sprite and reused with <use>. The loader draws its own copy.
const markSymbol = () =>
  LOGO.cut
    ? `<mask id="mk-cut"><rect width="100" height="100" fill="#fff"/><path d="${round(LOGO.cut)}"/></mask><symbol id="mk" viewBox="0 0 100 100"><path d="${round(LOGO.d)}" mask="url(#mk-cut)"/></symbol>`
    : `<symbol id="mk" viewBox="0 0 100 100"><path d="${round(LOGO.d)}"/></symbol>`;
const mark = (cls = '') => `<svg class="mk ${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#mk"/></svg>`;
const glyphs = (vb, paths, cls, label) => `<svg class="${cls}" viewBox="${vb}" role="img" aria-label="${esc(label)}">${paths.map((d) => `<path class="g" d="${round(d)}"/>`).join('')}</svg>`;
const wordmark = (cls = '') => `<span class="wordmark ${cls}">${glyphs(CHAMBERS_VIEWBOX, CHAMBERS, 'wm-chambers', 'Chambers of')}${glyphs(NAME_VIEWBOX, NAME, 'wm-name', site.name)}</span>`;
const sprite = () => `<svg class="sprite" width="0" height="0" aria-hidden="true"><defs>${markSymbol()}</defs></svg>`;

const arrow = `<svg class="ic-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const roll = (t) => `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
const btn = (href, label, variant = 'solid') => `<a class="btn btn-${variant}" href="${href}" data-magnetic>${roll(label)}<span class="btn-ic">${arrow}</span></a>`;
const eyebrow = (text, n) => `<p class="eyebrow" data-reveal>${n ? `<span class="eb-n">${n}</span>` : ''}<span class="eb-t">${text}</span></p>`;
const title = (tag, html, cls = '') => `<${tag} class="title ${cls}" data-split>${html}</${tag}>`;
const img = (name, alt = '', extra = '') => `<img src="/images/${name}.webp" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
// A photograph with the slatted-light treatment: the blinds motif of the site.
const lit = (name, alt, cls = '', extra = '') => `<figure class="lit ${cls}" data-lit>${img(name, alt, extra)}<span class="lit-slats" aria-hidden="true"></span></figure>`;

const NAV = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/practice/', 'Practice'],
  ['/contact/', 'Contact'],
];

/* ---------- legal procedures are written as proper nouns ---------- */
// Longest phrases first, so "Special Leave Petitions" wins over shorter matches.
const PROCEDURES = [
  'special leave petitions', 'special leave petition', 'writ petitions', 'writ petition', 'quashing of firs', 'quashing',
  'regular bail', 'anticipatory bail', 'interim bail', 'bail', 'criminal trials', 'criminal trial', 'criminal appeals', 'criminal appeal',
  'civil appeals', 'civil appeal', 'civil suits', 'civil suit', 'recovery suits', 'recovery suit', 'summary suits', 'summary suit',
  'injunctions', 'injunction', 'declarations', 'specific performance', 'execution of decrees', 'legal notices', 'legal notice', 'legal demand notices', 'legal demand notice',
  'divorce', 'judicial separation', 'child custody', 'custody', 'guardianship', 'maintenance', 'interim maintenance', 'alimony', 'domestic violence', 'mediation', 'arbitration',
  'title due diligence', 'partition', 'possession suits', 'consumer complaints', 'consumer complaint', 'medical negligence', 'service matters',
  'section 138 complaints', 'cheque dishonour', 'compounding', 'revisions',
].sort((a, b) => b.length - a.length);
const SMALL = new Set(['and', 'of', 'in', 'the', 'to', 'for', 'on', 'under']);
const proper = (m) =>
  m.replace(/[A-Za-z]+/g, (w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w === w.toUpperCase() && w.length > 1 ? w : w[0].toUpperCase() + w.slice(1)));
const PROC_RE = new RegExp(String.raw`(?<![\w-])(` + PROCEDURES.map((p) => p.replace(/ /g, String.raw`\s+`)).join('|') + String.raw`)(?![\w-])`, 'gi');
// Applies to visible text in <body> only: never to tags, attributes, scripts or SVG.
function capitaliseProcedures(html) {
  const at = html.indexOf('<body');
  let skip = 0;
  const body = html.slice(at).split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      if (/^<(script|style|svg)\b/i.test(part) && !part.endsWith('/>')) skip++;
      else if (/^<\/(script|style|svg)>/i.test(part)) skip = Math.max(0, skip - 1);
      return part;
    }
    return skip ? part : part.replace(PROC_RE, proper);
  });
  return html.slice(0, at) + body.join('');
}

/* ---------- shared chrome ---------- */
function head({ title: t, description, path }) {
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#121a2b">
<link rel="canonical" href="${site.url}${path}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${site.url}/images/sc-facade.webp">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<script>(function(d){d.classList.add('js');try{var s=sessionStorage;if(!s.getItem('ag-loaded'))d.classList.add('first-visit');if(s.getItem('ag-leave'))d.classList.add('arriving');}catch(e){}})(document.documentElement)</script>
<script type="module" src="/src/main.js"></script>
</head>`;
}

const SLATS = 9;
const chrome = () => `${sprite()}
<a class="skip" href="#main">Skip to content</a>
<div class="loader" aria-hidden="true">
  <div class="ld-stage">
    <svg class="ld-mark" viewBox="0 0 100 100">${LOGO.cut ? `<defs><mask id="ld-cut"><rect width="100" height="100" fill="#fff"/><path d="${round(LOGO.cut)}"/></mask></defs>` : ''}<path class="ld-path" d="${round(LOGO.d)}"${LOGO.cut ? ' mask="url(#ld-cut)"' : ''}/></svg>
    ${wordmark('ld-word')}
  </div>
  <p class="ld-count"><span data-ld-count>00</span></p>
</div>
<div class="shutter" aria-hidden="true">${'<i></i>'.repeat(SLATS)}</div>
<div class="progress" aria-hidden="true"><i></i></div>
<div class="grain" aria-hidden="true"></div>
<div class="cursor" aria-hidden="true"><div class="cursor-ring"><span class="cursor-label"></span></div><div class="cursor-dot"></div></div>`;

function header(path) {
  const on = (href) => (href === '/' ? path === '/' : path.startsWith(href));
  return `
<header class="header" data-header>
  <div class="header-inner">
    <a class="brand" href="/" aria-label="${esc(site.firm)}, home">${mark('brand-mark')}${wordmark()}</a>
    <nav class="nav" aria-label="Main">
      ${NAV.map(([href, label]) => `<a href="${href}"${on(href) ? ' aria-current="page"' : ''}>${roll(label)}</a>`).join('')}
    </nav>
    <a class="btn btn-small header-cta" href="/contact/" data-magnetic>${roll('Let’s talk')}<span class="btn-ic">${arrow}</span></a>
    <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" data-burger><span></span><span></span></button>
  </div>
</header>
<div class="menu" data-menu aria-hidden="true">
  <div class="menu-slats">${'<i></i>'.repeat(6)}</div>
  <div class="menu-inner">
    <ol class="menu-links">
      ${NAV.map(([href, label], i) => `<li><a href="${href}"><span class="ml-n">${ROMAN[i]}</span><span class="ml-t">${label}</span></a></li>`).join('')}
    </ol>
    <div class="menu-foot">${mark('menu-mark')}<p>${esc(site.role)}<br>${esc(site.city)}</p></div>
  </div>
</div>`;
}

const contactLines = () =>
  [
    site.phone && `<a href="tel:${site.phone.replace(/\s/g, '')}">${esc(site.phone)}</a>`,
    site.email && `<a href="mailto:${site.email}">${esc(site.email)}</a>`,
    site.address && `<span>${esc(site.address)}</span>`,
  ]
    .filter(Boolean)
    .join('');

const creditLine = ([what, who, url, lic, licUrl]) =>
  `<li><a href="${url}" target="_blank" rel="noopener">${esc(what)}</a>: ${esc(who)}, ${licUrl ? `<a href="${licUrl}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}</li>`;

function footer() {
  return `
<section class="cta" data-theme="dark">
  ${lit('ag-speaking', '', 'cta-photo')}
  <div class="wrap cta-inner">
    ${mark('cta-mark')}
    ${title('h2', 'Tell us about <em>your matter.</em>', 'cta-title')}
    <p class="cta-text" data-reveal>A first conversation is confidential, and you will leave it knowing your options and the next step.</p>
    <div class="cta-actions" data-reveal>${btn('/contact/', 'Request a consultation', 'light')}</div>
  </div>
</section>
<footer class="footer" data-theme="dark">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <a href="/" aria-label="${esc(site.firm)}, home">${mark('footer-mark')}${wordmark('footer-word')}</a>
        <p class="footer-quote">${esc(site.tagline)}</p>
      </div>
      <nav class="footer-nav" aria-label="Footer">
        <p class="fn-h">Chambers</p>
        ${NAV.map(([href, label]) => `<a href="${href}">${roll(label)}</a>`).join('')}
      </nav>
      <nav class="footer-nav" aria-label="Practice areas">
        <p class="fn-h">Practice</p>
        ${practice.map((p) => `<a href="/practice/${p.slug}/">${roll(esc(p.title))}</a>`).join('')}
      </nav>
      <div class="footer-nav">
        <p class="fn-h">Courts</p>
        ${forums.map(([n]) => `<span>${esc(n)}</span>`).join('')}
        <p class="fn-h fn-gap">Chambers</p>
        ${contactLines() || `<span>${esc(site.city)}</span>`}
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${YEAR} ${esc(site.firm)}</p>
      <p class="footer-note">This website is for information only and is not advertising or solicitation, as required by the Bar Council of India. Nothing here is legal advice. <button type="button" class="link-btn" data-disclaimer-open>Read the disclaimer</button></p>
      <button type="button" class="to-top" data-to-top aria-label="Back to top">${arrow}</button>
    </div>
    <details class="credits">
      <summary>Photograph credits</summary>
      <ul>${credits.map(creditLine).join('')}</ul>
      <p>Photographs are cropped and toned for this site; adaptations of CC BY-SA photographs are shared under the same licence.</p>
    </details>
  </div>
</footer>
<div class="disclaimer" data-disclaimer data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="dc-title" hidden>
  <div class="dc-card">
    <div class="dc-body" data-lenis-prevent>
      ${mark('dc-mark')}
      <h2 id="dc-title">Disclaimer</h2>
      <p>${disclaimer[0]}</p>
      <ul>${disclaimer.slice(1).map((d) => `<li>${d}</li>`).join('')}</ul>
    </div>
    <div class="dc-foot">
      <button type="button" class="btn btn-solid" data-disclaimer-agree>${roll('I agree')}<span class="btn-ic">${arrow}</span></button>
    </div>
  </div>
</div>`;
}

const page = (meta, body) =>
  capitaliseProcedures(`${head(meta)}
<body data-page="${meta.id}">
${chrome()}
${header(meta.path)}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>
`);

/* ---------- sections ---------- */
const pageHero = (kicker, heading, text, photo, crumbs = []) => `
<section class="ph" data-theme="dark">
  ${lit(photo, '', 'ph-photo', ' fetchpriority="high"')}
  <div class="wrap ph-inner">
    ${crumbs.length ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${crumbs.map(([href, label]) => `<i>/</i>${href ? `<a href="${href}">${label}</a>` : `<span>${label}</span>`}`).join('')}</nav>` : ''}
    <p class="ph-kicker" data-hero-in>${kicker}</p>
    <h1 class="ph-title" data-hero-lines>${heading}</h1>
    ${text ? `<p class="ph-text" data-hero-in>${text}</p>` : ''}
  </div>
</section>`;

const practiceIndex = (n, full = false) => `
<section class="toc-sec" id="practice">
  <div class="wrap">
    <div class="sec-head">
      <div>${eyebrow('Practice areas', n)}${title('h2', 'The <em>chapters</em> of the practice')}</div>
      <p class="muted" data-reveal>Six areas, one way of working: every matter is read closely, argued clearly and explained plainly.</p>
    </div>
    <ol class="toc" data-toc>
      ${practice
        .map(
          (p, i) => `
      <li><a class="toc-row" href="/practice/${p.slug}/" data-cursor="Read" data-preview="/images/${p.image}.webp">
        <span class="toc-n">§ ${pad(i + 1)}</span>
        <span class="toc-tt"><span class="toc-t">${esc(p.title)}</span><span class="toc-tag">${esc(p.tagline)}</span></span>
        <span class="toc-dots" aria-hidden="true"></span>
        <span class="toc-s">${esc(p.short)}</span>
        <span class="toc-ic">${arrow}</span>
        <span class="toc-light" aria-hidden="true"></span>
      </a></li>`
        )
        .join('')}
    </ol>
    ${full ? '' : `<div class="toc-foot" data-reveal>${btn('/practice/', 'All practice areas', 'outline')}</div>`}
  </div>
  <div class="toc-preview" aria-hidden="true"><img alt="" src="/images/${practice[0].image}.webp"><span class="lit-slats"></span></div>
</section>`;

const faqSection = (items, n, heading = 'Common <em>questions</em>') => `
<section class="faq">
  <div class="wrap faq-grid">
    <div>${eyebrow('Frequently asked', n)}${title('h2', heading)}</div>
    <div class="faq-list" data-faq>
      ${items
        .map(
          ([q, a], i) => `
      <div class="faq-item">
        <button class="faq-q" type="button" aria-expanded="false"><span class="faq-n">${pad(i + 1)}</span><span class="faq-t">${esc(q)}</span><span class="faq-ic" aria-hidden="true"></span></button>
        <div class="faq-a"><div><p>${esc(a)}</p></div></div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>`;

const founder = (n, more = false) => `
<section class="founder">
  <div class="wrap fd-grid">
    <figure class="fd-photo${site.portrait ? '' : ' is-empty'}" data-lit data-tilt>
      ${site.portrait ? `<img src="${more && site.portraitAlt ? site.portraitAlt : site.portrait}" alt="${esc(site.name)}, ${esc(site.role)}" loading="lazy" decoding="async">` : `<div class="fd-placeholder">${mark('fd-ph-mark')}<span>Portrait to follow</span></div>`}
      <span class="lit-slats" aria-hidden="true"></span>
    </figure>
    <div class="fd-text">
      ${eyebrow('The advocate', n)}
      <h2 class="fd-name" data-split>${esc(site.name)}</h2>
      <p class="fd-role" data-reveal>${esc(site.role)}, ${esc(site.city)}</p>
      <p data-reveal>${esc(site.name)} leads the chambers and handles each matter personally, from the first conversation to the final order. His approach is simple: read everything, choose the remedy deliberately, and explain each step in plain language.</p>
      ${more ? `<p data-reveal>The chambers acts for individuals and businesses in arbitration, cheque bounce, civil, commercial, criminal and constitutional matters, with much of its work before the High Court.</p>` : ''}
      <dl class="fd-facts" data-reveal>
        <div><dt>Education</dt><dd>${site.education.map(esc).join('<br>')}</dd></div>
        <div><dt>Practice</dt><dd>${practice.map((p) => esc(p.title)).join(' · ')}</dd></div>
        ${site.linkedin ? `<div><dt>Profile</dt><dd><a class="u-link" href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a></dd></div>` : ''}
      </dl>
      <ul class="fd-values" data-reveal>${values.map(([v]) => `<li>${v}</li>`).join('')}</ul>
      ${more ? '' : btn('/about/', 'About the chambers', 'outline')}
    </div>
  </div>
</section>`;

const stepsSection = (n) => `
<section class="steps" data-theme="dark">
  <div class="wrap">
    <div class="sec-head">
      <div>${eyebrow('How a matter moves', n)}${title('h2', 'Four steps, <em>no surprises</em>')}</div>
      <p class="muted" data-reveal>Each stage is explained before it begins, and you are updated after every step.</p>
    </div>
    <div class="stack" data-stack>
      ${steps
        .map(
          ([t, d], i) => `
      <article class="stack-card" style="--i:${i}">
        <span class="sc-n">${ROMAN[i]}</span>
        <h3>${t}</h3>
        <p>${d}</p>
        ${mark('sc-mark')}
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

const forumsSection = (n) => `
<section class="forums">
  <div class="wrap">
    <div class="sec-head">
      <div>${eyebrow('Where the chambers appears', n)}${title('h2', 'From the District Courts to the <em>Supreme Court</em>')}</div>
    </div>
    <div class="fo-grid">
      ${forums.map(([f, d], i) => `<article class="fo" data-rise><span class="fo-n">${ROMAN[i]}</span><h3>${f}</h3><p>${d}</p></article>`).join('')}
    </div>
  </div>
</section>`;

const highCourt = (n) => `
<section class="hc" data-theme="dark">
  <div class="hc-glow" aria-hidden="true"></div>
  <div class="wrap">
    <div class="sec-head">
      <div>${eyebrow('Before the High Court', n)}${title('h2', 'Where most of the <em>work is argued</em>')}</div>
      <p class="muted" data-reveal>Four kinds of matter make up much of the practice before the High Court. Each moves through the same five stages.</p>
    </div>
    <div class="hc-grid">
      ${hcMatters.map(([t, d], i) => `<article class="hc-card" data-tilt data-rise><span class="hc-n">${pad(i + 1)}</span><h3>${t}</h3><p>${d}</p><span class="hc-shine" aria-hidden="true"></span></article>`).join('')}
    </div>
    <div class="tl" data-timeline>
      <svg class="tl-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C 120 4, 220 36, 340 20 S 560 4, 680 20 S 880 36, 1000 20"/></svg>
      <ol class="tl-steps">
        ${hcSteps.map(([t, d], i) => `<li class="tl-step"><span class="tl-dot"></span><span class="tl-n">${ROMAN[i]}</span><h4>${t}</h4><p>${d}</p></li>`).join('')}
      </ol>
    </div>
  </div>
</section>`;

const words = (text) => text.split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ');

/* ---------- pages ---------- */
const pages = [];
const add = (path, meta, body) => pages.push({ path, html: page({ ...meta, path }, body) });

add(
  '/',
  { id: 'home', title: `${site.firm} | ${site.role}, ${site.city}`, description: `${site.firm}, ${site.city}: arbitration, cheque bounce, civil, commercial, criminal and writ matters, with clear guidance at every step.` },
  `
<section class="hero" data-theme="dark" data-hero>
  <div class="hero-media">
    <img class="hero-img" src="/images/sc-facade.webp" alt="" fetchpriority="high" decoding="async">
    <canvas class="hero-gl" aria-hidden="true"></canvas>
    <span class="lit-slats hero-slats" aria-hidden="true"></span>
  </div>
  <div class="wrap hero-inner">
    <p class="hero-kicker" data-hero-in>${esc(site.role)} · ${esc(site.city)}</p>
    <h1 class="hero-title" data-hero-lines><span class="hl"><span>Law Chambers</span></span><span class="hl"><span>of <em>${esc(site.name)}</em></span></span></h1>
    <div class="hero-foot">
      <p class="hero-sub" data-hero-in>${esc(site.tagline)} ${esc(site.sub)}</p>
      <a class="hero-link" href="#practice" data-hero-in data-scroll-to>${roll('Explore the practice')}<span class="hero-link-ic">${arrow}</span></a>
    </div>
  </div>
  <ul class="hero-values" data-hero-in>${values.map(([v]) => `<li>${v}</li>`).join('')}</ul>
  <p class="hero-caption" data-hero-in>Exhibit A · The Supreme Court of India, New Delhi</p>
  <div class="hero-scroll" data-hero-in aria-hidden="true"><span>Scroll</span><i></i></div>
</section>

<section class="statement">
  <div class="wrap st-grid">
    <div class="st-side">${eyebrow('The chambers', '01')}
      <div class="ring" data-ring aria-hidden="true">
        <svg class="ring-text" viewBox="0 0 200 200"><defs><path id="ring-path" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs><text><textPath href="#ring-path" textLength="512">${values.map(([v]) => v.toUpperCase()).join(' · ') + ' · '}</textPath></text></svg>
        ${mark('ring-mark')}
      </div>
    </div>
    <p class="st-text" data-words>${words('A practice built on close reading, careful drafting and plain explanation, so that every client knows where they stand, what comes next, and why.')}</p>
  </div>
</section>

<section class="band" aria-label="Statutes the practice works with">
  <div class="band-row" data-band="1">${[0, 1].map(() => `<div class="band-set">${statutes.map((t) => `<span>${esc(t)}</span><i>§</i>`).join('')}</div>`).join('')}</div>
  <div class="band-row band-ghost" data-band="-1">${[0, 1].map(() => `<div class="band-set">${[...statutes].reverse().map((t) => `<span>${esc(t)}</span><i>§</i>`).join('')}</div>`).join('')}</div>
</section>

<section class="exhibits" data-exhibits>
  <div class="ex-pin">
    <div class="wrap ex-head">
      ${eyebrow('Exhibits', '02')}
      ${title('h2', 'What the work <em>stands on</em>')}
      <p class="muted ex-hint" data-reveal>Hover a photograph to look closer.</p>
    </div>
    <div class="ex-track" data-ex-track>
      ${exhibits
        .map(
          (e) => `
      <figure class="ex" data-loupe data-cursor="Look closer">
        <div class="ex-media">${img(e.image, `${e.title}, ${e.place}`)}<span class="lit-slats" aria-hidden="true"></span><span class="loupe" aria-hidden="true"></span></div>
        <figcaption>
          <span class="ex-tag">Exhibit ${e.label}</span>
          <h3>${esc(e.title)}</h3>
          <p class="ex-place">${esc(e.place)}</p>
          <p class="ex-note">${esc(e.note)}</p>
        </figcaption>
      </figure>`
        )
        .join('')}
    </div>
    <div class="ex-progress" aria-hidden="true"><i></i></div>
  </div>
</section>

${practiceIndex('03')}

<section class="preamble" data-theme="dark">
  ${lit('constitution', '', 'pre-photo')}
  <div class="wrap pre-inner">
    ${eyebrow('The Preamble to the Constitution of India', '04')}
    <blockquote class="pre-text" data-words>${words(preamble)}</blockquote>
    <p class="pre-note" data-reveal>Adopted on 26 November 1949. The rights a client asserts, and the duties of every court, begin here.</p>
  </div>
</section>

${founder('05')}

${highCourt('06')}

${forumsSection('07')}

${faqSection(faqs, '08')}`,
);

add(
  '/about/',
  { id: 'about', title: `About | ${site.firm}`, description: `About the ${site.firm}, ${site.city}.` },
  `
${pageHero('About the chambers', 'Close reading. <em>Clear counsel.</em>', `${esc(site.firm)} acts for individuals, families and businesses in ${esc(site.city)}, with one standard of preparation for every matter.`, 'justitia', [[null, 'About']])}

${founder('01', true)}

<section class="values">
  <div class="wrap">
    <div class="sec-head">
      <div>${eyebrow('Values', '02')}${title('h2', 'What the chambers <em>stands on</em>')}</div>
      <p class="muted" data-reveal>Five commitments shape how every matter is run, from the first call to the final order.</p>
    </div>
    <div class="val-grid">
      ${values
        .map(
          ([t, d], i) => `
      <article class="val" data-rise data-tilt>
        <span class="val-n">${ROMAN[i]}</span>
        <h3>${t}</h3>
        <p>${d}</p>
        <span class="val-light" aria-hidden="true"></span>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>

${highCourt('03')}

${stepsSection('04')}

${forumsSection('05')}`,
);

add(
  '/practice/',
  { id: 'practice', title: `Practice areas | ${site.firm}`, description: `Practice areas of the ${site.firm}: ${practice.map((p) => p.title).join(', ')}.` },
  `
${pageHero('Practice areas', 'Six chapters, <em>one standard.</em>', 'From Bail to boardroom contracts, every matter is prepared with the same care.', 'books', [[null, 'Practice']])}
${practiceIndex('01', true)}
${faqSection(faqs, '02')}`,
);

practice.forEach((p, i) => {
  const next = [1, 2, 3].map((k) => practice[(i + k) % practice.length]);
  add(
    `/practice/${p.slug}/`,
    { id: 'area', title: `${p.title} | ${site.firm}`, description: p.short },
    `
${pageHero(`§ ${pad(i + 1)} · Practice area`, esc(p.title), esc(p.short), p.image, [['/practice/', 'Practice'], [null, esc(p.title)]])}

<section class="area-intro">
  <div class="wrap ai-grid">
    <div>
      ${eyebrow('Overview', '01')}
      ${p.intro.map((t, k) => `<p class="${k ? 'ai-p' : 'ai-lead'}" data-reveal>${esc(t)}</p>`).join('')}
    </div>
    <div class="scope">
      <p class="scope-h" data-reveal>What the chambers handles</p>
      <ul class="scope-list">${p.covers.map((c, k) => `<li data-rise><span>${pad(k + 1)}</span>${esc(c)}</li>`).join('')}</ul>
    </div>
  </div>
</section>

${stepsSection('02')}

${faqSection(p.faqs, '03')}

<section class="next-areas">
  <div class="wrap">
    ${eyebrow('Other practice areas', '04')}
    <div class="na-grid">
      ${next
        .map(
          (o) => `
      <a class="na" href="/practice/${o.slug}/" data-cursor="Open">
        ${lit(o.image, '', 'na-photo')}
        <span class="na-body"><span class="na-n">§ ${pad(practice.indexOf(o) + 1)}</span><span class="na-t">${esc(o.title)}</span><span class="na-ic">${arrow}</span></span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>`,
  );
});

add(
  '/contact/',
  { id: 'contact', title: `Contact | ${site.firm}`, description: `Request a consultation with the ${site.firm}, ${site.city}.` },
  `
${pageHero('Contact', 'Tell us about <em>your matter.</em>', 'Share a few details and the chambers will respond with a clear next step. Everything you send is treated in confidence.', 'sc-dome', [[null, 'Contact']])}

<section class="contact">
  <div class="wrap contact-grid">
    <div class="contact-info">
      ${eyebrow('The chambers', '01')}
      ${title('h2', `${esc(site.city)}.`)}
      <dl class="info-list" data-reveal>
        ${site.phone ? `<div><dt>Telephone</dt><dd><a href="tel:${site.phone.replace(/\s/g, '')}">${esc(site.phone)}</a></dd></div>` : ''}
        ${site.email ? `<div><dt>Email</dt><dd><a href="mailto:${site.email}">${esc(site.email)}</a></dd></div>` : ''}
        ${site.address ? `<div><dt>Office</dt><dd>${esc(site.address)}</dd></div>` : ''}
        ${forums.map(([f]) => `<div><dt>Court</dt><dd>${esc(f)}</dd></div>`).join('')}
      </dl>
    </div>
    <form class="form" data-form novalidate>
      <div class="field" data-reveal><input id="f-name" name="name" required autocomplete="name" placeholder=" "><label for="f-name">Your name</label></div>
      <div class="field" data-reveal><input id="f-phone" name="phone" type="tel" required autocomplete="tel" placeholder=" "><label for="f-phone">Phone number</label></div>
      <div class="field" data-reveal><input id="f-email" name="email" type="email" autocomplete="email" placeholder=" "><label for="f-email">Email (optional)</label></div>
      <div class="field" data-reveal>
        <select id="f-area" name="area" required><option value="" disabled selected></option>${practice.map((p) => `<option>${esc(p.title)}</option>`).join('')}<option>Something else</option></select>
        <label for="f-area">Area of law</label>
      </div>
      <div class="field field-wide" data-reveal><textarea id="f-msg" name="message" rows="5" required placeholder=" "></textarea><label for="f-msg">Briefly, what has happened?</label></div>
      <div class="form-foot" data-reveal>
        <p class="form-note">Please do not send confidential documents through this form. Sending it does not create an advocate–client relationship.</p>
        <button class="btn btn-solid" type="submit" data-magnetic>${roll('Send enquiry')}<span class="btn-ic">${arrow}</span></button>
      </div>
      <p class="form-status" data-form-status role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`,
);

pages.push({
  path: '/404.html',
  html: page(
    { id: 'notfound', path: '/404.html', title: `Page not found | ${site.firm}`, description: 'This page could not be found.' },
    `${pageHero('Error 404', 'This page is <em>not on the record.</em>', 'The page you were looking for has moved or never existed.', 'books-2')}
<section class="nf"><div class="wrap">${btn('/', 'Back to the home page', 'solid')}</div></section>`,
  ),
});

/* ---------- write ---------- */
// practice/ holds generated pages only: clear it so renamed or removed practice areas leave nothing behind.
rmSync(join(ROOT, 'practice'), { recursive: true, force: true });
const entries = [];
for (const { path, html } of pages) {
  const file = path.endsWith('.html') ? path.slice(1) : join(path.slice(1), 'index.html');
  const out = join(ROOT, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  entries.push(file.replace(/\\/g, '/'));
}
writeFileSync(join(ROOT, 'pages.json'), JSON.stringify(entries, null, 2) + '\n');
console.log(`pages: ${entries.length} written`);
