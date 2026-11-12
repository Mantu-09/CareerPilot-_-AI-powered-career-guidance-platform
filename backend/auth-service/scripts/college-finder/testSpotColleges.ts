import sequelize from '../../src/config/database';
import { matchInstitution } from '../../src/models/college-finder/institutionNameMatcher';

async function test() {
  const r1 = await matchInstitution(sequelize, {
    name: 'AIIMS, New Delhi',
    state: 'Delhi',
    city: 'New Delhi',
    category: 'Medical'
  });
  console.log('AIIMS, New Delhi result:', r1.status, r1.score, r1.college?.name, r1.college?.id);

  const r2 = await matchInstitution(sequelize, {
    name: 'Vardhman Mahavir Medical College & Safdarjung Hospital',
    state: 'Delhi',
    city: 'New Delhi',
    category: 'Medical'
  });
  console.log('VMMC result:', r2.status, r2.score, r2.college?.name, r2.college?.id);

  const r3 = await matchInstitution(sequelize, {
    name: 'JIPMER Puducherry',
    state: 'Puducherry',
    city: 'Puducherry',
    category: 'Medical'
  });
  console.log('JIPMER result:', r3.status, r3.score, r3.college?.name, r3.college?.id);

  const r4 = await matchInstitution(sequelize, {
    name: 'Maulana Azad Medical College',
    state: 'Delhi',
    city: 'New Delhi',
    category: 'Medical'
  });
  console.log('MAMC result:', r4.status, r4.score, r4.college?.name, r4.college?.id);

  const r5 = await matchInstitution(sequelize, {
    name: 'Lady Hardinge Medical College',
    state: 'Delhi',
    city: 'New Delhi',
    category: 'Medical'
  });
  console.log('LHMC result:', r5.status, r5.score, r5.college?.name, r5.college?.id);

  await sequelize.close();
}

test().catch(console.error);
