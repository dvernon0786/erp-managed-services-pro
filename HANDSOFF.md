# HANDSOFF

Human-facing summary of what was built, what's deployed where, and what's
still open. See `CLAUDE.md` for the technical/architectural reference.

## What was done

1. **Restyled the primary site (erp-managed-services-pro.com)** — all 273
   existing pages migrated in place from a generic light-corporate theme to
   the dark/gold "Cold Sun" design system (source: `Cold-Sun-Design-Playbook.pdf`).
   Done with a one-time script (`scripts/migrate.mjs`) that extracted every
   page's existing copy, tables, list items, and structured data verbatim
   and re-rendered it inside new Cold Sun markup — **no content was
   invented or altered** beyond three specific cleanups (see below).
2. **Fixed three known content bugs** during the same pass:
   - 50 page titles had a broken trailing `...` artifact — stripped.
   - All 9 `pillar/` pages carried a visible internal QA warning banner
     ("This page rests on a provisional keyword attribution...") — removed.
   - Every page linked to `/assessment`, which didn't exist (404) — built a
     real page (see "mailto CTA" below).
3. **Rebuilt the homepage** in the Cold Sun hero/feature-grid/bottom-CTA
   pattern, preserving the existing 6 content cards and copy.
4. **Upgraded the ROI calculator** (`/roi-calculator/application-managed-services/`)
   from static description tables into a real interactive calculator,
   using the exact inputs and formulas already published on that page — no
   new formula was invented. The two source tables remain visible alongside
   the calculator, per the source content rules ("must not hide the
   formula").
5. **Built a second, separate site — erp-consulting-experts.com** — 38 new
   pages (7 pillar guides, 31 ROI-calculator pages) at
   `sites/erp-consulting-experts/`, generated from the page plan at
   `/home/dghost/Desktop/mircosite/enterprise_sites/erp-consulting-experts.md`.
   This is a different company from the primary site — separate identity,
   separate accent color (cool blue `#4FA3D1` vs. the primary's gold
   `#E8B930`), shares only the underlying Cold Sun design chassis
   (neutrals, spacing, component shapes).
6. **Regenerated `sitemap.xml`** for the primary site (274 URLs, includes
   the new `/assessment/`) and created a fresh one for the second site (40
   URLs). Added `robots.txt` to both (previously missing from the repo
   entirely).
7. **Set up Vercel deployment config**: `.vercelignore` for each site so
   they can deploy as two independent Vercel projects from this one repo.

## What's deployed where

Nothing is live yet — this repo is prepared for deployment but the actual
Vercel projects need to be created/connected by you (requires your Vercel
account access):

1. Go to vercel.com → New Project → import this GitHub repo, **twice**
   (once per site):
   - **Project A**: Root Directory = `/` (default). Domain:
     `erp-managed-services-pro.com`.
   - **Project B**: Root Directory = `sites/erp-consulting-experts/`.
     Domain: `erp-consulting-experts.com`.
2. Neither project needs a build command — set Framework Preset to
   "Other" and leave Build Command / Output Directory blank (or Output
   Directory = `.`). Both are plain static HTML.
3. Point each domain's DNS at the corresponding Vercel project once
   created.

## Known gaps / what's NOT done

- **`/assessment` uses a `mailto:` link, not a real booking tool.** This
  was the deliberate, zero-fabrication choice — there's no form backend or
  scheduler account in this repo. A Calendly/Cal.com embed (or a real form
  endpoint) is a reasonable follow-up once you have an account to wire up,
  but shipping a fake-looking scheduler before that exists would be worse
  than the honest `mailto:`.
- **erp-consulting-experts.com's 38 pages are freshly authored copy**, not
  migrated from anywhere — unlike the primary site's re-skin. The content
  follows the same no-fabrication rule (`CONTENT_RULES.md`): all figures
  are stated as ranges with assumptions, not point estimates; no invented
  client names, testimonials, certifications, or partnerships; the
  "hypothetical" framing is implicit in every ROI/cost claim being
  presented as a directional range rather than a specific promise, since
  no real case-study data exists to cite. If real client engagements
  become available later, those pages are the natural place to add a
  genuine case-study section.
- **14 pages in erp-consulting-experts.com carry a `⚠ review` flag** from
  the source keyword plan (provisional keyword attribution — the keyword
  matched the domain's seeds weakly). They were built as specified, but a
  human should confirm topical fit before treating their target keywords
  as settled: `netsuite-implementation-partners`, `odoo-consultant`,
  `netsuite-implementation-services`, `netsuite-erp-consultant`,
  `sage-300-consultants`, `oracle-netsuite-consultant`,
  `acumatica-consultants`, `odoo-implementation`, `erp-implementation-plan`,
  `sap-b1-consultant`, `jd-edwards-consultants`, `jde-consulting-companies`,
  `erp-help`, `epicor-consultant`.
- **Fonts load via Google Fonts `<link>`, not self-hosted.** Simpler to
  implement across 300+ generated pages; self-hosting Inter is a
  reasonable performance fast-follow but not blocking for launch.
- **No CI or automated link-checking is wired up.** Verification for this
  build was done manually (see below) — a lightweight GitHub Action
  running a link-checker on every push would be a good addition before
  this repo sees frequent multi-person edits.
- **The ROI calculator's "provider SLA resolution time" interpretation is
  documented, not silently assumed** — see the comment at the top of
  `assets/js/roi-calculator.js`. The source content's formula table names
  a "provider SLA resolution time" input that doesn't exist as a separate
  field anywhere in the page; the calculator applies the stated 30-60%
  incident-reduction range to the existing "current resolution time"
  input instead. This is an honest, auditable interpretation of existing
  content, not a new claim.

## How to add a new page

See "How to add a new page" in `CLAUDE.md` — different process for each
site (primary site: copy a sibling page by hand; second site: add a row to
the manifest and re-run the generator script).

## How to redeploy

Push to `main` (or whichever branch each Vercel project is connected to)
— both projects auto-deploy independently on push, since neither has a
build step to fail. There's no CI gate currently (see "Known gaps" above).

## Verification performed

- Structural counts confirmed exact per namespace before/after migration
  (compare 54, compliance 20, industry 41, migrate 99, pillar 9,
  platform 48, roi-calculator 1 — all unchanged; +1 new `/assessment/`).
- Every page's JSON-LD block parsed successfully with `JSON.parse` across
  both sites (314 pages total) — no serialization/escaping bugs.
- Regression greps confirmed zero remaining instances of the truncated-title
  artifact, the QA warning banner, and the old light-theme CSS tokens.
- Spot-checked full-page output for one representative page per namespace
  (migrate, pillar, platform, compare, compliance, industry,
  roi-calculator, homepage, assessment) by direct read — confirmed content
  preserved verbatim, components rendering correctly (FAQ accordion,
  fact-grid, tables, CTA blocks).
- Local static server smoke-tested (200 responses for both a content page
  and the shared CSS asset).
- Scanned the second site's authored content for common fabrication
  red-flag phrases ("years of experience", "certified partner",
  "award-winning", "trusted by") — zero hits.
