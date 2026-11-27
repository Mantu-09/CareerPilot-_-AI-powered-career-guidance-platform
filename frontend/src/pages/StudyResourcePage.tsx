import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import resources from '../content/studyResources.json';
import { CAREER_HUBS } from '../content/careers/careerHubData';

const NOINDEX_RESOURCE_PATHS = new Set([
  '/papers/jee-advanced-2024',
  '/papers/gate-cs-2025',
  '/papers/upsc-prelims-2025',
  '/papers/neet-ug-2025',
]);

function RankEstimate() {
  const [percentile, setPercentile] = useState('');
  const [cohort, setCohort] = useState('1000000');
  const n = Number(cohort);
  const p = Number(percentile);
  const valid = percentile.trim() && cohort.trim() && Number.isSafeInteger(n) && n > 0 && Number.isFinite(p) && p >= 0 && p <= 100;
  return <fieldset className="grid gap-4 rounded-xl border border-slate-300 dark:border-slate-700 p-6 bg-slate-50 dark:bg-slate-800/50">
    <legend className="font-semibold text-base px-2">Percentile to Estimated Rank Calculator</legend>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        <span>NTA Percentile Score (0–100)</span>
        <input className="border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 bg-white dark:bg-slate-900" type="number" min="0" max="100" step="any" placeholder="e.g. 98.75" value={percentile} onChange={e => setPercentile(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        <span>Total Candidates in Cohort (assumption, enter your session's candidate count)</span>
        <input className="border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 bg-white dark:bg-slate-900" type="number" min="1" placeholder="e.g. 1000000" value={cohort} onChange={e => setCohort(e.target.value)} />
      </label>
    </div>
    <div className="text-xs text-slate-500">
      Formula: <code>Estimated Rank = ⌊((100 - P) / 100) × N⌋ + 1</code> | Inputs: Percentile (P) and Cohort Size (N) assumption only.
    </div>
    <output className="p-4 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 font-semibold text-indigo-900 dark:text-indigo-200 text-base" aria-live="polite">
      {valid ? `Estimated All India Rank: ~${Math.min(n, Math.round(n * (100 - p) / 100) + 1).toLocaleString('en-IN')}` : 'Enter a valid percentile (0–100) and cohort size to view projection.'}
    </output>
    <div className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-800 leading-relaxed">
      <strong>Statistical Disclaimer:</strong> This tool provides an indicative projection for informational purposes based on candidate distribution curves. It is NOT an official rank certificate or admission guarantee. Actual CRL ranks are awarded exclusively by the National Testing Agency (NTA) incorporating multi-session normalization, inter-shift tie-breakers, and category reservations. Official cutoff archives are maintained by JoSAA at <a href="https://josaa.nic.in/or-cr/" className="underline font-semibold" target="_blank" rel="noopener noreferrer">josaa.nic.in/or-cr/</a>.
    </div>
  </fieldset>;
}

const choices = [
  ['Model motion or build a circuit', 'Explore physics and mathematics. Try measuring the distance a toy car travels at three different ramp heights and graph the results.'],
  ['Study living organisms', 'Explore biology and chemistry. Draw a labelled diagram from a specimen and explain what each structure does.'],
  ['Work out how a business earns money', 'Explore commerce, accountancy and economics. Build an income and expense statement for a school event.'],
  ['Investigate people, places or public decisions', 'Explore humanities and social sciences. Compare two accounts of a local issue and identify what evidence each uses.']
];
function StreamChoices() {
  const [selected, setSelected] = useState('');
  return <fieldset className="grid gap-3 rounded-lg border p-5"><legend>Which activity interests you?</legend>
    {choices.map(([label]) => <label key={label}><input type="radio" name="activity" checked={selected === label} onChange={() => setSelected(label)} /> {label}</label>)}
    <output aria-live="polite">{choices.find(([label]) => label === selected)?.[1]}</output>
  </fieldset>;
}

export default function StudyResourcePage() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/$/, '');
  const page = resources.find(item => item.path === normalizedPath);
  if (!page) return null;
  const paper = page.path.startsWith('/papers/');
  const isNoindex = NOINDEX_RESOURCE_PATHS.has(page.path);
  return <article className="mx-auto max-w-3xl px-5 py-10 space-y-6 text-slate-900 dark:text-slate-100">
    <Helmet>
      <title>{`${page.title} | CareerPilot`}</title>
      <meta name="description" content={page.description} />
      <link rel="canonical" href={`https://careerpilot.software${page.path}`} />
      <meta name="robots" content={isNoindex ? 'noindex, follow' : 'index, follow'} />
    </Helmet>
    <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / {paper && <><Link to="/papers">Papers</Link> / </>}{page.title}</nav>
    <h1 className="text-3xl font-bold">{page.title}</h1><p>{page.description}</p>
    <p><time dateTime={page.updated}>Last updated: {page.updated}</time></p>
    {page.path === '/tools/rank-predictor' && <RankEstimate />}
    {page.path === '/tools/stream-selector' && <StreamChoices />}
    {page.sections.map(section => <section key={section.heading}><h2 className="font-semibold text-xl">{section.heading}</h2><p>{section.text}</p></section>)}
    {page.sources.length > 0 && <section><h2 className="font-semibold text-xl">Official sources</h2><ul>{page.sources.map(([label, url]) => <li key={url}><a className="text-indigo-700 underline" href={url}>{label}</a></li>)}</ul></section>}
    {page.path === '/career-roadmaps' && <ul>{Object.values(CAREER_HUBS).map(c => <li key={c.slug}><Link className="underline" to={'/careers/'+c.slug}>{c.name}</Link> — {c.tagline}</li>)}</ul>}
    <nav aria-label="Related resources" className="flex flex-wrap gap-4">
      {page.exams.map(slug => <Link className="underline" key={slug} to={'/exams/'+slug}>{slug.replace(/-/g,' ').toUpperCase()} preparation guide</Link>)}
      <Link to="/tools/rank-predictor">Rank &amp; Percentile Estimator</Link><Link to="/guides/choose-stream-after-class-10">Choose a stream after Class 10</Link>
      {paper && <Link to="/paper-requests">Request a missing paper</Link>}
    </nav>
  </article>;
}
