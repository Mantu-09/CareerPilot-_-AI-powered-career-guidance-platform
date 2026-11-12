import axios from 'axios';

async function main() {
  const urls = [
    { name: 'Notice 24.08.2026', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/202608241333291566.pdf' },
    { name: 'Revised Prov Result II 24.08.2026', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf' },
    { name: 'Revised Prov Result 21.08.2026', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/202608211253894987.pdf' },
    { name: 'Prov Result 20.08.2026', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/202608202078593834.pdf' },
  ];

  for (const item of urls) {
    try {
      const res = await axios.head(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });
      console.log(`${item.name}: Status=${res.status}, Length=${res.headers['content-length']} bytes (${(Number(res.headers['content-length'])/1024/1024).toFixed(2)} MB), Type=${res.headers['content-type']}`);
    } catch (e: any) {
      console.error(`${item.name}: Error ${e.message}`);
    }
  }
}

main().catch(console.error);
