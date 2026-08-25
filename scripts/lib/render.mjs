// Cold Sun shared render helpers. Pure functions: given extracted/authored
// data, return HTML strings. Never invent copy — only wrap existing strings
// in new markup.
import { icon } from './icons.mjs';

export function renderHead({
  title, metaDescription, canonical, ogTitle, ogDescription, ogType,
  tierComment, jsonLd, cssHref, extraHead = '',
}) {
  const ld = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${escAttr(metaDescription)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escAttr(ogTitle || title)}">
<meta property="og:description" content="${escAttr(ogDescription || metaDescription)}">
<meta property="og:type" content="${ogType || 'website'}">
<meta name="twitter:card" content="summary_large_image">
${tierComment ? `<!-- ${tierComment} -->\n` : ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${cssHref}">
${extraHead}<script type="application/ld+json">
${JSON.stringify(ld.length === 1 ? ld[0] : ld, null, 2)}
</script>`;
}

export function renderHeader({ brandName, brandHref = '/', navLinks, ctaLabel, ctaHref, transparent = false }) {
  const links = navLinks.map(l => `<li><a href="${l.href}">${l.label}</a></li>`).join('');
  const drawerLinks = navLinks.map(l => `<a href="${l.href}">${l.label}</a>`).join('');
  return `<div class="announcement">${brandName} — Enterprise ERP consulting. No software sold, no legal advice given.</div>
<header class="site-header" data-transparent="${transparent}">
  <div class="nav-inner">
    <a href="${brandHref}" class="brand">${brandName}</a>
    <ul class="nav-links">${links}</ul>
    <a href="${ctaHref}" class="nav-cta">${ctaLabel}</a>
    <button class="hamburger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="nav-spacer"></div>
<div class="mobile-drawer">
  ${drawerLinks}
  <a href="${ctaHref}" class="btn-primary">${ctaLabel}</a>
</div>`;
}

export function renderFooter({ brandName, domain, disclaimer, columns }) {
  const cols = columns.map(col => `<div class="footer-col"><h4>${col.heading}</h4>${col.links.map(l => `<a href="${l.href}">${l.label}</a>`).join('')}</div>`).join('');
  const year = new Date().getFullYear();
  return `<footer>
  <div class="footer-top"></div>
  <div class="footer-inner">
    <div>
      <div class="footer-brand">${brandName}</div>
      <p>${disclaimer}</p>
    </div>
    ${cols}
  </div>
  <div class="footer-bottom">
    <div class="footer-bottom-inner">
      <span>&copy; ${year} ${brandName} — ${domain}</span>
      <span><a href="/privacy/">Privacy</a> &middot; <a href="/terms/">Terms</a></span>
    </div>
  </div>
</footer>`;
}

export function renderBreadcrumb(items) {
  const parts = items.map((it, i) => {
    const sep = i > 0 ? '<span class="sep">&rsaquo;</span>' : '';
    const label = i === items.length - 1
      ? `<span aria-current="page">${it.label}</span>`
      : `<a href="${it.href}">${it.label}</a>`;
    return `${sep}${label}`;
  }).join('');
  return `<nav class="breadcrumb" aria-label="Breadcrumb">${parts}</nav>`;
}

export function renderPillRow(tags) {
  return `<div class="pill-row">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>`;
}

export function renderCtaBlock({ heading, body, ctaLabel, ctaHref }) {
  return `<div class="cta-block">
  <h2>${heading}</h2>
  <p>${body}</p>
  <div class="btn-row"><a href="${ctaHref}" class="btn-primary">${ctaLabel} ${icon('arrowRight')}</a></div>
</div>`;
}

export function renderTable({ headers, rows }) {
  const thead = `<thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;
  const tbody = `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  return `<div class="table-wrap"><table>${thead}${tbody}</table></div>`;
}

export function renderFaqAccordion(items) {
  const rows = items.map(it => `<details class="faq-item"><summary>${it.q}<span class="faq-toggle">+</span></summary><div class="faq-answer">${it.a}</div></details>`).join('');
  return `<div class="faq-shell">${rows}</div>`;
}

export function renderFactGrid(cards) {
  return `<div class="fact-grid">${cards.map(c => `<div class="fact-card"><div class="fact-label">${c.label}</div><div class="fact-value">${c.value}</div></div>`).join('')}</div>`;
}

export function renderRelatedLinks(links) {
  return `<p class="related-links">${links.map(l => `<a href="${l.href}">${l.label}</a>`).join(' &middot; ')}</p>`;
}

export function renderList(items, ordered = false) {
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag} class="styled">${items.map(i => `<li>${i}</li>`).join('')}</${tag}>`;
}

export function renderPage({ lang = 'en', head, headerHtml, bodyHtml, footerHtml, extraScripts = '' }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
${head}
</head>
<body>
${headerHtml}
<main>
${bodyHtml}
</main>
${footerHtml}
<script defer src="/assets/js/nav.js"></script>
${extraScripts}</body>
</html>
`;
}

export function escAttr(s = '') {
  return String(s).replace(/"/g, '&quot;');
}
