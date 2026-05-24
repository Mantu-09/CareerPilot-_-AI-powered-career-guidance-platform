/**
 * Migration script — safely adds new columns to existing tables
 * and syncs new tables without dropping existing data.
 *
 * Usage: npm run migrate
 */
import { connectDatabase } from '../config/database';
import { DataTypes, QueryInterface } from 'sequelize';
import sequelize from '../config/database';
import { logger } from '../utils/logger';

// Load all models so Sequelize knows about all tables
import '../models';

async function addIfMissing(
  qi: QueryInterface,
  table: string,
  column: string,
  definition: object
): Promise<void> {
  try {
    const cols = await qi.describeTable(table).catch(() => ({}));
    if (!(cols as any)[column]) {
      await qi.addColumn(table, column, definition as any);
      logger.info(`Added column: ${table}.${column}`);
    } else {
      logger.info(`Column already exists, skipping: ${table}.${column}`);
    }
  } catch (err: any) {
    logger.warn(`Could not add ${table}.${column}: ${err.message}`);
  }
}

async function migrate(): Promise<void> {
  try {
    await connectDatabase();
    const qi = sequelize.getQueryInterface();

    logger.info('🚀 Starting migration...');

    // ─── Papers table new columns ──────────────────────────────────────────
    await addIfMissing(qi, 'papers', 'language_en_url', {
      type: DataTypes.STRING(500),
      allowNull: true,
    });
    await addIfMissing(qi, 'papers', 'language_hi_url', {
      type: DataTypes.STRING(500),
      allowNull: true,
    });
    await addIfMissing(qi, 'papers', 'solution_en_url', {
      type: DataTypes.STRING(500),
      allowNull: true,
    });
    await addIfMissing(qi, 'papers', 'solution_hi_url', {
      type: DataTypes.STRING(500),
      allowNull: true,
    });
    await addIfMissing(qi, 'papers', 'has_digital_exam', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
    await addIfMissing(qi, 'papers', 'duration_minutes', {
      type: DataTypes.INTEGER,
      allowNull: true,
    });
    await addIfMissing(qi, 'papers', 'created_by', {
      type: DataTypes.UUID,
      allowNull: true,
    });

    // ─── Sync new tables (paper_questions, exam_attempts, paper_bookmarks) ─
    logger.info('Syncing new tables...');
    await sequelize.sync({ force: false, alter: false });
    logger.info('✅ Migration complete!');
    process.exit(0);
  } catch (err) {
    logger.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
