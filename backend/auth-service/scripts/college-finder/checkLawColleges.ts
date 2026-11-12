import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { CfCollege } from '../../src/models/college-finder/CfCollege.model';
import { Op } from 'sequelize';

async function main() {
  await assertAllowedDb('Check NLUs');
  const colleges = await CfCollege.findAll({
    where: {
      [Op.or]: [
        { name: { [Op.iLike]: '%National Law%' } },
        { name: { [Op.iLike]: '%NALSAR%' } },
        { name: { [Op.iLike]: '%West Bengal National University%' } },
        { name: { [Op.iLike]: '%Symbiosis Law%' } },
      ],
    },
    attributes: ['id', 'name', 'state', 'aisheCode'],
  });

  console.log(`Found ${colleges.length} Law colleges:`);
  for (const c of colleges) {
    console.log(`- [${c.id}] ${c.name} (${c.state}, AISHE: ${c.aisheCode})`);
  }
  await sequelize.close();
}

main().catch(console.error);
