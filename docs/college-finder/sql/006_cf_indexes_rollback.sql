-- Rollback for 006_cf_indexes.sql
DROP INDEX IF EXISTS idx_cf_colleges_name_norm_pattern;
DROP INDEX IF EXISTS idx_cf_colleges_status_completeness;
DROP INDEX IF EXISTS idx_cf_cutoffs_exam_category_year;
