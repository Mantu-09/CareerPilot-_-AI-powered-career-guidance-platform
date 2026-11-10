import { isGenericInstitutionName, normalizeInstitutionName } from '../../src/models/college-finder/institutionNameMatcher';

const norm = normalizeInstitutionName('GOVERMENT MEDICAL COLLEGE');
console.log('norm:', norm);
console.log('isGeneric:', isGenericInstitutionName(norm));
