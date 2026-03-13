-- Performance indexes for high-concurrency workloads
-- Safe to run multiple times (IF NOT EXISTS)

-- AI chat history access pattern: WHERE user_id = ? ORDER BY updated_at DESC
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_updated
ON ai_chat_sessions (user_id, updated_at DESC);

-- AI session expiry cleanup / filtering
CREATE INDEX IF NOT EXISTS idx_chat_sessions_expires
ON ai_chat_sessions (expires_at);

-- Coaching search (teacher-service) for city/state/type/category filters
CREATE INDEX IF NOT EXISTS idx_coaching_active_type_category
ON coaching_institutes (is_active, type, category);

CREATE INDEX IF NOT EXISTS idx_coaching_city_lower
ON coaching_institutes (LOWER(city));

CREATE INDEX IF NOT EXISTS idx_coaching_state_lower
ON coaching_institutes (LOWER(state));

CREATE INDEX IF NOT EXISTS idx_coaching_rating_reviews
ON coaching_institutes (is_featured DESC, overall_rating DESC, total_reviews DESC);

-- Counselor directory search patterns
CREATE INDEX IF NOT EXISTS idx_counselor_profile_verified_accepting
ON counselor_profiles (is_verified, accepting_new_clients);

CREATE INDEX IF NOT EXISTS idx_counselor_profile_rating_reviews
ON counselor_profiles (rating DESC, total_reviews DESC);

CREATE INDEX IF NOT EXISTS idx_counselor_profile_location_lower
ON counselor_profiles (LOWER(location));

-- Review ownership and aggregation lookups
CREATE INDEX IF NOT EXISTS idx_counselor_reviews_counselor_client
ON counselor_reviews (counselor_id, client_id);

CREATE INDEX IF NOT EXISTS idx_counselor_reviews_counselor_rating
ON counselor_reviews (counselor_id, rating);
