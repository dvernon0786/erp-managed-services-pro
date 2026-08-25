// One-time migration tool. Re-skins all existing static HTML pages from the
// old light-corporate theme into the Cold Sun dark/gold design system,
// preserving all existing copy verbatim (see scripts/lib/extract.mjs).
// NOT a build step — run once, commit the output. Re-running against
// already-migrated files will fail, since extractors expect the OLD markup
// shape. See CLAUDE.md.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'node-html-parser';

import * as extract from './lib/extract.mjs';
import * as templates from './lib/templates.mjs';
import { applyTitleFixups } from './lib/fixups.mjs';
import { PRIMARY_SITE } from './lib/site-config.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const NAMESPACES = ['compare', 'compliance', 'industry', 'migrate', 'pillar', 'platform', 'roi-calculator'];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else if (entry === 'index.html') out.push(full);
  }
  return out;
}

function detectNamespace(file) {
  const rel = relative(ROOT, file);
  const seg = rel.split('/')[0];
  return NAMESPACES.includes(seg) ? seg : null;
}

const EXTRACTORS = {
  compare: extract.extractCompare,
  compliance: extract.extractCompliance,
  industry: extract.extractIndustry,
  migrate: extract.extractMigrate,
  pillar: extract.extractPillar,
  platform: extract.extractPlatform,
  'roi-calculator': extract.extractRoiCalculator,
};

const RENDERERS = {
  compare: templates.renderComparePage,
  compliance: templates.renderCompliancePage,
  industry: templates.renderIndustryPage,
  migrate: templates.renderMigratePage,
  pillar: templates.renderPillarPage,
  platform: templates.renderPlatformPage,
  'roi-calculator': (site, data) => templates.renderRoiCalculatorPage(site, data, {
    interactive: data.file.includes('application-managed-services'),
    calcConfig: data.file.includes('application-managed-services') ? ROI_CALC_CONFIG : null,
  }),
};

const ROI_CALC_CONFIG = {
  fields: [
    { id: 'headcount', label: 'Internal ERP support headcount (FTEs)', type: 'number', min: 0, max: 50, step: 1, default: 4 },
    { id: 'costPerFte', label: 'Fully-loaded cost per FTE ($/yr)', type: 'number', min: 0, max: 500000, step: 1000, default: 120000 },
    { id: 'vendorSupportFee', label: 'Annual ERP vendor support cost ($)', type: 'number', min: 0, max: 2000000, step: 1000, default: 200000 },
    { id: 'incidentsPerYr', label: 'Unplanned downtime incidents/yr', type: 'number', min: 0, max: 100, step: 1, default: 14 },
    { id: 'resolutionHours', label: 'Average P1 resolution time (hrs)', type: 'number', min: 0, max: 48, step: 0.5, default: 10 },
    { id: 'p1HourlyCost', label: 'Business cost of one P1 hour ($)', type: 'number', min: 0, max: 100000, step: 500, default: 27500 },
    { id: 'reductionPct', label: 'Expected incident reduction (%)', type: 'range', min: 30, max: 60, step: 1, default: 45 },
    { id: 'managedFeeMonthly', label: 'Managed services fee ($/month)', type: 'range', min: 3000, max: 25000, step: 500, default: 14000 },
  ],
};

let count = 0;
const files = walk(join(ROOT, 'compare'))
  .concat(walk(join(ROOT, 'compliance')))
  .concat(walk(join(ROOT, 'industry')))
  .concat(walk(join(ROOT, 'migrate')))
  .concat(walk(join(ROOT, 'pillar')))
  .concat(walk(join(ROOT, 'platform')))
  .concat(walk(join(ROOT, 'roi-calculator')));

for (const file of files) {
  const namespace = detectNamespace(file);
  if (!namespace) continue;
  const html = readFileSync(file, 'utf8');
  const dom = parse(html, { comment: true });
  const extractor = EXTRACTORS[namespace];
  const renderer = RENDERERS[namespace];
  const data = extractor(dom, file);
  applyTitleFixups(data);
  const newHtml = renderer(PRIMARY_SITE, data);
  writeFileSync(file, newHtml);
  count++;
}

console.log(`Migrated ${count} pages across ${NAMESPACES.length} namespaces.`);

// Homepage
const homeFile = join(ROOT, 'index.html');
const homeDom = parse(readFileSync(homeFile, 'utf8'));
const homeData = extract.extractHome(homeDom, homeFile);
writeFileSync(homeFile, templates.renderHomePage(PRIMARY_SITE, homeData));
console.log('Migrated homepage.');

// Assessment page
const assessmentDir = join(ROOT, 'assessment');
mkdirSync(assessmentDir, { recursive: true });
writeFileSync(join(assessmentDir, 'index.html'), templates.renderAssessmentPage(PRIMARY_SITE));
console.log('Created /assessment/.');
