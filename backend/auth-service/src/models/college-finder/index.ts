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
// Phase 1 new models
import { CfInstituteCode } from './CfInstituteCode.model';
import { CfProgramTaxonomy } from './CfProgramTaxonomy.model';
import { CfExam } from './CfExam.model';
import { CfCounsellingEvent } from './CfCounsellingEvent.model';
import { CfAccreditation } from './CfAccreditation.model';
import { CfFeeComponent } from './CfFeeComponent.model';
import { CfRecognitionList } from './CfRecognitionList.model';
import { CfImportRawFile } from './CfImportRawFile.model';
import { CfCutoffModelParam } from './CfCutoffModelParam.model';
// Phase 5 Counselling Copilot models
import { CfCounsellingProfile } from './CfCounsellingProfile.model';
import { CfChoiceList } from './CfChoiceList.model';
import { CfChoiceListItem } from './CfChoiceListItem.model';
import { CfCounsellingAllotment } from './CfCounsellingAllotment.model';
import { CfCounsellingAlertSubscription } from './CfCounsellingAlertSubscription.model';
// Phase 6 AICTE & Intake models
import { CfProgramIntakeHistory } from './CfProgramIntakeHistory.model';
import { CfCollegeClaim } from './CfCollegeClaim.model';
// Phase 7 Accreditation & Scam Shield models
import { CfCorrectionRequest } from './CfCorrectionRequest.model';
// Phase 8 Fee Submission models
import { CfFeeSubmission } from './CfFeeSubmission.model';
// Phase 9 State Exam Adapter models
import { CfStateCategoryMapping } from './CfStateCategoryMapping.model';
// Phase 10 Management Profile models
import { CfManagementProfile } from './CfManagementProfile.model';
// Phase 11 Actionability & Verified Voices models
import { CfOfficialLink } from './CfOfficialLink.model';
import { CfCampusInfrastructure } from './CfCampusInfrastructure.model';
import { CfStudentInsight } from './CfStudentInsight.model';
import { CfApplicationDeadline } from './CfApplicationDeadline.model';

import { runCfBootstrap, cfCapabilities } from './bootstrap';
import { validateAndGetModelConfig } from './cfModelValidator';

// ── Associations ───────────────────────────────────────────────

let associationsRegistered = false;

export function registerCfAssociations(): void {
  if (associationsRegistered) return;
  associationsRegistered = true;

  // CfCollege ↔ CfProgram (1:N)
  CfCollege.hasMany(CfProgram, { foreignKey: 'collegeId', as: 'programs' });
  CfProgram.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfRanking (1:N)
  CfCollege.hasMany(CfRanking, { foreignKey: 'collegeId', as: 'rankings' });
  CfRanking.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfFee (1:N)
  CfCollege.hasMany(CfFee, { foreignKey: 'collegeId', as: 'fees' });
  CfFee.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfProgram ↔ CfFee (1:N, optional program-level fee)
  CfProgram.hasMany(CfFee, { foreignKey: 'programId', as: 'fees' });
  CfFee.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });

  // CfCollege ↔ CfPlacement (1:N)
  CfCollege.hasMany(CfPlacement, { foreignKey: 'collegeId', as: 'placements' });
  CfPlacement.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfProgram ↔ CfPlacement (1:N, optional program-level placement)
  CfProgram.hasMany(CfPlacement, { foreignKey: 'programId', as: 'placements' });
  CfPlacement.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });

  // CfCollege ↔ CfCutoff (1:N)
  CfCollege.hasMany(CfCutoff, { foreignKey: 'collegeId', as: 'cutoffs' });
  CfCutoff.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfProgram ↔ CfCutoff (1:N, optional program link)
  CfProgram.hasMany(CfCutoff, { foreignKey: 'programId', as: 'cutoffs' });
  CfCutoff.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });

  // CfCollege ↔ CfUserShortlist (1:N)
  CfCollege.hasMany(CfUserShortlist, { foreignKey: 'collegeId', as: 'shortlistedBy' });
  CfUserShortlist.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfInstituteCode (1:N)
  CfCollege.hasMany(CfInstituteCode, { foreignKey: 'collegeId', as: 'instituteCodes' });
  CfInstituteCode.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfAccreditation (1:N)
  CfCollege.hasMany(CfAccreditation, { foreignKey: 'collegeId', as: 'accreditations' });
  CfAccreditation.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfFeeComponent (1:N)
  CfCollege.hasMany(CfFeeComponent, { foreignKey: 'collegeId', as: 'feeComponents' });
  CfFeeComponent.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfCorrectionRequest (1:N)
  CfCollege.hasMany(CfCorrectionRequest, { foreignKey: 'collegeId', as: 'correctionRequests' });
  CfCorrectionRequest.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfCollege ↔ CfFeeSubmission (1:N)
  CfCollege.hasMany(CfFeeSubmission, { foreignKey: 'collegeId', as: 'feeSubmissions' });
  CfFeeSubmission.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // CfSource hasMany relationships
  CfSource.hasMany(CfRanking, { foreignKey: 'sourceId', as: 'rankings' });
  CfSource.hasMany(CfFee, { foreignKey: 'sourceId', as: 'fees' });
  CfSource.hasMany(CfPlacement, { foreignKey: 'sourceId', as: 'placements' });
  CfSource.hasMany(CfCutoff, { foreignKey: 'sourceId', as: 'cutoffs' });
  CfSource.hasMany(CfAccreditation, { foreignKey: 'sourceId', as: 'accreditations' });
  CfSource.hasMany(CfFeeComponent, { foreignKey: 'sourceId', as: 'feeComponents' });

  // CfImportRun hasMany relationships
  CfImportRun.hasMany(CfProgram, { foreignKey: 'importRunId', as: 'programs' });
  CfImportRun.hasMany(CfRanking, { foreignKey: 'importRunId', as: 'rankings' });
  CfImportRun.hasMany(CfFee, { foreignKey: 'importRunId', as: 'fees' });
  CfImportRun.hasMany(CfPlacement, { foreignKey: 'importRunId', as: 'placements' });
  CfImportRun.hasMany(CfCutoff, { foreignKey: 'importRunId', as: 'cutoffs' });

  // Phase 5 Associations
  CfChoiceList.hasMany(CfChoiceListItem, { foreignKey: 'choiceListId', as: 'items', onDelete: 'CASCADE' });
  CfChoiceListItem.belongsTo(CfChoiceList, { foreignKey: 'choiceListId', as: 'choiceList' });
  CfChoiceListItem.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCounsellingAllotment.belongsTo(CfCollege, { foreignKey: 'allottedCollegeId', as: 'allottedCollege' });

  // Phase 6 Associations
  CfProgram.hasMany(CfProgramIntakeHistory, { foreignKey: 'programId', as: 'intakeHistory' });
  CfProgramIntakeHistory.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });

  CfCollege.hasMany(CfCollegeClaim, { foreignKey: 'collegeId', as: 'claims' });
  CfCollegeClaim.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  // Phase 10 Associations
  CfCollege.hasMany(CfManagementProfile, { foreignKey: 'collegeId', as: 'managementProfiles' });
  CfManagementProfile.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });
  CfProgram.hasMany(CfManagementProfile, { foreignKey: 'programId', as: 'managementProfiles' });
  CfManagementProfile.belongsTo(CfProgram, { foreignKey: 'programId', as: 'program' });
  CfSource.hasMany(CfManagementProfile, { foreignKey: 'sourceId', as: 'managementProfiles' });
  CfManagementProfile.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });

  // Phase 11 Associations
  CfCollege.hasMany(CfOfficialLink, { foreignKey: 'collegeId', as: 'officialLinks' });
  CfOfficialLink.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfCampusInfrastructure, { foreignKey: 'collegeId', as: 'campusInfrastructure' });
  CfCampusInfrastructure.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });
  CfCampusInfrastructure.belongsTo(CfSource, { foreignKey: 'sourceId', as: 'source' });
  CfSource.hasMany(CfCampusInfrastructure, { foreignKey: 'sourceId', as: 'campusInfrastructure' });

  CfCollege.hasMany(CfStudentInsight, { foreignKey: 'collegeId', as: 'studentInsights' });
  CfStudentInsight.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });

  CfCollege.hasMany(CfApplicationDeadline, { foreignKey: 'collegeId', as: 'applicationDeadlines' });
  CfApplicationDeadline.belongsTo(CfCollege, { foreignKey: 'collegeId', as: 'college' });
}

// Auto-register associations on import
registerCfAssociations();

// ── Startup Hook ───────────────────────────────────────────────

export async function initCollegeFinder(seq: Sequelize): Promise<void> {
  const isDev = process.env.NODE_ENV !== 'production';
  const bootstrapRequested = process.env.CF_DB_BOOTSTRAP === 'true';

  if (!isDev && !bootstrapRequested) {
    console.log('[CF Init] Production environment detected without CF_DB_BOOTSTRAP=true. Skipping cf_* table sync.');
    return;
  }

  // Model config verification
  validateAndGetModelConfig();

  // Register associations before sync
  registerCfAssociations();

  // Run raw SQL bootstrap (indexes, constraints, extensions)
  await runCfBootstrap(seq);

  console.log('[CF Init] College Finder layer initialised successfully.');
}

// ── Model Exports ──────────────────────────────────────────────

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
// Phase 1 new model exports
export { CfInstituteCode } from './CfInstituteCode.model';
export { CfProgramTaxonomy } from './CfProgramTaxonomy.model';
export { CfExam } from './CfExam.model';
export { CfCounsellingEvent } from './CfCounsellingEvent.model';
export { CfAccreditation } from './CfAccreditation.model';
export { CfFeeComponent } from './CfFeeComponent.model';
export { CfRecognitionList } from './CfRecognitionList.model';
export { CfImportRawFile } from './CfImportRawFile.model';
export { CfCutoffModelParam } from './CfCutoffModelParam.model';
// Phase 5 new model exports
export { CfCounsellingProfile } from './CfCounsellingProfile.model';
export { CfChoiceList } from './CfChoiceList.model';
export { CfChoiceListItem } from './CfChoiceListItem.model';
export { CfCounsellingAllotment } from './CfCounsellingAllotment.model';
export { CfCounsellingAlertSubscription } from './CfCounsellingAlertSubscription.model';
// Phase 6 new model exports
export { CfProgramIntakeHistory } from './CfProgramIntakeHistory.model';
export { CfCollegeClaim } from './CfCollegeClaim.model';
// Phase 7 new model exports
export { CfCorrectionRequest } from './CfCorrectionRequest.model';
// Phase 8 new model exports
export { CfFeeSubmission } from './CfFeeSubmission.model';
// Phase 9 new model exports
export { CfStateCategoryMapping } from './CfStateCategoryMapping.model';
// Phase 10 new model exports
export { CfManagementProfile } from './CfManagementProfile.model';
// Phase 11 new model exports
export { CfOfficialLink } from './CfOfficialLink.model';
export { CfCampusInfrastructure, CampusDataMethod, CampusVerificationState } from './CfCampusInfrastructure.model';
export { CfStudentInsight } from './CfStudentInsight.model';
export { CfApplicationDeadline } from './CfApplicationDeadline.model';

export { cfCapabilities, runCfBootstrap, initCollegeFinderDb } from './bootstrap';
export { selectRows, execStatement, assertAllowedDb, makeBaseSlug, buildUniqueSlug, diffFields } from './db-helpers';
export { validateAndGetModelConfig, getCfModelConfig } from './cfModelValidator';
export * from './constants';
