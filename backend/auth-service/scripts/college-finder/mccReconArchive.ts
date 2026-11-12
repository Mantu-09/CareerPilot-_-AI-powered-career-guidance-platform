import axios from 'axios';

async function main() {
  const url = 'https://mcc.nic.in/archive-ug/';
  console.log(`Fetching ${url}...`);
  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    timeout: 15000,
  });

  const html: string = res.data;
  const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  const links: { text: string; href: string }[] = [];

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    const text = match[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (
      href.toLowerCase().includes('.pdf') ||
      href.toLowerCase().includes('result') ||
      href.toLowerCase().includes('round') ||
      href.toLowerCase().includes('archive') ||
      text.toLowerCase().includes('result') ||
      text.toLowerCase().includes('allotment') ||
      text.toLowerCase().includes('round') ||
      text.toLowerCase().includes('archive')
    ) {
      links.push({ text, href });
    }
  }

  console.log(`Found ${links.length} matching links on archive-ug:`);
  for (const l of links) {
    console.log(`[${l.text}] -> ${l.href}`);
  }
}

main().catch(console.error);
