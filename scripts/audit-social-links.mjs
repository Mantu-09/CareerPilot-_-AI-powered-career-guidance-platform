import { chromium } from 'playwright';

const urls = [
  { platform: 'Facebook', url: 'https://www.facebook.com/careerpilot' },
  { platform: 'Twitter / X', url: 'https://twitter.com/careerpilot_in' },
  { platform: 'Instagram', url: 'https://www.instagram.com/careerpilot_in' },
  { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/mantu-kumar2004/' },
];

(async () => {
  console.log('Launching Playwright Chromium for Social Links Audit...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\mantu\\AppData\\Local\\ms-playwright\\chromium-1248\\chrome-win64\\chrome.exe'
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 },
  });

  for (const item of urls) {
    console.log(`\n======================================================`);
    console.log(`Auditing: ${item.platform} -> ${item.url}`);
    const page = await context.newPage();
    try {
      const response = await page.goto(item.url, { timeout: 25000, waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4000); // let client JS / redirects settle
      const status = response ? response.status() : 'No response';
      const finalUrl = page.url();
      const title = await page.title();
      const bodyText = await page.evaluate(() => document.body ? document.body.innerText : '');

      console.log(`HTTP Status: ${status}`);
      console.log(`Final URL:   ${finalUrl}`);
      console.log(`Page Title:  ${title}`);

      // Scan for common "doesn't exist" or error indicators
      const errorPhrases = [
        "this account doesn't exist",
        "account doesn't exist",
        "page not found",
        "content not available",
        "isn't available right now",
        "doesn't exist",
        "sorry, this page isn't available",
        "join linkedin",
        "sign in to linkedin",
        "sign up",
        "log in",
      ];

      const foundPhrases = [];
      const lower = bodyText.toLowerCase();
      for (const phrase of errorPhrases) {
        if (lower.includes(phrase)) {
          foundPhrases.push(phrase);
        }
      }

      console.log(`Key text indicators found: ${foundPhrases.length > 0 ? foundPhrases.join(' | ') : 'None'}`);
      console.log(`Sample visible text (first 300 chars):\n${bodyText.replace(/\s+/g, ' ').slice(0, 300)}`);
    } catch (err) {
      console.log(`Error loading ${item.url}: ${err.message}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('\nSocial links audit complete.');
})();
