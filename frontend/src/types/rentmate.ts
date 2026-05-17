// ============================================
// RentMate Enhanced Features — TypeScript Types
// Shared across all new modules
// ============================================

// ─── Connection Requests ──────────────────────────────────────────────────────

export type ConnectionStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface ConnectionRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: ConnectionStatus;
  message?: string;
  created_at: string;
  updated_at: string;
  sender?: RentmateUserSummary;
  receiver?: RentmateUserSummary;
}

export type ConnectionRelationship =
  | 'none'
  | 'pending_sent'
  | 'pending_received'
  | 'connected'
  | 'declined'
  | 'withdrawn';

// ─── Discover / Profile ───────────────────────────────────────────────────────

export interface RentmateUserSummary {
  id: string;
  user_id: string;
  display_name: string;
  age: number;
  gender: string;
  occupation: string;
  institution_or_company?: string;
  preferred_city?: string;
  preferred_cities?: string[];
  budget_min: number;
  budget_max: number;
  sleep_schedule: string;
  cleanliness_level: number;
  food_preference: string;
  smoking: string;
  drinking: string;
  personality_type: string;
  social_level: number;
  bio?: string;
  interests: string[];
  profile_photo_url?: string;
  is_verified: boolean;
  is_actively_searching: boolean;
  last_active?: string;
  pet_friendly: boolean;
  has_pets: boolean;
}

export interface DiscoverProfile extends RentmateUserSummary {
  compatibility_score?: number;
  connection_status?: ConnectionRelationship;
  connection_request_id?: string;
}

export interface DiscoverResponse {
  profiles: DiscoverProfile[];
  total: number;
  page: number;
  totalPages: number;
}

// ─── Matches ──────────────────────────────────────────────────────────────────

export interface MatchItem {
  match_id: string;
  status: string;
  is_mutual: boolean;
  mutual_date?: string;
  compatibility: {
    overall: number;
    lifestyle: number;
    habits: number;
    social: number;
    preferences: number;
    details: Record<string, number>;
  };
  my_action: string;
  their_action: string;
  chat_enabled: boolean;
  contact_shared: boolean;
  is_super_like: boolean;
  they_super_liked: boolean;
  profile: RentmateUserSummary | null;
  connection_status?: ConnectionRelationship;
  connection_request_id?: string;
}

// ─── Chat System ──────────────────────────────────────────────────────────────

export type MessageType = 'text' | 'image' | 'system';

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: MessageType;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  user1_id: string;
  user2_id: string;
  last_message_at?: string;
  created_at: string;
  other_user?: RentmateUserSummary;
  last_message?: ChatMessage;
  unread_count: number;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  total: number;
}

// ─── Safety / Block / Report ──────────────────────────────────────────────────

export interface UserBlock {
  id: string;
  blocker_id: string;
  blocked_id: string;
  blocked_user?: RentmateUserSummary;
  created_at: string;
}

export type ReportReason = 'harassment' | 'spam' | 'fake_profile' | 'inappropriate_content' | 'other';

export interface UserReport {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: ReportReason;
  details?: string;
  created_at: string;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType =
  | 'connection:request_received'
  | 'connection:accepted'
  | 'message:new'
  | 'match:new';

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body?: string;
  is_read: boolean;
  metadata: Record<string, string>;
  created_at: string;
}

export interface NotificationListResponse {
  notifications: AppNotification[];
  total: number;
  unread_count: number;
}

// ─── API Response Wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
