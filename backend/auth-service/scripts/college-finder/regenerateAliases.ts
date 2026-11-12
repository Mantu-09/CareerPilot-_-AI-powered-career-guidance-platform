import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';

const targetList = [
  { nirf: 'Indian Institute of Technology Gandhinagar', pattern: '%Technology%Gandhinagar%' },
  { nirf: 'Indian Institute of Technology Patna', pattern: '%Technology%Patna%' },
  { nirf: 'Indian Institute of Technology Ropar', pattern: '%Technology%Ropar%' },
  { nirf: 'Indian Institute of Science Education & Research, Mohali', pattern: '%Science Education%Mohali%' },
  { nirf: 'Indian Institute of Science Education & Research, Kolkata', pattern: '%Science Education%Kolkata%' },
  { nirf: 'Indian Institute of Science Education & Research, Bhopal', pattern: '%Science Education%Bhopal%' },
  { nirf: 'Indian Institute of Science Education & Research, Thiruvananthapuram', pattern: '%Science Education%Thiruvananthapuram%' },
  { nirf: 'National Institute of Science Education and Research', pattern: '%National Institute of Science Education and Research%' },
  { nirf: 'Armed Forces Medical College', pattern: '%Armed Forces Medical College%' },
  { nirf: 'Postgraduate Institute of Medical Education and Research', pattern: '%Post Graduate Institute of Medical%' },
  { nirf: 'Jawaharlal Institute of Post Graduate Medical Education & Research', pattern: '%Jawaharlal Institute of Post Graduate%' },
  { nirf: 'National Institute of Mental Health & Neuro Sciences, Bangalore', pattern: '%National Institute of Mental Health%' },
  { nirf: 'Sanjay Gandhi Postgraduate Institute of Medical Sciences', pattern: '%Sanjay Gandhi Post%' },
  { nirf: 'Sree Chitra Tirunal Institute for Medical Sciences and Technology', pattern: '%Sree Chitra Tirunal%' },
  { nirf: 'King George`s Medical University', pattern: '%King George%' },
  { nirf: 'Indian Institute of Foreign Trade', pattern: '%Indian Institute of Foreign Trade%' },
  { nirf: 'Tata Institute of Social Sciences', pattern: '%Tata Institute of Social Sciences%' },
  { nirf: 'Birla Institute of Technology', pattern: '%Birla Institute of Technology%Mesra%' },
  { nirf: 'Indian Institute of Space Science and Technology', pattern: '%Indian Institute of Space Science%' },
  { nirf: 'Indian Institute of Engineering Science and Technology, Shibpur', pattern: '%Engineering Science and Technology%Shibpur%' },
  { nirf: 'National Institute of Foundry and Forge Technology (NIFFT)', pattern: '%National Institute of Advanced Manufacturing%' },
  { nirf: 'School of Planning and Architecture, New Delhi', pattern: '%School of Planning%Architecture%Delhi%' },
  { nirf: 'School of Planning and Architecture, Bhopal', pattern: '%School of Planning%Architecture%Bhopal%' },
  { nirf: 'School of Planning and Architecture, Vijayawada', pattern: '%School of Planning%Architecture%Vijayawada%' },
  { nirf: 'National Institute of Food Technology, Entrepreneurship and Management (NIFTEM)', pattern: '%National Institute of Food Technology%' },
  { nirf: 'Rajiv Gandhi Institute of Petroleum Technology', pattern: '%Rajiv Gandhi Institute of Petroleum%' },
  { nirf: 'Indian Agricultural Research Institute', pattern: '%Indian Agricultural Research Institute%' },
  { nirf: 'National Dairy Research Institute', pattern: '%National Dairy Research Institute%' },
  { nirf: 'Indian Veterinary Research Institute, Izatnagar', pattern: '%Indian Veterinary Research Institute%' },
  { nirf: 'Central Institute of Fisheries Education', pattern: '%Central Institute of Fisheries Education%' },
  { nirf: 'Tamil Nadu Agricultural University', pattern: '%Tamil Nadu Agricultural University%' },
  { nirf: 'Punjab Agricultural University', pattern: '%Punjab Agricultural University%' },
  { nirf: 'Chaudhary Charan Singh Haryana Agricultural University', pattern: '%Chaudhary Charan Singh Haryana Agricultural%' },
  { nirf: 'University of Agricultural Sciences, Bangalore', pattern: '%University of Agricultural Sciences%Bangalore%' },
  { nirf: 'Sher-e-Kashmir University of Agricultural Sciences & Technology of Kashmir', pattern: '%Sher-e-Kashmir%Kashmir%' },
  { nirf: 'G.B. Pant University of Agriculture and Technology, Pantnagar', pattern: '%Pant University of Agriculture%' },
  { nirf: 'National Law School of India University', pattern: '%National Law School of India University%' },
  { nirf: 'National Law University, Delhi', pattern: '%National Law University%' },
  { nirf: 'NALSAR University of Law', pattern: '%National Academy of Legal Studies and Research%' },
  { nirf: 'The West Bengal National University of Juridical Sciences', pattern: '%West Bengal National University of Juridical%' },
  { nirf: 'National Law Institute University, Bhopal', pattern: '%National Law Institute University%' },
  { nirf: 'Rajiv Gandhi National University of Law, Patiala', pattern: '%Rajiv Gandhi National University of Law%' },
  { nirf: 'Dr. Ram Manohar Lohiya National Law University, Lucknow', pattern: '%Ram Manohar Lohiya National Law%' },
  { nirf: 'Hidayatullah National Law University, Raipur', pattern: '%Hidayatullah National Law%' },
  { nirf: 'Damodaram Sanjivayya National Law University', pattern: '%Damodaram Sanjivayya%' },
  { nirf: 'National Law University, Jodhpur', pattern: '%National Law University%Jodhpur%' },
  { nirf: 'Maharashtra National Law University, Mumbai', pattern: '%Maharashtra National Law University%Mumbai%' }
];

async function main() {
  await assertAllowedDb('regenerateAliases');

  const results: any[] = [];
  for (const item of targetList) {
    const rows = await selectRows<any>(
      sequelize,
      `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE :pat LIMIT 1`,
      { pat: item.pattern }
    );
    if (rows.length > 0) {
      results.push({
        nirfName: item.nirf,
        id: rows[0].id,
        aisheCode: rows[0].aishe_code,
        aisheName: rows[0].name,
        state: rows[0].state,
        district: rows[0].district
      });
    } else {
      results.push({
        nirfName: item.nirf,
        id: 'NOT_FOUND',
        aisheCode: 'NOT_FOUND',
        aisheName: 'NOT_FOUND',
        state: '',
        district: ''
      });
    }
  }

  console.log(JSON.stringify(results, null, 2));
  await sequelize.close();
}

main().catch(console.error);
