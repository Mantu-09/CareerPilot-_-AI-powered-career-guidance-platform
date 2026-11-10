import axios from 'axios';

async function main() {
  const urls = [
    'https://mcc.nic.in/ug-medical-counselling/',
    'https://mcc.nic.in/archive-ug/',
  ];

  for (const pageUrl of urls) {
    const res = await axios.get(pageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });
    const html: string = res.data;
    const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match;

    console.log(`\n=== Links on ${pageUrl} ===`);
    while ((match = linkRegex.exec(html)) !== null) {
      const href = match[1];
      const text = match[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
      if (
        (text.toLowerCase().includes('round 1') || text.toLowerCase().includes('round-1') || href.toLowerCase().includes('round1') || href.toLowerCase().includes('round-1')) &&
        (text.toLowerCase().includes('result') || href.toLowerCase().includes('result'))
      ) {
        console.log(`[${text}] -> ${href}`);
      }
    }
  }
}

main().catch(console.error);
