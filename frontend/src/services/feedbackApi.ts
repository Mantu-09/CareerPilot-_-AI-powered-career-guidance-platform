/**
 * Feedback API — uses Firebase Firestore directly.
 * No backend deployment needed.
 */
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, orderBy, where, Timestamp, getDoc, increment,
  arrayUnion, arrayRemove, limit, startAfter, getCountFromServer,
} from 'firebase/firestore';

// --- Types ---

export type FeedbackCategory =
  | 'general'
  | 'teachers'
  | 'counselors'
  | 'colleges'
  | 'accommodation'
  | 'ai-guide'
  | 'jobs'
  | 'study-tools';

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  rating: number;              // 1–5
  title: string;
  message: string;
  category: FeedbackCategory;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  helpfulCount: number;
  helpfulBy: string[];         // array of user IDs who marked helpful
}

export interface CreateFeedbackInput {
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: string;
  rating: number;
  title: string;
  message: string;
  category: FeedbackCategory;
}

export interface UpdateFeedbackInput {
  rating?: number;
  title?: string;
  message?: string;
  category?: FeedbackCategory;
}

// --- Firestore DB lazy getter ---
let _db: any = null;
async function getDb() {
  if (_db) return _db;
  const { initializeApp, getApps } = await import('firebase/app');
  const { getFirestore } = await import('firebase/firestore');
  const firebaseConfig = {
    apiKey:            process.env.REACT_APP_FIREBASE_API_KEY            || '',
    authDomain:        'careerpilot-b61af.firebaseapp.com',
    projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID         || '',
    storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET     || '',
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
    appId:             process.env.REACT_APP_FIREBASE_APP_ID             || '',
  };
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  _db = getFirestore(app);
  return _db;
}

const COLLECTION = 'feedback';

// --- CRUD Operations ---

/** Create a new feedback entry */
export async function createFeedback(input: CreateFeedbackInput): Promise<string> {
  const db = await getDb();
  const now = Timestamp.now();
  const ref = await addDoc(collection(db, COLLECTION), {
    ...input,
    helpfulCount: 0,
    helpfulBy: [],
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

/** Get all feedback, sorted by newest first */
export async function getAllFeedback(
  sortBy: 'newest' | 'highest' | 'helpful' = 'newest',
  categoryFilter?: FeedbackCategory,
  pageSize: number = 20,
  lastDoc?: any
): Promise<{ items: Feedback[]; lastDoc: any; hasMore: boolean }> {
  const db = await getDb();
  const col = collection(db, COLLECTION);

  const sortField =
    sortBy === 'newest'  ? 'createdAt' :
    sortBy === 'highest' ? 'rating'    :
    'helpfulCount';

  let q = categoryFilter
    ? query(col, where('category', '==', categoryFilter), orderBy(sortField, 'desc'), limit(pageSize))
    : query(col, orderBy(sortField, 'desc'), limit(pageSize));

  if (lastDoc) {
    q = categoryFilter
      ? query(col, where('category', '==', categoryFilter), orderBy(sortField, 'desc'), startAfter(lastDoc), limit(pageSize))
      : query(col, orderBy(sortField, 'desc'), startAfter(lastDoc), limit(pageSize));
  }

  const snapshot = await getDocs(q);
  const items: Feedback[] = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Feedback));
  const last = snapshot.docs[snapshot.docs.length - 1] || null;

  return { items, lastDoc: last, hasMore: snapshot.docs.length === pageSize };
}

/** Get feedback by a specific user */
export async function getUserFeedback(userId: string): Promise<Feedback[]> {
  const db = await getDb();
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Feedback));
}

/** Update an existing feedback (owner only — enforced server-side via Firestore rules) */
export async function updateFeedback(id: string, input: UpdateFeedbackInput): Promise<void> {
  const db = await getDb();
  await updateDoc(doc(db, COLLECTION, id), {
    ...input,
    updatedAt: Timestamp.now(),
  });
}

/** Delete a feedback entry (owner only) */
export async function deleteFeedback(id: string): Promise<void> {
  const db = await getDb();
  await deleteDoc(doc(db, COLLECTION, id));
}

/** Toggle helpful mark for a feedback */
export async function toggleHelpful(feedbackId: string, userId: string, isHelpful: boolean): Promise<void> {
  const db = await getDb();
  const ref = doc(db, COLLECTION, feedbackId);
  await updateDoc(ref, {
    helpfulCount: increment(isHelpful ? 1 : -1),
    helpfulBy: isHelpful ? arrayUnion(userId) : arrayRemove(userId),
  });
}

/** Get total feedback count and average rating */
export async function getFeedbackStats(): Promise<{ total: number; avgRating: number }> {
  const db = await getDb();
  const snap = await getDocs(collection(db, COLLECTION));
  const docs = snap.docs.map(d => d.data() as Omit<Feedback, 'id'>);
  const total = docs.length;
  const avgRating = total > 0
    ? Math.round((docs.reduce((s, d) => s + d.rating, 0) / total) * 10) / 10
    : 0;
  return { total, avgRating };
}
