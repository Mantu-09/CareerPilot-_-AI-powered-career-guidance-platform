import https from 'https';

async function main() {
  https.get(
    'https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx',
    {
      headers: {
        'User-Agent': 'CarrierPilot-Research-Bot/2.0 (+https://careerpilot.software/bot)',
        Accept: 'text/html,application/xhtml+xml',
      },
    },
    (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        const yearSelectMatch = data.match(/<select[^>]*name="ctl00\$ContentPlaceHolder1\$ddlYear"[^>]*>([\s\S]*?)<\/select>/i);
        if (yearSelectMatch) {
          const options = [...yearSelectMatch[1].matchAll(/<option[^>]*value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/gi)].map((m) => ({
            value: m[1],
            text: m[2].trim(),
          }));
          console.log('Available years dropdown options:', options);
        } else {
          console.log('Could not find ddlYear dropdown');
        }
      });
    }
  );
}

main().catch(console.error);
