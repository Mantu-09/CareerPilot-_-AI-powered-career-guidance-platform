const fs = require('fs');
const file = 'backend/auth-service/src/routes/college-finder.routes.ts';
let content = fs.readFileSync(file, 'utf8');

const importTarget = `import { CfTrustReceiptController } from '../controllers/college-finder/cfTrustReceipt.controller';`;
const importReplacement = `import { CfTrustReceiptController } from '../controllers/college-finder/cfTrustReceipt.controller';
import * as CfClaimController from '../controllers/college-finder/cfClaim.controller';`;

// Place Offers facets route right after /facets
const facetTarget = `router.get(
  ['/colleges/filters', '/facets'],
  cfPublicLimiter,
  CollegeFinderController.getFilterOptions,
);`;

const facetReplacement = `router.get(
  ['/colleges/filters', '/facets'],
  cfPublicLimiter,
  CollegeFinderController.getFilterOptions,
);

// 2b. Phase 6: Specialisation 'Offers' Facets with live counts
router.get(
  ['/colleges/facets/offers', '/facets/offers'],
  cfPublicLimiter,
  CfClaimController.getOffersFacets,
);`;

// Place Claim-Your-College public and admin routes
const claimRoutes = `
// ==========================================
// Phase 6: Claim-Your-College & AICTE Admin Endpoints
// ==========================================

// Public submitter claim endpoint (with institutional domain verification)
router.post(
  ['/colleges/:id/claim', '/:id/claim'],
  cfShortlistLimiter,
  CfClaimController.submitClaim,
);

// Admin review & approval endpoints
router.get(
  ['/admin/claims', '/colleges/admin/claims'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.listClaims,
);

router.post(
  ['/admin/claims/:id/approve', '/colleges/admin/claims/:id/approve'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.approveClaim,
);

router.post(
  ['/admin/claims/:id/reject', '/colleges/admin/claims/:id/reject'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.rejectClaim,
);
`;

const adminSectionTarget = `// ── Bulk CSV Import Endpoints ─────────────────────────────────────────────────`;

const isCRLF = content.includes('\r\n');
let normContent = content.replace(/\r\n/g, '\n');

if (!normContent.includes('CfClaimController')) {
  normContent = normContent.replace(importTarget.replace(/\r\n/g, '\n'), importReplacement.replace(/\r\n/g, '\n'));
  normContent = normContent.replace(facetTarget.replace(/\r\n/g, '\n'), facetReplacement.replace(/\r\n/g, '\n'));
  normContent = normContent.replace(adminSectionTarget.replace(/\r\n/g, '\n'), `${claimRoutes.replace(/\r\n/g, '\n')}\n${adminSectionTarget.replace(/\r\n/g, '\n')}`);
  
  fs.writeFileSync(file, isCRLF ? normContent.replace(/\n/g, '\r\n') : normContent);
  console.log('Successfully mounted Phase 6 routes in college-finder.routes.ts');
} else {
  console.log('Routes already mounted.');
}
