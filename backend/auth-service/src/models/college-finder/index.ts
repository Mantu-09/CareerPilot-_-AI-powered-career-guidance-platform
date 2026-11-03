/**
 * College Finder — Database Layer Entry Point
 *
 * Registers all cf_* Sequelize models, sets up associations,
 * and runs the idempotent SQL bootstrap (extensions, indexes, constraints).
 *
 * Called from the main startup sequence ONLY when the rollout gate allows:
 *   NODE_ENV !== 'production' || CF_DB_BOOTSTRAP === 'true'
 */
import { Sequelize } from 'sequelize';

// Import models (triggers .init() on each via module-level side effects)
import { CfSource } from './CfSource.model';
import { CfImportRun } from './CfImportRun.model';
import { CfCollege } from './CfCollege.model';
import { CfProgram } from './CfProgram.model';
import { CfRanking } from './CfRanking.model';
import { CfFee } from './CfFee.model';
import { CfPlacement } from './CfPlacement.model';
import { CfCutoff } from './CfCutoff.model';
import { CfMatchCandidate } from './CfMatchCandidate.model';
import { CfUserShortlist } from './CfUserShortlist.model';
import { CfChangeLog } from './CfChangeLog.model';
import { CfStudentPreferences } from './CfStudentPreferences.model';
import { CfAiUsage } from './CfAiUsage.model';
import { CfCollegeEmbedding } from './CfCollegeEmbedding.model';
import { CfAdvisorConversation } from './CfAdvisorConversation.model';
import { CfAdvisorMessage } from './CfAdvisorMessage.model';
import { runCfBootstrap, cfCapabilities } from './bootstrap';

// ── Associations ───────────────────────────────────────────────

let associationsRegistered = false;

function registerCfAssociations(): void {
  if (associationsRegistered) return;
  associationsRegistered = true;
  // College → children
  CfCollege.hasMany(CfProgram, { foreignKey: 'collegeId', as: 'programs' });
  CfProgram.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfRanking, { foreignKey: 'collegeId', as: 'rankings' });
  CfRanking.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfFee, { foreignKey: 'collegeId', as: 'fees' });
  CfFee.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfPlacement, { foreignKey: 'collegeId', as: 'placements' });
  CfPlacement.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfCutoff, { foreignKey: 'collegeId', as: 'cutoffs' });
  CfCutoff.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfUserShortlist, { foreignKey: 'collegeId', as: 'shortlists' });
  CfUserShortlist.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfMatchCandidate, { foreignKey: 'suggestedCollegeId', as: 'matchCandidates' });
  CfMatchCandidate.belongsTo(CfCollege, { foreignKey: 'suggestedCollegeId', as: 'suggestedCollege' });

  CfCollege.hasMany(CfCollegeEmbedding, { foreignKey: 'collegeId', as: 'embeddings' });
  CfCollegeEmbedding.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // Source associations
  CfProgram.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });
  CfRanking.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });
  CfFee.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });
  CfPlacement.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });
  CfCutoff.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });

  // Fee / Placement / Cutoff → Program
  CfFee.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });
  CfPlacement.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });
  CfCutoff.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });

  // Advisor Conversations → Messages
  CfAdvisorConversation.hasMany(CfAdvisorMessage, { foreignKey: 'conversationId', as: 'messages', onDelete: 'CASCADE' });
  CfAdvisorMessage.belongsTo(CfAdvisorConversation, { foreignKey: 'conversationId', as: 'conversation' });
}

// Automatically register associations upon module load
registerCfAssociations();

// ── Main init function ─────────────────────────────────────────

/**
 * Initialises the College Finder database layer.
 * - Registers Sequelize associations
 * - Syncs cf_* tables (CREATE TABLE IF NOT EXISTS)
 * - Runs idempotent bootstrap SQL (extensions, indexes, constraints)
 */
export async function initCollegeFinderDb(seq: Sequelize): Promise<void> {
  registerCfAssociations();

  // Sync only our models — force:false, alter:false ⇒ CREATE TABLE IF NOT EXISTS
  await seq.sync({ force: false, alter: false });

  // Run bootstrap SQL (extensions, indexes, CHECK constraints)
  await runCfBootstrap(seq);
}

// ── Re-exports ─────────────────────────────────────────────────

export { CfSource } from './CfSource.model';
export { CfImportRun } from './CfImportRun.model';
export { CfCollege } from './CfCollege.model';
export { CfProgram } from './CfProgram.model';
export { CfRanking } from './CfRanking.model';
export { CfFee } from './CfFee.model';
export { CfPlacement } from './CfPlacement.model';
export { CfCutoff } from './CfCutoff.model';
export { CfMatchCandidate } from './CfMatchCandidate.model';
export { CfUserShortlist } from './CfUserShortlist.model';
export { CfChangeLog } from './CfChangeLog.model';
export { CfStudentPreferences } from './CfStudentPreferences.model';
export { CfAiUsage } from './CfAiUsage.model';
export { CfCollegeEmbedding } from './CfCollegeEmbedding.model';
export { CfAdvisorConversation } from './CfAdvisorConversation.model';
export { CfAdvisorMessage } from './CfAdvisorMessage.model';
export { cfCapabilities } from './bootstrap';
export { selectRows, execStatement, assertAllowedDb, makeBaseSlug, buildUniqueSlug, diffFields } from './db-helpers';
export * from './constants';
