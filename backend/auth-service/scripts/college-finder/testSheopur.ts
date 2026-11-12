import sequelize from '../../src/config/database';
import { resolveMccInstitute } from './auditMccResolution';

async function test() {
  const res = await resolveMccInstitute('GOVERMENT MEDICAL COLLEGE, SHEOPUR,GOVERNMENT MEDICAL COLLEGE Village Nagda, near Nageshwar Mandir Sheopur M.P.');
  console.log('Result for Sheopur:', res);
  await sequelize.close();
}

test().catch(console.error);
