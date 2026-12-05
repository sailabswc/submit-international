import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { africanJurisdictions } from '../src/data/africa-catalogue.js';
import { getAllCountryProfileEntries } from '../src/services/africaComplianceCatalogue.js';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '../..');
const outputDirectory = path.join(repositoryRoot, 'docs');
const outputPath = path.join(outputDirectory, 'AFRICA_COMPLIANCE_RESEARCH_AND_EXECUTION_PLAN.md');
const sectionTitles = {
  businessFormation: 'Business registration and formation',
  tax: 'Tax obligations',
  payrollAndSocialSecurity: 'Payroll and social security',
  employmentAndOhs: 'Employment, health and safety',
  dataProtectionAndCyber: 'Data protection and cyber',
  amlAndBeneficialOwnership: 'AML and beneficial ownership',
  accountingAuditAndRecords: 'Accounting, audit and records',
  sectorCustomsEnvironment: 'Sector, customs and environment',
  enforcementAndPenalties: 'Enforcement and penalties',
};
const omittedFields = new Set(['sourceUrls', 'sourceRegister', 'verificationIssues', 'status']);

function markdownValue(value) {
  if (value === null || value === undefined || value === '') return 'Not stated in this draft; verify before relying on it.';
  if (Array.isArray(value)) {
    return value.length ? value.map((item) => `  - ${markdownValue(item)}`).join('\n') : 'No items recorded.';
  }
  if (typeof value === 'object') {
    return Object.entries(value)
      .filter(([key]) => !omittedFields.has(key))
      .map(([key, item]) => `  - **${key}:** ${markdownValue(item)}`)
      .join('\n') || 'No details recorded.';
  }
  return String(value).replace(/\r?\n/g, ' ').trim();
}

function collectUrls(value, urls = new Set()) {
  if (typeof value === 'string') {
    for (const match of value.matchAll(/https?:\/\/[^\s"'<>]+/g)) {
      urls.add(match[0].replace(/[),.;]+$/, ''));
    }
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectUrls(item, urls));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectUrls(item, urls));
  }
  return urls;
}

function renderProfile(entry) {
  const { batchId, researchAsOf, profile } = entry;
  const state = profile.coverageStatus || profile.researchStatus || entry.batchReleaseStatus;
  const lines = [
    `## ${profile.name} (${profile.code})`,
    '',
    `**Research batch:** AFRICA-${batchId} · **Research date recorded:** ${researchAsOf || 'not recorded'} · **Status:** \`${state}\``,
    '',
  ];

  if (profile.currency) lines.push(`**Currency:** ${profile.currency}`);
  if (profile.officialWorkingLanguageForLegalSources?.length) {
    lines.push(`**Legal-source languages recorded:** ${profile.officialWorkingLanguageForLegalSources.join(', ')}`);
  }
  if (profile.subnationalModel) {
    lines.push('', '**Local-jurisdiction scope:**', '', markdownValue(profile.subnationalModel));
  }

  for (const [key, title] of Object.entries(sectionTitles)) {
    const section = profile[key];
    if (!section) continue;
    lines.push('', `### ${title}`, '');
    for (const [field, value] of Object.entries(section)) {
      if (omittedFields.has(field)) continue;
      lines.push(`- **${field}:** ${markdownValue(value)}`);
    }
    if (section.status) lines.push(`- **Research status:** \`${section.status}\``);
  }

  const issues = profile.openVerificationItems || profile.verificationIssues || [];
  lines.push('', '### Open verification items', '');
  lines.push(issues.length
    ? issues.map((item) => `- ${item}`).join('\n')
    : '- No open verification items were recorded; this is not evidence that the profile is legally verified.');

  const urls = [...collectUrls(profile)].sort();
  lines.push('', '### Source URLs recorded in the profile', '');
  lines.push(urls.length
    ? urls.map((url) => `- <${url}>`).join('\n')
    : '- No source URL is recorded. Source discovery and primary-source verification remain required.');
  lines.push('', 'Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.');

  return lines.join('\n');
}

async function buildReport() {
  const entries = await getAllCountryProfileEntries();
  const byCode = new Map(entries.map((entry) => [entry.profile.code, entry]));
  const nonSouthAfricanCodes = entries.map((entry) => entry.profile.code);
  const missingProfiles = africanJurisdictions
    .filter(({ code }) => code !== 'ZA' && !byCode.has(code))
    .map(({ code, name }) => `${name} (${code})`);

  const lines = [
    '# Africa compliance research and execution plan',
    '',
    `Generated from the checked-in research profiles. Catalogue coverage: ${africanJurisdictions.length} jurisdictions; ${entries.length} non-South-African draft profiles; ${missingProfiles.length} non-South-African countries without a profile.`,
    '',
    '> **Publication gate:** This is a research index, not legal advice or a production compliance calendar. Drafts are not verified law. Do not rely on rates, deadlines, penalties, applicability, or filing procedures until the current consolidated law, commencement, official regulator instructions, and jurisdiction-specific applicability have been checked and independently reviewed. A missing value is unknown, not zero or “not applicable.”',
    '',
    'South Africa remains the existing detailed product baseline. The 53 other profiles are stored in `submit-international-backend/src/data/compliance/africa-batch-001.json` through `africa-batch-011.json`; this report renders their recorded profile findings and verification gaps.',
    '',
    '## Four country-wide research and delivery sweeps',
    '',
    'Each sweep covers all 54 jurisdictions, including a regression pass over South Africa. They are sequential gates, not claims that all legal research is complete.',
    '',
    '## Supplemental research inputs reviewed',
    '',
    'The supplied `deep-research-report.md`, `deep-research-report-0-15-african-additions.md`, `deep-research-report-10-15-african-additions.md`, and `Executive Summary-African Expansion.pdf` were reviewed as discovery leads, not treated as legal authority. Their country-level figures generally lack directly linked, provision-specific sources, and the materials conflict on Comoros corporate tax (15% versus 35%), Republic of the Congo corporate-tax filing dates (end-June versus March/May), and Botswana corporate tax (25% in the executive summary versus 22% in the country note).',
    '',
    '- The checked-in profiles retain disputed values as unknown/null and explicitly identify the related verification work; do not overwrite those safeguards with an attachment value.',
    '- Botswana’s profile identifies replacement Income Tax, Tax Administration, and VAT Acts enacted in 2026 and leaves rates and commencement details unresolved. The supplied 2025/26 budget summary is not a substitute for extracting the operative 2026 Acts and commencement orders. See the [official Botswana 2025/26 budget summary](https://www.gov.bw/sites/default/files/2025-03/key%20features%20of%20the%202025-2026%20Budget%20Speech%20FINAL.pdf) and the [2026 Act index](https://elaws.gov.bw/historical-legislation/2026act/).',
    '- Egypt’s profile records a reported 14% VAT rate but keeps current amendments, thresholds, and filing rules under verification. The [Egyptian Tax Authority’s VAT Law No. 67/2016](https://www.eta.gov.eg/sites/default/files/2024-02/Law-english-no.67-2016.pdf.pdf) and [executive regulations](https://www.eta.gov.eg/sites/default/files/2024-02/VAT-Executive-Regulations-English.pdf) are primary texts to reconcile; they do not validate the attachments’ other deadlines or 2025 regulatory claims by themselves.',
    '- Narrative claims that country JSON, routes, tests, or a separate feature branch/PR were already created are not accepted as repository state. This report and its implementation notes are based on the checked-in files and checks performed for this work.',
    '',
    '### Sweep 1 — Legal-source and jurisdiction foundation (54/54)',
    '',
    '- For each country, identify the official company registrar, revenue authority, labour/OHS authority, social-insurance institutions, privacy regulator, AML supervisor/FIU, environmental and sector regulators, and local government tiers.',
    '- Capture official gazette/consolidated laws, amendment and commencement dates, source language, stable URLs, source retrieval date, and the authority responsible for interpretation/enforcement.',
    '- Distinguish national rules from federal/state/provincial/county/municipal rules; require business address, activity, legal form, workforce, and transaction attributes before applicability decisions.',
    '- Current repo baseline: 53 research profiles exist, but source counts and evidence quality vary; several profiles explicitly have no source URL or outstanding primary-source gaps. South Africa is represented by its existing modules.',
    '',
    '### Sweep 2 — Ten minimum obligation slots per country (54/54)',
    '',
    'Use these as structured research slots; applicability, exact forms, thresholds, cadence, deadlines, and sanctions must be sourced country by country. Add obligations where the local model needs them; do not force a false universal rule.',
    '',
    'The current country profiles are research profiles organized by topic, not ten normalized, legally verified obligation records per country. Sweep 2 must create and source those records before the product can claim that target is met.',
    '',
    '1. Entity formation, tax identification, and registration/change filings.',
    '2. Annual company returns, statutory registers, financial statements, and beneficial-owner filings where required.',
    '3. Corporate income, turnover, or other direct business tax returns and payments.',
    '4. VAT/GST/sales tax, indirect-tax registration, invoicing, and returns.',
    '5. Payroll tax, PAYE/withholding, employee reporting, and remittance.',
    '6. Social security, pension, health, and work-injury registration/contributions.',
    '7. Employment contracts, wages, time/leave, records, and termination requirements.',
    '8. Workplace OHS plus activity-triggered food hygiene/public-health controls.',
    '9. Municipal/local business, premises, land-use, trading, and location-specific levies/permits.',
    '10. Risk-based overlays: data protection, AML/CFT, sector licensing, customs, environment, accounting/audit, and penalty/appeal rules.',
    '',
    'For every obligation, store a stable identifier, responsible entity, trigger/applicability predicate, required action or submission, official form/portal, recurrence and deadline rule (or explicitly unknown), source instrument and article, effective period, sanctions, owner, evidence checklist, confidence, review state, and last/next review date. The ten slots are a minimum scaffold, not a limit.',
    '',
    '### Sweep 3 — Independent legal verification and operationalization (54/54)',
    '',
    '- Validate every candidate against the current official primary text and current authority guidance; reconcile amendments, commencement, exemptions, thresholds, calendars, and penalties.',
    '- Have jurisdiction-competent reviewers approve each rule. Preserve reviewer identity, evidence, changes, effective-dated versions, and superseded rules.',
    '- Normalize only after verification into the shared obligation schema. Keep drafts searchable for research/AI with conspicuous draft labels, but prevent them creating due-date tasks or legal-compliance scores.',
    '- Add contract tests for rule applicability, local variation, date calculations, effective-period boundaries, evidence links, and rollback to the prior version.',
    '',
    '### Sweep 4 — Database, AI, dashboards, and safe connectors (54/54)',
    '',
    '- Migrate the versioned country reference catalogue to PostgreSQL; seed idempotently; keep user/company completion, evidence, deadlines, and audit history tenant-scoped.',
    '- Ground Emma-i with jurisdiction-specific retrieved sources and the selected business context. Return citations and source dates; label unknowns and stale evidence; do not let an LLM invent duties, calculate unsupported deadlines, or mark tasks complete.',
    '- Populate dashboards, filing workflows, risk and maturity reports from verified rules plus user records/evidence, not from draft summaries alone.',
    '- Integrate a government portal only when the authority publishes a usable API, terms and authentication flow are understood, and a sandbox/idempotency/retry/audit design has passed review. Until then, create human-reviewed filing checklists or drafts only; do not claim automated submissions.',
    '',
    '## Architecture and publication gates',
    '',
    '- **Canonical research:** version-controlled country profile files plus source registers; PostgreSQL reference tables hold versioned snapshots for runtime retrieval.',
    '- **Company execution:** existing company, obligation, task, and audit-event tables remain the tenant-specific workflow layer. A country rule is instantiated for a company only after its applicability has been resolved.',
    '- **Current AI grounding:** the backend supplies the selected country profile and uses keyword topic selection. It does not yet provide embeddings/vector search, live official-source retrieval, or document-grounded company compliance evaluation.',
    '- **Target AI retrieval:** select by country, topic, entity, location, and effective date; cite source records; separate draft from verified content; refuse definitive answers when evidence is absent.',
    '- **Connectors:** authority-specific adapters are independent of generic obligation logic. Each requires published endpoints, consented credentials, explicit user review, response reconciliation, idempotency, and auditable receipts.',
    '- **Go-live gate:** all ten minimum obligations for the target company profile have traceable current primary sources, competent legal review, tests, localization, and operational owners. Non-reviewed rules stay research-only.',
    '',
    '## Country-by-country findings',
    '',
    'The entries below reproduce the country-specific authorities, frameworks, requirements, tax fields, source URLs, and open verification items already present in the draft research files. The cited material is not independently refreshed by this report generation.',
    '',
  ];

  for (const country of africanJurisdictions) {
    if (country.code === 'ZA') {
      lines.push(
        '## South Africa (ZA)',
        '',
        '**Status:** Existing South African modules are the reference implementation and are kept separate from the Africa draft profile files.',
        '',
        '**Current module areas:** CIPC/company registry; SARS/direct and indirect tax; labour; occupational health and safety; POPIA; B-BBEE; FICA; municipal; industry; tax engine.',
        '',
        '**Next research action:** Regression-check this baseline against current primary-source citations and confirm it covers the same ten obligation slots used in Sweep 2 before using it as a pattern for other countries.',
        ''
      );
      continue;
    }

    const entry = byCode.get(country.code);
    if (!entry) {
      lines.push(`## ${country.name} (${country.code})`, '', 'No country profile is present; the entire research profile remains pending.', '');
      continue;
    }
    lines.push(renderProfile(entry), '');
  }

  lines.push('## Current profile inventory', '');
  lines.push(`- Country catalogue: ${africanJurisdictions.length} entries.`);
  lines.push(`- Non-South-African profiles: ${entries.length} across ${new Set(entries.map((entry) => entry.batchId)).size} batches.`);
  lines.push(`- Missing non-South-African profiles: ${missingProfiles.length ? missingProfiles.join(', ') : 'none'}.`);
  lines.push('- Production-verified non-South-African legal modules: none; all remain gated as research-only.');
  lines.push('- Government submission connectors: not activated by this work; each requires an official, supported authority interface and an approved credential/consent model.');
  lines.push('');

  await mkdir(outputDirectory, { recursive: true });
  await writeFile(outputPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Generated ${path.relative(repositoryRoot, outputPath)} from ${entries.length} non-South-African profiles.`);
  if (missingProfiles.length) {
    throw new Error(`Missing profiles for: ${missingProfiles.join(', ')}`);
  }
}

buildReport().catch((error) => {
  console.error(`Research report generation failed: ${error.message}`);
  process.exitCode = 1;
});
