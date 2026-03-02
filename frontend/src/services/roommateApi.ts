/**
 * Roommate Feature API Service
 * Centralized API calls for the Find Roommate feature
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const ROOMMATE_API = `${API_BASE_URL}/api/v1/roommate`;

// Helper to get auth headers
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

const getAuthHeadersNoBody = (): HeadersInit => {
  const token = localStorage.getItem('authToken');
  return {
    Authorization: `Bearer ${token}`,
  };
};

// Types matching backend response shapes
export interface RoommateProfileResponse {
  id: string;
  userId: string;
  displayName: string;
  age: number;
  gender: string;
  occupation: string;
  institutionOrCompany?: string;
  preferredCity?: string;
  preferredLocality?: string;
  preferredCities: string[];
  preferredLocalities: string[];
  budgetMin: number;
  budgetMax: number;
  moveInDate?: string;
  stayDuration: string;
  sleepSchedule: string;
  wakeUpTime?: string;
  sleepTime?: string;
  workFromHome: boolean;
  cleanlinessLevel: number;
  noiseTolerance: number;
  guestFrequency: string;
  partyHabits: string;
  foodPreference: string;
  cookingFrequency: string;
  sharedGroceries: boolean;
  smoking: string;
  drinking: string;
  hasPets: boolean;
  petType?: string;
  petFriendly: boolean;
  personalityType: string;
  socialLevel: number;
  studyMusic: boolean;
  commonAreaUsage: string;
  acPreference: boolean;
  roomTemperature: string;
  lookingForGender: string;
  bio?: string;
  interests: string[];
  languages: string[];
  profilePhotoUrl?: string;
  photos: string[];
  privacyLevel: string;
  showPhotoTo: string;
  showContactTo: string;
  isActivelySearching: boolean;
  isProfileComplete: boolean;
  isVerified: boolean;
  trustScore: number;
  lastActive?: string;
  profileViews: number;
  matchesCount: number;
  matchScore?: {
    overall: number;
    lifestyle: number;
    habits: number;
    social: number;
    preferences: number;
  };
}

export interface MatchResponse {
  id: string;
  profileId1: string;
  profileId2: string;
  overallScore: number;
  lifestyleScore: number;
  habitsScore: number;
  socialScore: number;
  preferencesScore: number;
  status: string;
  user1Action: string;
  user2Action: string;
  isMutual: boolean;
  mutualDate?: string;
  chatEnabled: boolean;
  contactShared: boolean;
  isUser1: boolean;
  otherProfile: {
    id: string;
    displayName: string;
    age: number;
    gender: string;
    occupation: string;
    profilePhotoUrl?: string;
    preferredCity?: string;
    preferredLocality?: string;
    budgetMin: number;
    budgetMax: number;
    lastActive?: string;
    bio?: string;
    phoneNumber?: string;
    isVerified?: boolean;
    interests?: string[];
    languages?: string[];
    sleepSchedule?: string;
    foodPreference?: string;
    smoking?: string;
    drinking?: string;
    personalityType?: string;
    cleanlinessLevel?: number;
    socialLevel?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SwipeResponse {
  success: boolean;
  message: string;
  match: {
    id: string;
    isMutual: boolean;
    status: string;
    overallScore: number;
  };
}

export interface SearchFilters {
  city?: string;
  budgetMin?: number;
  budgetMax?: number;
  gender?: string;
  occupation?: string;
  foodPreference?: string;
  smoking?: string;
  petFriendly?: string;
  sleepSchedule?: string;
  ageMin?: number;
  ageMax?: number;
  lookingForGender?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
}

// ========== API Functions ==========

/**
 * Check if user has a roommate profile
 */
export const checkRoommateProfile = async (): Promise<{
  success: boolean;
  hasProfile: boolean;
  profile?: any;
}> => {
  const response = await fetch(`${ROOMMATE_API}/check`, {
    headers: getAuthHeadersNoBody(),
  });
  if (!response.ok) throw new Error('Failed to check profile');
  return response.json();
};

/**
 * Create a new roommate profile
 */
export const createRoommateProfile = async (payload: Record<string, any>): Promise<{
  success: boolean;
  message: string;
  profile: RoommateProfileResponse;
}> => {
  const response = await fetch(`${ROOMMATE_API}/profile`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to create profile');
  return data;
};

/**
 * Get own roommate profile
 */
export const getMyRoommateProfile = async (): Promise<{
  success: boolean;
  profile: RoommateProfileResponse;
}> => {
  const response = await fetch(`${ROOMMATE_API}/my-profile`, {
    headers: getAuthHeadersNoBody(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to fetch profile');
  return data;
};

/**
 * Update roommate profile
 */
export const updateRoommateProfile = async (updates: Record<string, any>): Promise<{
  success: boolean;
  message: string;
  profile: RoommateProfileResponse;
}> => {
  const response = await fetch(`${ROOMMATE_API}/my-profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to update profile');
  return data;
};

/**
 * Search roommates with filters
 */
export const searchRoommates = async (filters: SearchFilters = {}): Promise<{
  success: boolean;
  profiles: RoommateProfileResponse[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== 0) {
      params.append(key, String(value));
    }
  });

  const response = await fetch(`${ROOMMATE_API}/search?${params}`, {
    headers: getAuthHeadersNoBody(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to search roommates');
  return data;
};

/**
 * Get roommate profile by ID
 */
export const getRoommateProfileById = async (profileId: string): Promise<{
  success: boolean;
  profile: RoommateProfileResponse;
  matchInfo?: any;
  isOwnProfile: boolean;
}> => {
  const response = await fetch(`${ROOMMATE_API}/profile/${profileId}`, {
    headers: getAuthHeadersNoBody(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to fetch profile');
  return data;
};

/**
 * Perform swipe action (like/pass/super_like)
 */
export const swipeAction = async (
  targetProfileId: string,
  action: 'liked' | 'passed' | 'super_liked' | 'blocked',
  message?: string
): Promise<SwipeResponse> => {
  const response = await fetch(`${ROOMMATE_API}/swipe`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ targetProfileId, action, message }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to perform action');
  return data;
};

/**
 * Get matches with status filter
 */
export const getMyMatches = async (
  status: 'mutual' | 'liked' | 'liked_me' | 'received' = 'mutual',
  page: number = 1,
  limit: number = 20
): Promise<{
  success: boolean;
  matches: MatchResponse[];
  myProfileId: string;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> => {
  const response = await fetch(
    `${ROOMMATE_API}/matches?status=${status}&page=${page}&limit=${limit}`,
    { headers: getAuthHeadersNoBody() }
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to fetch matches');
  return data;
};

/**
 * Deactivate roommate profile
 */
export const deactivateRoommateProfile = async (): Promise<{
  success: boolean;
  message: string;
}> => {
  const response = await fetch(`${ROOMMATE_API}/my-profile`, {
    method: 'DELETE',
    headers: getAuthHeadersNoBody(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to deactivate profile');
  return data;
};

/**
 * Get roommate stats
 */
export const getRoommateStats = async (): Promise<{
  success: boolean;
  hasProfile: boolean;
  stats?: {
    profileViews: number;
    mutualMatches: number;
    pendingLikes: number;
    totalMatches: number;
    isVerified: boolean;
    trustScore: number;
  };
}> => {
  const response = await fetch(`${ROOMMATE_API}/stats`, {
    headers: getAuthHeadersNoBody(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Failed to fetch stats');
  return data;
};

const roommateApi = {
  checkRoommateProfile,
  createRoommateProfile,
  getMyRoommateProfile,
  updateRoommateProfile,
  searchRoommates,
  getRoommateProfileById,
  swipeAction,
  getMyMatches,
  deactivateRoommateProfile,
  getRoommateStats,
};

export default roommateApi;
