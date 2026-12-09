# Law Chambers of Akash Gupta

Website for Akash Gupta, Advocate, New Delhi. Built by Shadow Creative Labs.

Vite multipage site. All copy lives in `src/content.mjs`; `scripts/build-pages.mjs` generates every HTML page
(edit the generator, not the HTML). GSAP (ScrollTrigger, SplitText, DrawSVG) and Lenis for motion; the home hero
is a small raw-WebGL shader (`src/hero-gl.js`).

```
npm install
npm run dev       # http://localhost:5181
npm run build     # dist/, then `npm run preview` on :4181
```

## Design: "blue hour"
- Navy `#1f2a44` and cream from the logo; the brand file's slate `#29454d` and blue `#438cc0` as accents;
  brass `#a88a63`. Fonts EB Garamond and Lato (from the brand file).
- Motif: light falling through window blinds. The hero photo is lit by moving bands of light that follow the
  pointer; every photograph carries a slatted-light overlay; the loader, the menu and the page transition are
  shutters (slats). The loader draws the AG mark.
- Home: hero, statement (words light up on scroll), a pinned horizontal "Exhibits" gallery with a loupe,
  the practice index as a book's table of contents, the Preamble, the advocate, stacking process cards,
  forums, FAQ.

## Assets
- Logo: `LOGO/AG1-3.pdf` (three directions). `npm run logo` (needs `pip install pymupdf`) writes `src/marks.js`,
  `public/logo/` and the favicon. The site uses AG3; switch with `site.logo` in `src/content.mjs`.
- Photos: Wikimedia Commons originals in `PHOTOS/library/` (git-ignored; sources in `scripts/commons-credits.json`).
  `npm run photos` (Pillow) crops them, adds clarity and grain and maps them to the navy/cream duotone in
  `public/images/`. Credits are shown in the footer of every page.

## Content
Copy comes from `CONTENT/inex-akash-gupta-v4.json` (INEX research export, git-ignored because it carries internal
metadata). Only blocks marked verified are used: the six practice areas, education, High Court matters and their
procedure, values and LinkedIn. Inferred claims are left out until the client confirms them: Supreme Court
appearances and SLPs, work in the chambers of a senior advocate, the judicial law clerk role, and the
Placement Assistance Council.

## Open items (client to confirm or supply)
- Portrait of Akash Gupta: set `site.portrait` once the photo is in `public/images/` (a placeholder shows now).
- Phone, email, office address, WhatsApp, LinkedIn: empty values are hidden.
- The general-law FAQ answers on each practice page were written by us; worth a read by the advocate.
- Forums: "District Courts, High Court and Supreme Court of India" is assumed; confirm.
- Which logo direction (AG1, AG2 or AG3) the client prefers.
- The template's other copy (CA team, financial advisory, Virtual CFO, AOR standing, "15+ years") belongs to the
  template, not this client, and is deliberately not used.
