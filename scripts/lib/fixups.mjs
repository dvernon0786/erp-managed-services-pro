// The three sanctioned mechanical edits applied during extraction:
// 1. Strip trailing "..." truncation artifacts from titles.
// 2. Drop the pillar QA warning banner entirely (never rendered).
// 3. Leave /assessment hrefs as-is — the target now resolves for real.

const TRAILING_ELLIPSIS = /\s*\.{3}\s*$/;

export function stripEllipsis(s = '') {
  return s.replace(TRAILING_ELLIPSIS, '');
}

export function applyTitleFixups(data) {
  if (data.title) data.title = stripEllipsis(data.title);
  if (data.rawTitle) data.rawTitle = stripEllipsis(data.rawTitle);
  if (data.ogDescription) data.ogDescription = stripEllipsis(data.ogDescription);
}
