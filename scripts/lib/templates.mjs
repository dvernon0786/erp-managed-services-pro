import {
  renderHead, renderHeader, renderFooter, renderBreadcrumb, renderPillRow,
  renderCtaBlock, renderTable, renderFaqAccordion, renderFactGrid,
  renderRelatedLinks, renderList, renderPage,
} from './render.mjs';
import { icon } from './icons.mjs';

function shell(site, data, bodyHtml, { ogType = 'article', extraScripts = '' } = {}) {
  const head = renderHead({
    title: data.title,
    metaDescription: data.metaDescription,
    canonical: data.canonical,
    ogDescription: data.ogDescription,
    ogType,
    tierComment: data.tierComment,
    jsonLd: data.jsonLd,
    cssHref: site.cssHref,
    extraHead: site.themeHref ? `<link rel="stylesheet" href="${site.themeHref}">\n` : '',
  });
  const headerHtml = renderHeader({
    brandName: site.brandName,
    navLinks: site.navLinks,
    ctaLabel: site.ctaLabel,
    ctaHref: site.ctaHref,
  });
  const footerHtml = renderFooter({
    brandName: site.brandName,
    domain: site.domain,
    disclaimer: site.disclaimer,
    columns: site.footerColumns,
  });
  return renderPage({ head, headerHtml, bodyHtml, footerHtml, extraScripts });
}

function ctaBlock(site, data) {
  const cta = data.ctaBlock || {
    heading: 'Ready to assess your options?',
    body: `Our specialists work with IT directors and finance leads at organisations managing one or more ERP platforms. An assessment takes 45 minutes and produces a written summary you can share with your steering committee.`,
    ctaLabel: 'Book an assessment',
  };
  return renderCtaBlock({ ...cta, ctaHref: site.ctaHref });
}

function topOfPage(data) {
  return `${renderBreadcrumb(data.breadcrumbItems)}
<h1>${data.h1}</h1>
${renderPillRow(data.pillTags)}`;
}

// ---- migrate/ ----
export function renderMigratePage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<span class="eyebrow">Why move</span>
<h2>${data.whyMoveHeading}</h2>
${renderList(data.whyMoveItems)}
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<span class="eyebrow">At a glance</span>
<h2>${data.atAGlanceHeading}</h2>
${data.atAGlanceTable ? renderTable(data.atAGlanceTable) : ''}
</div></section>

<section class="bg-dark"><div class="container-prose">
<span class="eyebrow">Process</span>
<h2>${data.sequenceHeading}</h2>
${renderList(data.sequenceItems, true)}
</div></section>

<section class="bg-black"><div class="container-prose">
<h2>${data.hardPartHeading}</h2>
<p>${data.hardPartParagraph}</p>
<h2>${data.effortHeading}</h2>
<p class="muted">${data.effortParagraph}</p>
${ctaBlock(site, data)}
${data.relatedLinks.length ? renderRelatedLinks(data.relatedLinks) : ''}
</div></section>`;
  return shell(site, data, body);
}

// ---- compare/ ----
export function renderComparePage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<span class="eyebrow">Comparison</span>
<h2>Side-by-side comparison</h2>
${data.comparisonTable ? renderTable(data.comparisonTable) : ''}
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<h2>${data.divergeHeading}</h2>
${data.divergeParagraphs.map(p => `<p>${p}</p>`).join('')}
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.costHeading}</h2>
<p class="muted">${data.costParagraph}</p>
<h2>${data.recHeading}</h2>
${data.recParagraphs.map(p => `<p>${p}</p>`).join('')}
</div></section>

${data.faq ? `<section class="bg-dark-mid"><div class="container-narrow">
<span class="eyebrow">FAQ</span>
${renderFaqAccordion([data.faq])}
</div></section>` : ''}

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
${data.relatedLinks.length ? renderRelatedLinks(data.relatedLinks) : ''}
</div></section>`;
  return shell(site, data, body);
}

// ---- compliance/ ----
export function renderCompliancePage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.affectsHeading}</h2>
<p>${data.affectsParagraph}</p>
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<span class="eyebrow">Controls</span>
<h2>${data.controlsHeading}</h2>
${data.controlsTable ? renderTable(data.controlsTable) : ''}
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.contractHeading}</h2>
${renderList(data.contractItems)}
${data.legalDisclaimer ? `<div class="disclaimer">${data.legalDisclaimer}</div>` : ''}
</div></section>

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
${data.relatedLinks.length ? renderRelatedLinks(data.relatedLinks) : ''}
</div></section>`;
  return shell(site, data, body);
}

// ---- industry/ ----
export function renderIndustryPage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.differentHeading}</h2>
${data.differentParagraphs.map(p => `<p>${p}</p>`).join('')}
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<span class="eyebrow">Scope</span>
<h2>${data.scopeHeading}</h2>
${data.scopeTable ? renderTable(data.scopeTable) : ''}
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.criteriaHeading}</h2>
${renderList(data.criteriaItems)}
</div></section>

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
${data.relatedLinks.length ? renderRelatedLinks(data.relatedLinks) : ''}
</div></section>`;
  return shell(site, data, body);
}

// ---- pillar/ (cornerstone) ----
export function renderPillarPage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.howItWorksHeading}</h2>
<p>${data.howItWorksParagraph}</p>
</div></section>

${data.criteriaTable ? `<section class="bg-dark-mid"><div class="container-prose">
<span class="eyebrow">Criteria</span>
<h2>${data.criteriaHeading}</h2>
${renderTable(data.criteriaTable)}
</div></section>` : ''}

${data.faqItems.length ? `<section class="bg-dark"><div class="container-narrow">
<span class="eyebrow">FAQ</span>
<h2>${data.faqHeading}</h2>
${renderFaqAccordion(data.faqItems)}
</div></section>` : ''}

${data.relatedItems.length ? `<section class="bg-dark-mid"><div class="container-prose">
<h2>${data.relatedHeading}</h2>
${renderList(data.relatedItems.map(l => `<a href="${l.href}">${l.label}</a>`))}
</div></section>` : ''}

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
</div></section>`;
  return shell(site, data, body);
}

// ---- platform/ (data-driven detail with fact grid) ----
export function renderPlatformPage(site, data) {
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<span class="eyebrow">Profile</span>
<h2>${data.profileHeading}</h2>
${renderFactGrid(data.factCards)}
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<h2>${data.coversHeading}</h2>
<p>${data.coversParagraph}</p>
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.strengthsHeading}</h2>
<p class="muted">${data.strengthsParagraph}</p>
<h2>${data.constraintsHeading}</h2>
<p class="muted">${data.constraintsParagraph}</p>
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<h2>${data.complianceHeading}</h2>
<p>${data.complianceParagraph}</p>
<h2>${data.integrationHeading}</h2>
<p>${data.integrationParagraph}</p>
${data.sourceLink ? `<p class="muted"><small>Source: <a href="${data.sourceLink.href}" rel="nofollow noopener">${data.sourceLink.label}</a></small></p>` : ''}
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.askProviderHeading}</h2>
${renderList(data.askProviderItems)}
</div></section>

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
${data.relatedLinks.length ? renderRelatedLinks(data.relatedLinks) : ''}
</div></section>`;
  return shell(site, data, body);
}

// ---- roi-calculator/ ----
export function renderRoiCalculatorPage(site, data, { interactive = false, calcConfig = null } = {}) {
  const calcSection = interactive && calcConfig ? renderCalculatorPanel(calcConfig) : '';
  const body = `<section class="bg-black"><div class="container-prose">
${topOfPage(data)}
<p class="muted">${data.introParagraph}</p>
</div></section>

${calcSection}

<section class="bg-dark"><div class="container-prose">
<span class="eyebrow">Inputs</span>
<h2>${data.inputsHeading}</h2>
${data.inputsTable ? renderTable(data.inputsTable) : ''}
</div></section>

<section class="bg-dark-mid"><div class="container-prose">
<span class="eyebrow">Formula</span>
<h2>${data.calcHeading}</h2>
${data.calcTable ? renderTable(data.calcTable) : ''}
</div></section>

<section class="bg-dark"><div class="container-prose">
<h2>${data.assumptionsHeading}</h2>
${renderList(data.assumptionsItems)}
<h2>${data.strongestHeading}</h2>
${renderList(data.strongestItems)}
</div></section>

<section class="bg-black"><div class="container-prose">
${ctaBlock(site, data)}
</div></section>`;
  const extraScripts = interactive ? '<script defer src="/assets/js/roi-calculator.js"></script>\n' : '';
  return shell(site, data, body, { extraScripts });
}

function renderCalculatorPanel(cfg) {
  const fields = cfg.fields.map(f => `<div class="field">
  <label for="${f.id}">${f.label}</label>
  <input type="${f.type}" id="${f.id}" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.default}">
</div>`).join('');
  return `<section class="bg-dark"><div class="container-narrow">
<span class="eyebrow">Try it</span>
<h2>Estimate your return</h2>
<p class="muted">Pre-filled with the typical-range midpoints from the table below. Adjust to model your organisation.</p>
<div class="calculator-panel" id="roi-calculator" data-config='${JSON.stringify(cfg)}'>
  <div class="calculator-grid">${fields}</div>
  <div class="calculator-results">
    <div class="result-number" id="roi-result">—</div>
    <p class="result-caption" id="roi-caption">Enter your figures above to see an estimate.</p>
  </div>
  <noscript><p class="muted">Enable JavaScript to use the interactive calculator, or use the formula table below directly.</p></noscript>
</div>
</div></section>`;
}

// ---- assessment ----
export function renderAssessmentPage(site) {
  const data = {
    title: `Book an Assessment | ${site.brandName}`,
    metaDescription: `Book a 45-minute ERP assessment with ${site.brandName}. No obligation, written summary provided.`,
    canonical: `https://${site.domain}/assessment`,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `https://${site.domain}/` },
        { '@type': 'ListItem', position: 2, name: 'Book an Assessment', item: `https://${site.domain}/assessment` },
      ],
    }],
    breadcrumbItems: [{ label: 'Home', href: '/' }, { label: 'Book an Assessment', href: null }],
    h1: 'Book an assessment',
    pillTags: ['Enterprise', 'Assessment'],
  };
  const body = `<section class="bg-black"><div class="container-prose">
${renderBreadcrumb(data.breadcrumbItems)}
<h1>${data.h1}</h1>
${renderPillRow(data.pillTags)}
<p class="muted">Our specialists work with IT directors and finance leads at organisations managing one or more ERP platforms. An assessment takes 45 minutes and produces a written summary you can share with your steering committee.</p>
<div class="btn-row"><a href="mailto:${site.assessmentEmail}?subject=Assessment%20request" class="btn-primary">Email us to book ${icon('arrowRight')}</a></div>
<p class="muted" style="margin-top:1.5rem">We reply within one business day to schedule a time. There's no cost or obligation for the initial assessment.</p>
</div></section>`;
  return shell(site, data, body, { ogType: 'website' });
}

// ---- homepage ----
export function renderHomePage(site, data) {
  const cards = data.cards.map(c => `<div class="card">
  <div class="icon-chip">${icon('layers')}</div>
  <h3>${c.heading}</h3>
  <p>${c.body}</p>
  <a href="${c.href}" class="btn-text">${c.linkLabel} ${icon('arrowRight')}</a>
</div>`).join('');

  const body = `<section class="hero bg-black">
<div class="hero-inner">
<span class="eyebrow">${site.brandName}</span>
<h1>${data.heroH1}</h1>
<p>${data.heroP}</p>
<div class="btn-row"><a href="${data.heroCtaHref}" class="btn-primary">${data.heroCtaLabel} ${icon('arrowRight')}</a><a href="${site.footerColumns[0].links[0].href}" class="btn-outline">Explore guides</a></div>
</div>
</section>

<section class="bg-dark">
<div class="container">
<div class="container-intro">
<span class="eyebrow">What we cover</span>
<h2>Everything you need to plan and run ERP managed services</h2>
</div>
<div class="card-grid" style="margin-top:2.5rem">${cards}</div>
</div>
</section>

<section class="bg-black">
<div class="container">
<div class="bottom-cta">
<span class="eyebrow">Get started</span>
<h2>Ready to assess your ERP managed services options?</h2>
<p class="muted">An assessment takes 45 minutes and produces a written summary you can share with your steering committee.</p>
<div class="btn-row" style="justify-content:center"><a href="${site.ctaHref}" class="btn-primary">Book an assessment ${icon('arrowRight')}</a></div>
</div>
</div>
</section>`;

  const head = renderHead({
    title: data.title,
    metaDescription: data.metaDescription,
    canonical: data.canonical,
    ogDescription: data.metaDescription,
    ogType: 'website',
    jsonLd: data.jsonLd,
    cssHref: site.cssHref,
    extraHead: site.themeHref ? `<link rel="stylesheet" href="${site.themeHref}">\n` : '',
  });
  const headerHtml = renderHeader({
    brandName: site.brandName,
    navLinks: site.navLinks,
    ctaLabel: site.ctaLabel,
    ctaHref: site.ctaHref,
    transparent: false,
  });
  const footerHtml = renderFooter({
    brandName: site.brandName,
    domain: site.domain,
    disclaimer: site.disclaimer,
    columns: site.footerColumns,
  });
  return renderPage({ head, headerHtml, bodyHtml: body, footerHtml });
}
