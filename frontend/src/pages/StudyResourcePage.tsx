import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import resources from '../content/studyResources.json';
import { CAREER_HUBS } from '../content/careers/careerHubData';

function RankEstimate() {
  const [percentile, setPercentile] = useState('');
  const [cohort, setCohort] = useState('');
  const n = Number(cohort);
  const p = Number(percentile);
  const valid = percentile.trim() && cohort.trim() && Number.isSafeInteger(n) && n > 0 && Number.isFinite(p) && p >= 0 && p <= 100;
  return <fieldset className="grid gap-3 rounded-lg border p-5">
    <legend>Estimate your position</legend>
    <label>Percentile (0–100) <input className="border p-2" type="number" min="0" max="100" step="any" value={percentile} onChange={e => setPercentile(e.target.value)} /></label>
    <label>Candidates in the cohort <input className="border p-2" type="number" min="1" value={cohort} onChange={e => setCohort(e.target.value)} /></label>
    <output aria-live="polite">{valid ? 'Approximate rank: ' + Math.min(n, Math.round(n * (100 - p) / 100) + 1).toLocaleString('en-IN') : 'Enter a percentile and a positive whole-number cohort size.'}</output>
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
  const page = resources.find(item => item.path === pathname.replace(/\/$/, ''));
  if (!page) return null;
  const paper = page.path.startsWith('/papers/');
  return <article className="mx-auto max-w-3xl px-5 py-10 space-y-6 text-slate-900 dark:text-slate-100">
    <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / {paper && <><Link to="/papers">Papers</Link> / </>}{page.title}</nav>
    <h1 className="text-3xl font-bold">{page.title}</h1><p>{page.description}</p>
    <p><time dateTime={page.updated}>Updated 24 November 2026</time></p>
    {page.path === '/tools/rank-predictor' && <RankEstimate />}
    {page.path === '/tools/stream-selector' && <StreamChoices />}
    {page.sections.map(section => <section key={section.heading}><h2 className="font-semibold text-xl">{section.heading}</h2><p>{section.text}</p></section>)}
    {page.sources.length > 0 && <section><h2 className="font-semibold text-xl">Official sources</h2><ul>{page.sources.map(([label, url]) => <li key={url}><a className="text-indigo-700 underline" href={url}>{label}</a></li>)}</ul></section>}
    {page.path === '/career-roadmaps' && <ul>{Object.values(CAREER_HUBS).map(c => <li key={c.slug}><Link className="underline" to={'/careers/'+c.slug}>{c.name}</Link> — {c.tagline}</li>)}</ul>}
    <nav aria-label="Related resources" className="flex flex-wrap gap-4">
      {page.exams.map(slug => <Link className="underline" key={slug} to={'/exams/'+slug}>{slug.replace(/-/g,' ').toUpperCase()} preparation guide</Link>)}
      <Link to="/colleges/predictor">College predictor</Link><Link to="/guides/choose-stream-after-class-10">Choose a stream after Class 10</Link>
      {paper && <Link to="/paper-requests">Request a missing paper</Link>}
    </nav>
  </article>;
}
