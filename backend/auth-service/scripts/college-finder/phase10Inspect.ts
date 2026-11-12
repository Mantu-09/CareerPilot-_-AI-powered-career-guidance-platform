import { selectRows } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';

async function main() {
  const bciRows = await selectRows(
    sequelize,
    "SELECT count(*)::int as count, body, status FROM cf_accreditations WHERE body = 'BCI' GROUP BY body, status;"
  );
  console.log('BCI Accreditations:', bciRows);

  const nlus = await selectRows(
    sequelize,
    "SELECT id, aishe_code, name, state FROM cf_colleges WHERE name ILIKE '%National Law%' OR name ILIKE '%NALSAR%' OR name ILIKE '%NLSIU%' ORDER BY name LIMIT 15;"
  );
  console.log('NLUs:', nlus);

  const iims = await selectRows(
    sequelize,
    "SELECT id, aishe_code, name, state FROM cf_colleges WHERE name ILIKE '%Indian Institute of Management%' ORDER BY name LIMIT 15;"
  );
  console.log('IIMs:', iims);

  const central = await selectRows(
    sequelize,
    "SELECT id, aishe_code, name, state FROM cf_colleges WHERE name ILIKE '%University of Delhi%' OR name ILIKE '%Banaras Hindu%' OR name ILIKE '%Jawaharlal Nehru University%' ORDER BY name LIMIT 10;"
  );
  console.log('Central Univs:', central);

  const taxonomies = await selectRows(
    sequelize,
    'SELECT stream, count(*)::int as count FROM cf_program_taxonomies GROUP BY stream;'
  );
  console.log('Taxonomies by stream:', taxonomies);

  const sources = await selectRows(
    sequelize,
    "SELECT authority_name, authority_role FROM cf_sources WHERE authority_name ILIKE '%CLAT%' OR authority_name ILIKE '%NLU%' OR authority_name ILIKE '%CAT%' OR authority_name ILIKE '%CUET%' OR authority_name ILIKE '%DU%';"
  );
  console.log('Sources:', sources);
}

main().catch(console.error).finally(() => process.exit(0));
