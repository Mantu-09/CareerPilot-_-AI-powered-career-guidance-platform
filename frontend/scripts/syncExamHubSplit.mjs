import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..');
const requireFromFrontend = createRequire(path.join(frontendDir, 'package.json'));
const esbuild = requireFromFrontend('esbuild');

const ENTRY_PATH = path.join(frontendDir, 'src/content/exams/examHubData.ts');
const SEO_META_OUT = path.join(frontendDir, 'src/content/exams/examHubSeoMeta.generated.json');
const CHUNKS_DIR = path.join(frontendDir, 'src/content/exams/chunks');

export function loadSourceExamHubs() {
  const result = esbuild.buildSync({
    entryPoints: [ENTRY_PATH],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const mod = { exports: {} };
  const wrapped = `(function(exports, require, module, __filename, __dirname) {\n${code}\n})`;
  const wrapper = vm.runInThisContext(wrapped, { filename: ENTRY_PATH });
  wrapper(mod.exports, requireFromFrontend, mod, ENTRY_PATH, path.dirname(ENTRY_PATH));
  return mod.exports.EXAM_HUBS;
}

export function buildSplitPayloads(examHubs) {
  const bySlug = {};
  const directory = [];
  const chunkFiles = {};

  for (const slug of Object.keys(examHubs)) {
    const h = examHubs[slug];
    const summary = {
      slug: h.slug,
      name: h.name,
      shortName: h.shortName,
      officialTitle: h.officialTitle,
      category: h.category,
      totalMarks: h.pattern.totalMarks,
      tagline: h.tagline,
      metaTitle: h.metaTitle,
      metaDescription: h.metaDescription,
      primaryTargetKeyword: h.primaryTargetKeyword,
      datePublished: h.datePublished || h.lastUpdated,
      lastUpdated: h.lastUpdated,
      faqs: h.faqs,
    };
    bySlug[slug] = summary;
    directory.push({
      slug: h.slug,
      name: h.name,
      shortName: h.shortName,
      category: h.category,
      totalMarks: h.pattern.totalMarks,
    });
    chunkFiles[`${slug}.json`] = JSON.stringify(h, null, 2) + '\n';
  }

  return {
    seoMetaJson: JSON.stringify({ directory, bySlug }, null, 2) + '\n',
    chunkFiles,
    count: directory.length,
  };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const hubs = loadSourceExamHubs();
  const { seoMetaJson, chunkFiles, count } = buildSplitPayloads(hubs);

  if (checkOnly) {
    if (!fs.existsSync(SEO_META_OUT)) {
      console.error('DRIFT ERROR: examHubSeoMeta.generated.json missing. Run node scripts/syncExamHubSplit.mjs');
      process.exit(1);
    }
    const curMeta = fs.readFileSync(SEO_META_OUT, 'utf8');
    if (curMeta !== seoMetaJson) {
      console.error('DRIFT ERROR: examHubSeoMeta.generated.json is out of sync with examHubData/examHubs2027. Run node scripts/syncExamHubSplit.mjs');
      process.exit(1);
    }
    for (const [fname, content] of Object.entries(chunkFiles)) {
      const fpath = path.join(CHUNKS_DIR, fname);
      if (!fs.existsSync(fpath) || fs.readFileSync(fpath, 'utf8') !== content) {
        console.error(`DRIFT ERROR: chunks/${fname} is out of sync with examHubData/examHubs2027. Run node scripts/syncExamHubSplit.mjs`);
        process.exit(1);
      }
    }
    console.log(`EXAM HUB SPLIT CHECK OK: ${count} hubs matched generated SEO metadata + chunk files.`);
    process.exit(0);
  }

  fs.mkdirSync(CHUNKS_DIR, { recursive: true });
  fs.writeFileSync(SEO_META_OUT, seoMetaJson, 'utf8');
  for (const [fname, content] of Object.entries(chunkFiles)) {
    fs.writeFileSync(path.join(CHUNKS_DIR, fname), content, 'utf8');
  }
  console.log(`Generated lightweight examHubSeoMeta.generated.json (${(Buffer.byteLength(seoMetaJson) / 1024).toFixed(1)} KB) + ${count} per-exam chunks -> src/content/exams/chunks/`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
