// Generates all 38 pages for sites/erp-consulting-experts/ from the manifest
// + authored content in second-site-content.mjs, using the same Cold Sun
// page templates as the primary site's migration (renderPillarPage /
// renderRoiCalculatorPage), sharing the chassis CSS but this site's own
// accent theme.mjs override.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { renderPillarPage, renderRoiCalculatorPage, renderAssessmentPage, renderHomePage } from './lib/templates.mjs';
import { SECOND_SITE } from './lib/site-config.mjs';
import { PAGES, pageUrl, pageTitle, DOMAIN } from './lib/second-site-manifest.mjs';
import { pillarContent, roiCalcContent } from './lib/second-site-content.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE_ROOT = join(ROOT, 'sites', 'erp-consulting-experts');

function breadcrumbFor(page) {
  const sectionLabel = page.type === 'pillar' ? 'Guides' : 'ROI Calculator';
  const sectionHref = `/${page.type}/`;
  return [
    { label: 'Home', href: '/' },
    { label: sectionLabel, href: sectionHref },
    { label: pageTitle(page), href: null },
  ];
}

function jsonLdFor(page, title, description) {
  const canonical = `https://${DOMAIN}${pageUrl(page)}`;
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `https://${DOMAIN}/` },
      { '@type': 'ListItem', position: 2, name: page.type === 'pillar' ? 'Guides' : 'ROI Calculator', item: `https://${DOMAIN}/${page.type}/` },
      { '@type': 'ListItem', position: 3, name: title, item: canonical },
    ],
  };
  if (page.type === 'pillar') {
    return [
      breadcrumbLd,
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        publisher: { '@type': 'Organization', name: SECOND_SITE.brandName, url: `https://${DOMAIN}` },
      },
    ];
  }
  return [
    breadcrumbLd,
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${title} ROI Calculator`,
      applicationCategory: 'BusinessApplication',
      description,
    },
  ];
}

function ctaFor() {
  return {
    heading: 'Ready to plan your ERP implementation?',
    body: 'Our consultants work with evaluation committees and IT leadership at organisations selecting or implementing ERP platforms. An assessment takes 45 minutes and produces a written summary you can bring to your steering committee.',
    ctaLabel: 'Book an assessment',
  };
}

let count = 0;
for (const page of PAGES) {
  const title = pageTitle(page);
  const description = page.type === 'pillar'
    ? `A practical guide to ${page.keyword}. Book an assessment with an implementation specialist.`
    : `Model the return on ${page.keyword}. Book an assessment with an implementation specialist.`;
  const canonical = `https://${DOMAIN}${pageUrl(page)}`;
  const common = {
    title: `${title} | ${SECOND_SITE.brandName}`,
    metaDescription: description,
    ogDescription: description,
    canonical,
    jsonLd: jsonLdFor(page, title, description),
    tierComment: `review:${page.review} | primary_keyword:${page.keyword} | vol:${page.vol}`,
    breadcrumbItems: breadcrumbFor(page),
    ctaBlock: ctaFor(),
    relatedLinks: [],
  };

  let html;
  if (page.type === 'pillar') {
    const content = pillarContent(page);
    const relatedItems = PAGES.filter(p => p.type === 'pillar' && p.slug !== page.slug).slice(0, 6)
      .map(p => ({ label: pageTitle(p), href: pageUrl(p) }));
    const data = { ...common, ...content, relatedItems };
    html = renderPillarPage(SECOND_SITE, data);
  } else {
    const content = roiCalcContent(page);
    const data = { ...common, ...content };
    html = renderRoiCalculatorPage(SECOND_SITE, data);
  }

  const dir = join(SITE_ROOT, page.type, page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  count++;
}
console.log(`Generated ${count} pages for erp-consulting-experts.com`);

// Assessment page
const assessmentDir = join(SITE_ROOT, 'assessment');
mkdirSync(assessmentDir, { recursive: true });
writeFileSync(join(assessmentDir, 'index.html'), renderAssessmentPage(SECOND_SITE));

// Homepage
const homeData = {
  title: `${SECOND_SITE.brandName} | ERP Implementation & Selection Consulting`,
  metaDescription: 'ERP implementation and selection consulting for organisations evaluating or deploying NetSuite, SAP, Odoo, Oracle, Dynamics, Epicor, and other enterprise platforms.',
  canonical: `https://${DOMAIN}/`,
  jsonLd: [{
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SECOND_SITE.brandName,
    url: `https://${DOMAIN}`,
    description: 'ERP implementation and selection consulting.',
  }],
  heroH1: 'ERP Implementation & Selection Consulting',
  heroP: 'Consulting for organisations selecting an ERP platform or planning an implementation. Partner evaluation, ROI modeling, and implementation planning across NetSuite, SAP, Odoo, Oracle, Dynamics, Epicor, and more.',
  heroCtaLabel: 'Book an assessment',
  heroCtaHref: '/assessment',
  cards: PAGES.filter(p => p.type === 'pillar').map(p => ({
    heading: pageTitle(p),
    body: `A practical guide to ${p.keyword} — what the work involves, selection criteria, and common questions.`,
    linkLabel: 'Read the guide',
    href: pageUrl(p),
  })),
};
writeFileSync(join(SITE_ROOT, 'index.html'), renderHomePage(SECOND_SITE, homeData));
console.log('Generated homepage.');

// Sitemap + robots.txt
const today = new Date().toISOString().slice(0, 10);
const urls = [
  `https://${DOMAIN}/`,
  `https://${DOMAIN}/assessment/`,
  ...PAGES.map(p => `https://${DOMAIN}${pageUrl(p)}/`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><changefreq>monthly</changefreq><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
writeFileSync(join(SITE_ROOT, 'sitemap.xml'), sitemap);
writeFileSync(join(SITE_ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: https://${DOMAIN}/sitemap.xml\n`);
console.log(`Wrote sitemap.xml (${urls.length} URLs) and robots.txt.`);
