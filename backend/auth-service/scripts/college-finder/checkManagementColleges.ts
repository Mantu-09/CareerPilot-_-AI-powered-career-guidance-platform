import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { CfCollege } from '../../src/models/college-finder/CfCollege.model';
import { Op } from 'sequelize';

async function main() {
  await assertAllowedDb('Check B-Schools');
  const colleges = await CfCollege.findAll({
    where: {
      [Op.or]: [
        { name: { [Op.iLike]: '%Indian Institute of Management%' } },
        { name: { [Op.iLike]: '%IIM%' } },
        { name: { [Op.iLike]: '%XLRI%' } },
        { name: { [Op.iLike]: '%Faculty of Management Studies%' } },
      ],
    },
    attributes: ['id', 'name', 'state', 'aisheCode'],
  });

  console.log(`Found ${colleges.length} Management colleges:`);
  for (const c of colleges) {
    console.log(`- [${c.id}] ${c.name} (${c.state}, AISHE: ${c.aisheCode})`);
  }
  await sequelize.close();
}

main().catch(console.error);
