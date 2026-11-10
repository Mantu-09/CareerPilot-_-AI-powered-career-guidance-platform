import axios from 'axios';

async function main() {
  console.log('Testing connection to mcc.nic.in...');
  try {
    const res = await axios.get('https://mcc.nic.in', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000,
      maxRedirects: 5,
    });
    console.log('Status:', res.status);
    console.log('Data length:', res.data.length);
    console.log('Title match:', res.data.match(/<title>(.*?)<\/title>/i)?.[1]);
  } catch (err: any) {
    console.error('Error connecting to mcc.nic.in:', err.message, err.response?.status);
  }
}

main();
