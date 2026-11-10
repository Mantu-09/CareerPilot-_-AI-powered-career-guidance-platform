import axios from 'axios';

interface ReconItem {
  year: number;
  round: string;
  versionType: 'Provisional' | 'Revised' | 'Final';
  title: string;
  url: string;
  fileSizeBytes?: number;
  fileSizeFormatted?: string;
  isTextExtractable?: boolean;
}

// All candidate result links from scraping
const CANDIDATE_URLS: { year: number; round: string; versionType: 'Provisional' | 'Revised' | 'Final'; title: string; url: string }[] = [
  // 2026
  { year: 2026, round: 'Round 1', versionType: 'Provisional', title: 'PROVISIONAL RESULT FOR UG COUNSELLING ROUND 1 (20.08.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/202608202078593834.pdf' },
  { year: 2026, round: 'Round 1', versionType: 'Revised', title: 'REVISED PROVISIONAL RESULT FOR UG COUNSELLING ROUND 1 (21.08.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/202608211253894987.pdf' },
  { year: 2026, round: 'Round 1', versionType: 'Final', title: 'Revised Provisional Result II for UG Counselling Round 1 (24.08.2026 - Final Active Allotment)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf' },
  { year: 2026, round: 'Round 2', versionType: 'Provisional', title: 'Provisional Result for UG Round 2 Counselling 2026 (10.09.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/09/202609101871040333.pdf' },
  { year: 2026, round: 'Round 2', versionType: 'Final', title: 'Revised Provisional Result UG Round 2 Counselling (12.09.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/09/20260912719380471.pdf' },
  { year: 2026, round: 'Round 3', versionType: 'Final', title: 'Provisional Result for Round 3 of UG Counselling 2026 (30.09.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/09/202609301921036379.pdf' },
  { year: 2026, round: 'Stray Vacancy', versionType: 'Final', title: 'Final Allotment Result for UG Counselling Stray Vacancy Round (20.10.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/10/202610201457709919.pdf' },
  { year: 2026, round: 'Special Stray', versionType: 'Final', title: 'Final Result for UG Counselling Special Stray Vacancy Round (06.11.2026)', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/11/20261106180438958.pdf' },

  // 2025
  { year: 2025, round: 'Round 1', versionType: 'Final', title: 'Final Result for Round-I of NEET UG Counselling 2025', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2025/08/20250813289226788.pdf' },
  { year: 2025, round: 'Round 2', versionType: 'Final', title: 'Final Result for Round 2 of UG Counselling 2025', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2025/09/202509182057444522.pdf' },
  { year: 2025, round: 'Round 3', versionType: 'Final', title: 'Revised Provisional Result-II for Round 3 UG Counselling 2025', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2025/10/202510141641031317.pdf' },
  { year: 2025, round: 'Stray Vacancy', versionType: 'Final', title: 'Final Result for Stray Vacancy Round UG 2025', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2025/10/202510291917717462.pdf' },
  { year: 2025, round: 'Special Stray', versionType: 'Final', title: 'Final Result for Special Stray Vacancy Round UG 2025', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2025/11/202511151624503612.pdf' },

  // 2024
  { year: 2024, round: 'Round 1', versionType: 'Final', title: 'Final Result of Round 1 NEET UG 2024', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2024/08/2024082536.pdf' },
  { year: 2024, round: 'Round 2', versionType: 'Final', title: 'Final Result for Round 2 UG 2024', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2024/09/2024092055.pdf' },
  { year: 2024, round: 'Round 3', versionType: 'Final', title: 'Final Result Round 3 UG 2024', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2024/10/2024101412.pdf' },
  { year: 2024, round: 'Stray Vacancy', versionType: 'Final', title: 'Final Result Stray Vacancy Round UG 2024', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2024/10/2024102941.pdf' },

  // 2023
  { year: 2023, round: 'Round 1', versionType: 'Final', title: 'FINAL RESULT ROUND 1 UG 2023', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2023/07/2023073062.pdf' },
  { year: 2023, round: 'Round 2', versionType: 'Final', title: 'FINAL RESULT ROUND 2 UG 2023', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2023/08/2023081832.pdf' },
  { year: 2023, round: 'Round 3', versionType: 'Final', title: 'FINAL RESULT ROUND 3 UG 2023', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2023/09/2023090745.pdf' },
  { year: 2023, round: 'Stray Vacancy', versionType: 'Final', title: 'FINAL RESULT STRAY VACANCY ROUND UG 2023', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2023/09/2023092671.pdf' },

  // 2022
  { year: 2022, round: 'Round 1', versionType: 'Final', title: 'FINAL RESULT FOR ROUND-1 MBBS/BDS and B.Sc NURSING UG 2022', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2023/05/2023053188-1.pdf' },
  { year: 2022, round: 'Round 2', versionType: 'Final', title: 'FINAL RESULT FOR ROUND-2 UG 2022', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2022/11/2022111523.pdf' },
  { year: 2022, round: 'Mop-up', versionType: 'Final', title: 'FINAL RESULT MOP-UP ROUND UG 2022', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2022/12/2022120719.pdf' },
  { year: 2022, round: 'Stray Vacancy', versionType: 'Final', title: 'FINAL RESULT STRAY VACANCY ROUND UG 2022', url: 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2022/12/2022122355.pdf' },
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log(`Auditing ${CANDIDATE_URLS.length} documents across 2022-2026...`);
  const reconResults: ReconItem[] = [];

  for (const item of CANDIDATE_URLS) {
    console.log(`Checking [${item.year} ${item.round}] ${item.title.slice(0, 40)}...`);
    try {
      // 1. Get HEAD for size
      const headRes = await axios.head(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        timeout: 10000,
      });

      const bytes = Number(headRes.headers['content-length'] || 0);
      const sizeMb = (bytes / (1024 * 1024)).toFixed(2) + ' MB';

      // 2. Fetch first 8 KB to check if text-extractable (contains font / text streams vs image only)
      const rangeRes = await axios.get(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Range': 'bytes=0-8192',
        },
        responseType: 'arraybuffer',
        timeout: 10000,
      });

      const chunkStr = Buffer.from(rangeRes.data).toString('latin1');
      // If it contains /Font or /Type /Font or BT / ET or stream text, it is digital text-extractable
      const isText = chunkStr.includes('/Font') || chunkStr.includes('BT') || chunkStr.includes('/Type /Page') || chunkStr.includes('FlateDecode');

      reconResults.push({
        ...item,
        fileSizeBytes: bytes,
        fileSizeFormatted: sizeMb,
        isTextExtractable: isText,
      });

      // Polite delay (at least 3.5 seconds)
      await sleep(3600);
    } catch (err: any) {
      console.warn(`  Failed checking ${item.url}: ${err.message}`);
      reconResults.push({
        ...item,
        fileSizeBytes: 0,
        fileSizeFormatted: 'N/A (Error)',
        isTextExtractable: false,
      });
    }
  }

  console.log('\n=== RECONNAISSANCE TABLE (2022 TO 2026) ===');
  console.table(reconResults.map(r => ({
    Year: r.year,
    Round: r.round,
    Version: r.versionType,
    'File Size': r.fileSizeFormatted,
    'Text-Extractable?': r.isTextExtractable ? 'YES (Digital)' : 'NO / Scanned',
    Title: r.title.slice(0, 45),
    URL: r.url,
  })));
}

main().catch(console.error);
