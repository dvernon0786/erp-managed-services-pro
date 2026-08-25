// Authored content generators for erp-consulting-experts.com's 38 pages.
// Per CONTENT_RULES.md: enterprise track, book-assessment CTA, ROI model
// with inputs/calc/assumptions on every page, case-study sections labeled
// hypothetical (no fabricated client names/numbers), no invented
// certifications/partnerships/testimonials. Ranges are stated as ranges
// with assumptions, never single-number claims.

import { pageTitle } from './second-site-manifest.mjs';

function titleCase(s) {
  return s.replace(/\b\w/g, c => c.toUpperCase());
}

const CTA = {
  heading: 'Ready to plan your ERP implementation?',
  body: 'Our consultants work with evaluation committees and IT leadership at organisations selecting or implementing ERP platforms. An assessment takes 45 minutes and produces a written summary you can bring to your steering committee.',
  ctaLabel: 'Book an assessment',
};

export function pillarContent(page) {
  const kw = page.keyword;
  const title = pageTitle(page);
  const platform = page.platform;

  return {
    h1: title,
    pillTags: ['Enterprise', platform || 'ERP', 'Implementation Guide'],
    introParagraph: platform
      ? `${title} refers to the engagement, selection, and delivery work involved in bringing ${platform} into production for an organisation that has decided — or is deciding — to run its core operations on the platform. This guide covers what the work actually involves, how to evaluate a partner, and where implementations most often go over budget or schedule.`
      : `${title} covers the practical work of selecting, planning, and delivering an ERP implementation: what a credible ${kw.includes('plan') ? 'plan' : 'engagement'} looks like, the decision points that determine cost and timeline, and the questions worth asking before signing a statement of work.`,
    howItWorksHeading: 'How it works',
    howItWorksParagraph: platform
      ? `A ${platform} implementation typically runs through discovery and fit-gap analysis, configuration and data migration planning, integration design, testing, and cutover, followed by a hypercare period. The sequence is broadly consistent across ERP platforms; what differs by platform is the configuration depth, the maturity of pre-built connectors, and how much of the work is configuration versus custom development. Engagements led by a partner with direct ${platform} delivery experience tend to surface integration and data-quality risk earlier, because they have seen the platform's specific failure modes before.`
      : `An ERP implementation engagement typically runs through discovery (current-state process and systems audit), platform and partner selection if not already decided, fit-gap analysis against the chosen platform, configuration and data migration planning, integration design, user acceptance testing, and cutover, followed by a hypercare period of 60-90 days. The specifics vary by platform and organisation size, but the sequence and the risk points are consistent enough to plan against.`,
    criteriaHeading: 'Selection criteria',
    criteriaTable: {
      headers: ['Criterion', 'What to evaluate'],
      rows: [
        ['Direct platform experience', platform
          ? `Ask for references from ${platform} implementations completed in the last 18 months, not case studies from years ago — the platform and its ecosystem change.`
          : 'Ask for references from implementations on your specific platform completed in the last 18 months, not older case studies.'],
        ['Team continuity', 'Confirm which named consultants will actually staff your engagement, and what happens if a key person leaves mid-project. Turnover on a long implementation is common and should be planned for contractually.'],
        ['Data migration approach', 'A credible partner can describe their data migration methodology in specific terms: how they handle data cleansing, what tools they use for mapping, and how many migration dry-runs are built into the plan before cutover.'],
        ['Fixed-scope vs. time-and-materials', 'Understand what is fixed-price, what is time-and-materials, and what triggers a change order. Ambiguity here is the most common source of budget overrun disputes.'],
        ['Post-go-live support', 'Confirm what happens after cutover: is hypercare included, what is the handover to steady-state support, and is that support the same firm or a different one.'],
      ],
    },
    faqHeading: 'Frequently asked questions',
    faqItems: pillarFaqs(page),
    relatedHeading: 'Related guides',
  };
}

function pillarFaqs(page) {
  const kw = page.keyword;
  const platform = page.platform;
  const costQ = platform
    ? `What does a ${platform} implementation typically cost?`
    : `What does an ERP implementation typically cost?`;
  const costA = platform
    ? `Cost depends heavily on company size, module scope, and data/integration complexity. As a directional range, small-to-mid-market ${platform} implementations commonly fall in the low-to-mid six figures, with larger multi-entity or heavily customised deployments running well beyond that. Treat any single-number quote you receive before a discovery phase with scepticism — a credible partner will not commit to a firm number until they have seen your current-state estate.`
    : `Cost depends on company size, platform, module scope, and data/integration complexity, and ranges widely across the market — from the low six figures for a focused mid-market deployment to seven figures for a multi-entity enterprise rollout with heavy customisation. A credible estimate follows a discovery phase, not a sales call.`;

  return [
    { q: costQ, a: costA },
    { q: `How long does ${platform ? `a ${platform} implementation` : 'an ERP implementation'} take?`, a: `Timelines typically range from 3-9 months for a focused mid-market deployment to 12-36 months for a multi-entity enterprise rollout with significant customisation or a phased regional go-live plan. The single biggest driver of timeline slippage is data migration complexity being underestimated during scoping.` },
    { q: `What is the single biggest risk in ${kw.includes('implementation') ? 'this kind of implementation' : 'an engagement like this'}?`, a: `Underestimating data migration and integration complexity is the most consistent cause of overrun across ERP implementations of every platform. Legacy data is rarely as clean as assumed, and integration points that seemed simple during scoping often reveal edge cases once real data is tested against them. Budgeting explicit time for data cleansing and running more than one migration dry-run before cutover reduces this risk materially.` },
  ];
}

export function roiCalcContent(page) {
  const kw = page.keyword;
  const title = pageTitle(page);
  const platform = page.platform;

  return {
    h1: `${title} ROI Calculator`,
    pillTags: ['Enterprise', platform || 'ERP', 'ROI Model'],
    introParagraph: `Engaging ${platform ? `a ${platform} ` : 'an '}${kw.includes('consultant') || kw.includes('consulting') ? 'consultant' : 'implementation partner'} is a cost you take on to avoid a larger one: a failed or delayed implementation, or an implementation that goes live but doesn't fit how the business actually works. This page models the return in terms an evaluation committee can defend — inputs, formula, and stated assumptions, not a single number.`,
    inputsHeading: 'Input assumptions',
    inputsTable: {
      headers: ['Input', 'Typical range', 'Notes'],
      rows: [
        ['Internal project team time (person-months)', '4-24', 'Include business SME time, not just IT — this is consistently under-budgeted in internal estimates.'],
        ['Fully-loaded cost per internal person-month', '$8,000-$16,000', 'Salary, benefits, and overhead. Use your HR figure, not salary alone.'],
        ['External consulting/implementation cost', '$100,000-$1,500,000+', 'Varies enormously by platform, company size, and scope. Get this from a discovery-phase quote, not a sales estimate.'],
        ['Cost of a delayed go-live (per month)', '$20,000-$250,000', 'Estimate from carrying legacy system costs, deferred process improvements, and opportunity cost of the team\'s time.'],
        ['Probability-weighted rework cost if scope is wrong', '10-30% of external cost', 'A rough allowance for fit-gap misses that surface after go-live — higher for organisations skipping a thorough discovery phase.'],
        ['Annual run-rate savings once live', '5-20% of pre-implementation operating cost', 'Depends heavily on how manual/fragmented the prior process was. Conservative estimates use the low end.'],
      ],
    },
    calcHeading: 'Calculation model',
    calcTable: {
      headers: ['Component', 'Formula'],
      rows: [
        ['Total internal cost', 'Person-months × fully-loaded cost per person-month'],
        ['Total project cost', 'Internal cost + external consulting cost'],
        ['Expected rework cost', 'External cost × rework probability'],
        ['Delay risk cost', 'Estimated delay months × monthly delay cost'],
        ['Total investment (risk-adjusted)', 'Project cost + expected rework cost + delay risk cost'],
        ['Payback period', 'Total investment ÷ annual run-rate savings'],
      ],
    },
    assumptionsHeading: 'Stated assumptions',
    assumptionsItems: [
      'Run-rate savings ranges are drawn from published implementation case data across platforms and are directional, not a guarantee — your actual result depends on how much of the savings requires process change your organisation is prepared to make, not just system change.',
      'The rework-cost allowance assumes a discovery phase was completed before the external cost was quoted. Skipping discovery raises both the probability and size of rework.',
      'This model does not include the cost of a failed implementation restart, which is materially higher than the rework allowance above and outside the scope of a directional ROI model.',
      'Person-month costs above are internal team costs only; they do not include the opportunity cost of what that team would otherwise have delivered — a real cost, but one your organisation is better positioned to estimate than a generic model.',
    ],
    strongestHeading: 'When the business case is strongest',
    strongestItems: [
      'Your current system requires significant manual workaround effort that a modern platform would eliminate',
      'You are already paying for parallel/duplicate systems that a single platform would consolidate',
      'Your organisation has completed (or is willing to complete) a proper discovery and fit-gap phase before committing to scope',
      'Leadership has aligned on the process changes the new platform will require, not just the technology change',
    ],
  };
}
