// Per-namespace extractors. Each pulls ONLY strings/arrays that already
// exist in the source DOM (title, meta, JSON-LD, headings, table cells,
// list items, CTA copy, links). No new copy is authored here — see
// fixups.mjs for the three sanctioned mechanical edits (truncated titles,
// the pillar QA banner, and the /assessment link target).

function text(el) {
  return el ? el.innerHTML.trim() : '';
}

function plain(el) {
  return el ? el.textContent.trim() : '';
}

function getMeta(dom, name) {
  const el = dom.querySelector(`meta[name="${name}"]`) || dom.querySelector(`meta[property="${name}"]`);
  return el ? el.getAttribute('content') : '';
}

function getJsonLd(dom) {
  const script = dom.querySelector('script[type="application/ld+json"]');
  if (!script) return [];
  try {
    const parsed = JSON.parse(script.text);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return [];
  }
}

function getBreadcrumbs(dom) {
  const items = dom.querySelectorAll('.breadcrumb ol li');
  return items.map(li => {
    const a = li.querySelector('a');
    if (a) return { label: plain(a), href: a.getAttribute('href') };
    return { label: plain(li), href: null };
  });
}

function getTierComment(dom) {
  const html = dom.toString();
  const m = html.match(/<!--\s*(tier:[^>]+?)\s*-->/);
  return m ? m[1] : '';
}

function getPillTags(dom) {
  return dom.querySelectorAll('.pill-row .tag').map(t => plain(t));
}

function getTable(dom) {
  const table = dom.querySelector('main table');
  if (!table) return null;
  const headers = table.querySelectorAll('thead th').map(th => text(th));
  const rows = table.querySelectorAll('tbody tr').map(tr => tr.querySelectorAll('td').map(td => text(td)));
  return { headers, rows };
}

function getCtaBlock(dom) {
  const block = dom.querySelector('.cta-block');
  if (!block) return null;
  return {
    heading: text(block.querySelector('h2')),
    body: text(block.querySelector('p')),
    ctaLabel: plain(block.querySelector('.btn-primary')),
    ctaHref: block.querySelector('.btn-primary')?.getAttribute('href') || '/assessment',
  };
}

function getRelatedLinks(dom) {
  // trailing <p><small><a>...</a> &middot; <a>...</a></small></p> after cta-block
  const smalls = dom.querySelectorAll('main > p > small');
  const last = smalls[smalls.length - 1];
  if (!last) return [];
  return last.querySelectorAll('a').map(a => ({ label: plain(a), href: a.getAttribute('href') }));
}

function getHeadingSections(dom) {
  // Returns ordered list of {heading, els: [nodes between this h2 and next h2]}
  const main = dom.querySelector('main');
  const children = main.childNodes.filter(n => n.nodeType === 1);
  const sections = [];
  let current = null;
  for (const el of children) {
    if (el.tagName === 'H2') {
      current = { heading: text(el), nodes: [] };
      sections.push(current);
    } else if (current && el.tagName !== 'DIV') {
      current.nodes.push(el);
    } else if (current && el.tagName === 'DIV' && !el.classNames.includes('cta-block') && !el.classNames.includes('warn')) {
      current.nodes.push(el);
    }
  }
  return sections;
}

function common(dom, file) {
  return {
    title: getMeta(dom, 'og:title') || dom.querySelector('title')?.text || '',
    rawTitle: dom.querySelector('title')?.text || '',
    metaDescription: getMeta(dom, 'description'),
    ogDescription: getMeta(dom, 'og:description'),
    ogType: getMeta(dom, 'og:type'),
    canonical: dom.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    tierComment: getTierComment(dom),
    jsonLd: getJsonLd(dom),
    breadcrumbItems: getBreadcrumbs(dom),
    h1: text(dom.querySelector('main h1')),
    pillTags: getPillTags(dom),
    ctaBlock: getCtaBlock(dom),
    relatedLinks: getRelatedLinks(dom),
    file,
  };
}

// ---- migrate/ ----
export function extractMigrate(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const paras = main.querySelectorAll(':scope > p');
  const introParagraph = text(paras[0]);
  const sections = getHeadingSections(dom);
  const bySection = Object.fromEntries(sections.map(s => [s.heading, s]));

  const whyMove = Object.values(bySection).find(s => /^Why organisations move/.test(s.heading));
  const atAGlance = Object.values(bySection).find(s => /^Migration at a glance/.test(s.heading));
  const sequence = Object.values(bySection).find(s => /^Migration sequence/.test(s.heading));
  const hardPart = Object.values(bySection).find(s => /^The hard part/.test(s.heading));
  const effort = Object.values(bySection).find(s => /^Effort range/.test(s.heading));

  return {
    ...base,
    introParagraph,
    whyMoveHeading: whyMove?.heading,
    whyMoveItems: whyMove?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
    atAGlanceHeading: atAGlance?.heading,
    atAGlanceTable: atAGlance ? getTableIn(atAGlance.nodes) : null,
    sequenceHeading: sequence?.heading,
    sequenceItems: sequence?.nodes.find(n => n.tagName === 'OL')?.querySelectorAll('li').map(li => text(li)) || [],
    hardPartHeading: hardPart?.heading,
    hardPartParagraph: text(hardPart?.nodes.find(n => n.tagName === 'P')),
    effortHeading: effort?.heading,
    effortParagraph: text(effort?.nodes.find(n => n.tagName === 'P')),
  };
}

function getTableIn(nodes) {
  const table = nodes.find(n => n.tagName === 'TABLE');
  if (!table) return null;
  const headers = table.querySelectorAll('thead th').map(th => text(th));
  const rows = table.querySelectorAll('tbody tr').map(tr => tr.querySelectorAll('td').map(td => text(td)));
  return { headers, rows };
}

// ---- compare/ ----
export function extractCompare(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const table = getTable(dom);
  const diverge = sections.find(s => /^Where they diverge/.test(s.heading));
  const cost = sections.find(s => /^Cost comparison/.test(s.heading));
  const rec = sections.find(s => /^Recommendation/.test(s.heading));
  const faq = dom.querySelector('main > details');

  return {
    ...base,
    introParagraph,
    comparisonTable: table,
    divergeHeading: diverge?.heading,
    divergeParagraphs: diverge?.nodes.filter(n => n.tagName === 'P').map(n => text(n)) || [],
    costHeading: cost?.heading,
    costParagraph: text(cost?.nodes.find(n => n.tagName === 'P')),
    recHeading: rec?.heading,
    recParagraphs: rec?.nodes.filter(n => n.tagName === 'P').map(n => text(n)) || [],
    faq: faq ? { q: plain(faq.querySelector('summary')), a: text(faq.querySelector('p')) } : null,
  };
}

// ---- compliance/ ----
export function extractCompliance(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const affects = sections[0]; // "How X affects ERP managed services"
  const controls = sections[1]; // controls table section
  const contract = sections[2]; // "What to include..."
  const warnEl = dom.querySelector('main .warn');

  return {
    ...base,
    introParagraph,
    affectsHeading: affects?.heading,
    affectsParagraph: text(affects?.nodes.find(n => n.tagName === 'P')),
    controlsHeading: controls?.heading,
    controlsTable: controls ? getTableIn(controls.nodes) : null,
    contractHeading: contract?.heading,
    contractItems: contract?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
    legalDisclaimer: text(warnEl),
  };
}

// ---- industry/ ----
export function extractIndustry(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const different = sections[0];
  const scope = sections[1];
  const criteria = sections[2];

  return {
    ...base,
    introParagraph,
    differentHeading: different?.heading,
    differentParagraphs: different?.nodes.filter(n => n.tagName === 'P').map(n => text(n)) || [],
    scopeHeading: scope?.heading,
    scopeTable: scope ? getTableIn(scope.nodes) : null,
    criteriaHeading: criteria?.heading,
    criteriaItems: criteria?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
  };
}

// ---- pillar/ ----
export function extractPillar(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const howItWorks = sections.find(s => /^How it works/.test(s.heading));
  const criteria = sections.find(s => /^Selection criteria/.test(s.heading));
  const faqSection = sections.find(s => /^Frequently asked questions/.test(s.heading));
  const related = sections.find(s => /^Related topics/.test(s.heading));

  const faqItems = (faqSection?.nodes.filter(n => n.tagName === 'DETAILS') || dom.querySelectorAll('main > details'))
    .map(d => ({ q: plain(d.querySelector('summary')), a: text(d.querySelector('p')) }));

  return {
    ...base,
    introParagraph,
    howItWorksHeading: howItWorks?.heading,
    howItWorksParagraph: text(howItWorks?.nodes.find(n => n.tagName === 'P')),
    criteriaHeading: criteria?.heading,
    criteriaTable: criteria ? getTableIn(criteria.nodes) : null,
    faqHeading: faqSection?.heading || 'Frequently asked questions',
    faqItems,
    relatedHeading: related?.heading,
    relatedItems: related?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li a').map(a => ({ label: plain(a), href: a.getAttribute('href') })) || [],
  };
}

// ---- platform/ ----
export function extractPlatform(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const profile = sections.find(s => /platform profile$/.test(s.heading));
  const covers = sections.find(s => /^What .* covers/.test(s.heading));
  const strengths = sections.find(s => /^Platform strengths/.test(s.heading));
  const constraints = sections.find(s => /^Known constraints/.test(s.heading));
  const compliance = sections.find(s => /^Compliance modules/.test(s.heading));
  const integration = sections.find(s => /^Integration approach/.test(s.heading));
  const askProvider = sections.find(s => /^What to ask/.test(s.heading));
  const sourceLink = dom.querySelector('main a[rel="nofollow noopener"]');

  const factCards = (profile?.nodes.find(n => n.classNames?.includes('fact-grid'))?.querySelectorAll('.fact-card') || [])
    .map(card => ({
      label: plain(card.querySelector('.label')),
      value: text(card.querySelector('.value')),
    }));

  return {
    ...base,
    introParagraph,
    profileHeading: profile?.heading,
    factCards,
    coversHeading: covers?.heading,
    coversParagraph: text(covers?.nodes.find(n => n.tagName === 'P')),
    strengthsHeading: strengths?.heading,
    strengthsParagraph: text(strengths?.nodes.find(n => n.tagName === 'P')),
    constraintsHeading: constraints?.heading,
    constraintsParagraph: text(constraints?.nodes.find(n => n.tagName === 'P')),
    complianceHeading: compliance?.heading,
    complianceParagraph: text(compliance?.nodes.find(n => n.tagName === 'P')),
    integrationHeading: integration?.heading,
    integrationParagraph: text(integration?.nodes.find(n => n.tagName === 'P')),
    sourceLink: sourceLink ? { label: plain(sourceLink), href: sourceLink.getAttribute('href') } : null,
    askProviderHeading: askProvider?.heading,
    askProviderItems: askProvider?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
  };
}

// ---- roi-calculator/ ----
export function extractRoiCalculator(dom, file) {
  const base = common(dom, file);
  const main = dom.querySelector('main');
  const introParagraph = text(main.querySelectorAll(':scope > p')[0]);
  const sections = getHeadingSections(dom);
  const inputs = sections.find(s => /^Input assumptions/.test(s.heading));
  const calc = sections.find(s => /^Calculation model/.test(s.heading));
  const assumptions = sections.find(s => /^Stated assumptions/.test(s.heading));
  const strongest = sections.find(s => /^When the ROI is strongest/.test(s.heading));

  return {
    ...base,
    introParagraph,
    inputsHeading: inputs?.heading,
    inputsTable: inputs ? getTableIn(inputs.nodes) : null,
    calcHeading: calc?.heading,
    calcTable: calc ? getTableIn(calc.nodes) : null,
    assumptionsHeading: assumptions?.heading,
    assumptionsItems: assumptions?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
    strongestHeading: strongest?.heading,
    strongestItems: strongest?.nodes.find(n => n.tagName === 'UL')?.querySelectorAll('li').map(li => text(li)) || [],
  };
}

// ---- homepage ----
export function extractHome(dom, file) {
  const heroH1 = plain(dom.querySelector('.hero h1'));
  const heroP = text(dom.querySelector('.hero p'));
  const heroCtaLabel = plain(dom.querySelector('.hero .btn'));
  const heroCtaHref = dom.querySelector('.hero .btn')?.getAttribute('href') || '/assessment';
  const cards = dom.querySelectorAll('.grid .card').map(card => ({
    heading: plain(card.querySelector('h2')),
    body: text(card.querySelector('p')),
    linkLabel: plain(card.querySelector('a')),
    href: card.querySelector('a')?.getAttribute('href'),
  }));
  return {
    title: dom.querySelector('title')?.text || '',
    metaDescription: getMeta(dom, 'description'),
    ogTitle: getMeta(dom, 'og:title'),
    canonical: dom.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    jsonLd: getJsonLd(dom),
    heroH1, heroP, heroCtaLabel, heroCtaHref, cards,
    file,
  };
}
