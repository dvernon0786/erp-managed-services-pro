# CLAUDE.md

Instructions for Claude Code (or any future agent) working in this repo.

## What this repo is

Two independent, static-HTML pSEO consulting sites, deployed on Vercel as
**two separate Vercel projects** from this one GitHub repo:

1. **Primary site** (repo root) — `erp-managed-services-pro.com`. 273 content
   pages (compare/compliance/industry/migrate/pillar/platform/roi-calculator)
   plus homepage and `/assessment/`.
2. **Second site** — `sites/erp-consulting-experts/` —
   `erp-consulting-experts.com`. A separate company/brand, 38 content pages
   (pillar/roi-calculator) plus homepage and `/assessment/`.

Both are **zero-build-tool static HTML**, by design. There is no SSG
framework, no server, no client-side router. Every page is a plain
`index.html` served directly. `package.json` exists **only** to install a
dev-time HTML parser for the one-time migration script under `scripts/` —
it is not a build step and Vercel does not run `npm install` for
deployment purposes (both projects deploy as static output, no build
command needed).

**Do not import assumptions from `BUILD_SPEC.md`/`BUILD_ORDER.md`** if you
ever see those files referenced (they live in a sibling directory,
`/home/dghost/Desktop/mircosite/enterprise_sites/`, and describe a larger,
unrelated 35-microsite Astro/Next.js factory vision). This repo's actual
implementation is the plain-static-HTML approach described here — the two
are not the same project.

## Directory map

```
/                              primary site (erp-managed-services-pro.com)
  compare/ compliance/ industry/ migrate/ pillar/ platform/ roi-calculator/
  assessment/                  mailto-based assessment CTA target
  index.html                   homepage
  sitemap.xml  robots.txt
  .vercelignore                excludes sites/ and scripts/ from this project's deploy

assets/                        SHARED design system, used by the primary site
  css/coldsun.css              all design tokens + component CSS (~15kb)
  js/nav.js                    header/dropdown/hamburger/FAQ behavior
  js/roi-calculator.js         vanilla-JS ROI calculator logic

sites/erp-consulting-experts/  second site (erp-consulting-experts.com) — SELF-CONTAINED
  pillar/ roi-calculator/ assessment/
  index.html  sitemap.xml  robots.txt
  assets/                      its OWN copy of coldsun.css/nav.js/roi-calculator.js,
                                plus assets/theme.css (accent color override)
  .vercelignore                Root Directory for its Vercel project

scripts/                       ONE-TIME migration/generation tools — NOT a build step
  migrate.mjs                  re-skinned the primary site's 273 old pages in place (already run)
  generate-erp-consulting-experts.mjs   generated the second site's 38 pages (already run)
  lib/
    extract.mjs                 per-namespace DOM extractors (primary site migration only)
    render.mjs                  shared HTML-string component renderers (both sites)
    templates.mjs                per-namespace page composers (both sites)
    fixups.mjs                   the 3 sanctioned migration edits
    icons.mjs                    inline SVG icon map (no lucide-react/React dependency)
    site-config.mjs              PRIMARY_SITE / SECOND_SITE brand config (nav, footer, accent hrefs)
    second-site-manifest.mjs     the 38-page manifest for erp-consulting-experts.com
    second-site-content.mjs      authored body copy generators for that manifest
```

## The Cold Sun design system

Source: `Cold-Sun-Design-Playbook.pdf` (dark-mode B2B consulting aesthetic:
near-black grounds, single warm accent, generous whitespace, restrained
motion). Implemented as CSS custom properties in `assets/css/coldsun.css`.

**Only `--color-accent`, `--color-accent-hover`, `--color-accent-dim`, and
`--color-accent-border` are brand-swappable.** Everything else — neutrals
(`--color-black` through `--color-muted`), spacing scale, radius scale,
container widths, breakpoints (380/768/1024), motion durations — is the
shared "chassis" and must stay identical across both sites. This is the
playbook's own stated rule (Section 17, "Sister-Company Branding Rules").

- Primary site accent: `#E8B930` (warm gold) — defined directly in
  `coldsun.css`.
- Second site accent: `#4FA3D1` (cool steel blue) — overridden via
  `sites/erp-consulting-experts/assets/theme.css`, loaded after
  `coldsun.css`.

**Each site's assets/ directory is self-contained** (not symlinked or
cross-referenced) because each site deploys as its own Vercel project with
its own Root Directory — see Deployment below. If you change
`assets/css/coldsun.css` at the repo root, you must **also** copy the
change into `sites/erp-consulting-experts/assets/css/coldsun.css`
(the accent-only override in that site's `theme.css` still applies on
top). There is currently no automated sync step for this — it's a manual
copy, documented here so it isn't missed.

## The migration/generation scripts

`scripts/migrate.mjs` and `scripts/generate-erp-consulting-experts.mjs`
have **already been run once**. They are committed for auditability, not
for re-running as part of any deploy or build process.

- `migrate.mjs` is **not idempotent** — its extractors expect the OLD
  light-corporate-theme markup shape. Running it again against the
  already-migrated Cold Sun pages will produce garbage or fail outright.
  If you need to re-run it (e.g. a bug is found in the migration before
  this is deployed), roll back to the pre-migration git commit first.
- `generate-erp-consulting-experts.mjs` **is** safe to re-run — it always
  regenerates all 38 pages fresh from `scripts/lib/second-site-manifest.mjs`
  + `scripts/lib/second-site-content.mjs`. Use this when editing that
  site's copy or adding a page to the manifest.

## How to add a new page

There is no page generator for the primary site beyond the one-time
migration. To add a new page there: copy the closest sibling page in the
same namespace (e.g. another `migrate/*/index.html`), update breadcrumbs,
JSON-LD, `<title>`/canonical, and body content, add the URL to
`sitemap.xml`, and link it from somewhere (footer or a related-links list)
so it isn't sitemap-only (see HANDSOFF.md's SEO note).

To add a page to the second site: add an entry to `PAGES` in
`scripts/lib/second-site-manifest.mjs`, add its authored copy to
`scripts/lib/second-site-content.mjs` (follow `CONTENT_RULES.md` at
`/home/dghost/Desktop/mircosite/enterprise_sites/CONTENT_RULES.md` —
no fabricated credentials/testimonials/certifications, ranges not single
numbers), then re-run `node scripts/generate-erp-consulting-experts.mjs`.

## Deployment (Vercel)

**Two separate Vercel projects** against this one GitHub repo — this is
deliberate, not incidental complexity. The two sites are different
companies/domains; serving them from one deployment would misrepresent
them as one entity.

| Project | Root Directory | Domain |
|---|---|---|
| A (primary) | `/` (repo root) | erp-managed-services-pro.com |
| B (second site) | `sites/erp-consulting-experts/` | erp-consulting-experts.com |

No `vercel.json` build config is needed for either — both are plain
static HTML with `index.html`-per-directory, which Vercel serves with
zero configuration (trailing-slash and non-trailing-slash requests both
resolve to the same file). Each project's `.vercelignore` scopes what
that project's deploy excludes. See HANDSOFF.md for the exact dashboard
setup steps.

## Content integrity rule

Every existing page's prose, tables, list items, and JSON-LD content on
the **primary site** was preserved verbatim from the pre-migration HTML —
only presentation changed. The three sanctioned exceptions (documented in
`scripts/lib/fixups.mjs`) are: stripping a truncated `...` artifact from
50 titles, deleting the internal QA warning banner from 9 pillar pages,
and pointing `/assessment` at a real page instead of a 404. Do not
introduce new factual claims into migrated primary-site pages without the
user's explicit direction — that content was generated once under a
"nothing fabricated" content policy and should stay that way.

The **second site's** 38 pages are freshly authored (not migrated) under
the same no-fabrication constraint — see HANDSOFF.md for what's
hypothetical/labeled vs. what's a stated range.
