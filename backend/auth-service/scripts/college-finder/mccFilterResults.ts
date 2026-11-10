import axios from 'axios';

interface MccDoc {
  text: string;
  url: string;
  sizeText?: string;
}

async function scrapePage(url: string): Promise<MccDoc[]> {
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    timeout: 20000,
  });

  const html: string = res.data;
  const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  const docs: MccDoc[] = [];

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    const rawText = match[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (href.endsWith('.pdf')) {
      docs.push({ text: rawText, url: href });
    }
  }
  return docs;
}

async function main() {
  console.log('Scraping ug-medical-counselling and archive-ug...');
  const currentDocs = await scrapePage('https://mcc.nic.in/ug-medical-counselling/');
  const archiveDocs = await scrapePage('https://mcc.nic.in/archive-ug/');

  const allDocs = [...currentDocs, ...archiveDocs];
  console.log(`Total PDF links scraped: ${allDocs.length}`);

  // We are looking for Allotment Results across years 2022 to 2026:
  // "Final Result", "Provisional Result", "Allotment Result", "Round 1", "Round 2", "Round 3", "Mop-up", "Stray"
  const resultDocs: { year: string; round: string; type: string; text: string; url: string }[] = [];

  for (const doc of allDocs) {
    const t = doc.text.toLowerCase();
    const u = doc.url.toLowerCase();

    // Look for results / allotment lists
    if (
      (t.includes('result') || t.includes('allotment') || u.includes('result') || u.includes('allotment')) &&
      (t.includes('ug') || t.includes('mbbs') || t.includes('bds') || u.includes('ug')) &&
      !t.includes('refund') &&
      !t.includes('seat matrix') &&
      !t.includes('schedule') &&
      !t.includes('advisory') &&
      !t.includes('notice') &&
      !t.includes('user guide')
    ) {
      // Determine year
      let year = 'Unknown';
      const yearMatch = doc.text.match(/\b(202[2-6])\b/) || doc.url.match(/\/uploads\/(202[2-6])\//);
      if (yearMatch) year = yearMatch[1];

      // Determine round
      let round = 'Other';
      if (/round\s*1\b|round-1|r1\b/i.test(doc.text)) round = 'Round 1';
      else if (/round\s*2\b|round-2|r2\b/i.test(doc.text)) round = 'Round 2';
      else if (/round\s*3\b|round-3|r3\b|mop\s*up/i.test(doc.text)) round = 'Round 3 / Mop-up';
      else if (/stray/i.test(doc.text)) round = 'Stray Vacancy';
      else if (/special/i.test(doc.text)) round = 'Special Stray';

      // Final vs Provisional vs Revised
      let type = 'Result';
      if (/revised/i.test(doc.text)) type = 'Revised';
      else if (/final/i.test(doc.text)) type = 'Final';
      else if (/provisional/i.test(doc.text)) type = 'Provisional';

      resultDocs.push({
        year,
        round,
        type,
        text: doc.text,
        url: doc.url,
      });
    }
  }

  console.log(`\nFiltered ${resultDocs.length} potential allotment result documents:`);
  console.table(resultDocs.map(d => ({ Year: d.year, Round: d.round, Type: d.type, Title: d.text.slice(0, 50), URL: d.url })));
}

main().catch(console.error);
