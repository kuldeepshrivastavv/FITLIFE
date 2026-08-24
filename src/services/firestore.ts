import { 
  doc, setDoc, getDoc, updateDoc, onSnapshot, serverTimestamp, collection, getDocs, query, orderBy 
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, auth } from './firebase';
import { HealthData } from '../components/HealthMetricsPage';
import { Capacitor } from '@capacitor/core';

export interface UserFitnessProfile {
  uid: string;
  email: string;
  name?: string;
  displayName?: string;
  photoURL?: string;
  stepsToday?: number;
  stepsGoal?: number;
  waterIntakeMl?: number;
  waterGoalMl?: number;
  caloriesBurnedToday?: number;
  healthMetrics?: Partial<HealthData>;
  isProfileSaved?: boolean;
  createdAt?: any;
  updatedAt?: any;
  lastUpdated?: any;
}

function logFirestoreOp(action: string, path: string, extra?: any) {
  const user = auth.currentUser;
  console.log(`🔍 [FIRESTORE_SYNC] ${action} | Path: ${path}`, {
    platform: Capacitor.isNativePlatform() ? `Native (${Capacitor.getPlatform()})` : 'Web Browser',
    authUid: user?.uid || 'NO_AUTH_USER',
    userEmail: user?.email || 'NO_EMAIL',
    targetPath: path,
    ...extra
  });
}

/**
 * Creates or updates user profile document in Firestore at users/{firebaseUser.uid}
 * Stores only basic profile info and uses setDoc(..., { merge: true }) to preserve existing fields.
 */
export async function syncUserProfileDoc(user: User): Promise<void> {
  if (!user || !user.uid) return;
  const path = `users/${user.uid}`;
  logFirestoreOp('syncUserProfileDoc', path);

  try {
    const userDocRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userDocRef);

    const baseProfile = {
      uid: user.uid,
      name: user.displayName || user.email?.split('@')[0] || "",
      email: user.email || "",
      photoURL: user.photoURL || "",
      updatedAt: serverTimestamp()
    };

    if (!docSnap.exists()) {
      await setDoc(userDocRef, {
        ...baseProfile,
        createdAt: serverTimestamp()
      }, { merge: true });
      console.log(`✅ [Firestore]: Created new user profile document at ${path}`);
    } else {
      await setDoc(userDocRef, baseProfile, { merge: true });
      console.log(`✅ [Firestore]: Merged user profile document at ${path}`);
    }
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to sync user profile at ${path}:`, error);
  }
}

/**
 * Saves or updates user health profile in Firestore under users/{userId}
 */
export async function saveUserHealthProfile(userId: string, data: Partial<UserFitnessProfile>): Promise<void> {
  if (!userId) return;
  const path = `users/${userId}`;
  logFirestoreOp('saveUserHealthProfile', path, { dataKeys: Object.keys(data) });

  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      ...data,
      updatedAt: serverTimestamp(),
      lastUpdated: serverTimestamp()
    }, { merge: true });
    console.log(`✅ [Firestore]: User health data updated at ${path}`);
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to save user health profile at ${path}:`, error);
    throw error;
  }
}

/**
 * Retrieves user health profile from Firestore document users/{userId}
 */
export async function getUserHealthProfile(userId: string): Promise<UserFitnessProfile | null> {
  if (!userId) return null;
  const path = `users/${userId}`;
  logFirestoreOp('getUserHealthProfile', path);

  try {
    const userDocRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      return docSnap.data() as UserFitnessProfile;
    }
    return null;
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to fetch user health profile at ${path}:`, error);
    return null;
  }
}

/**
 * Real-time listener for user health profile changes at users/{userId}
 */
export function subscribeUserHealthProfile(
  userId: string, 
  callback: (data: UserFitnessProfile | null) => void
): () => void {
  if (!userId) return () => {};
  const path = `users/${userId}`;
  logFirestoreOp('subscribeUserHealthProfile', path);

  const userDocRef = doc(db, 'users', userId);
  return onSnapshot(userDocRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as UserFitnessProfile);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error(`❌ [Firestore Snapshot Error] at ${path}:`, error);
  });
}

/**
 * Saves logged workout sessions under users/{userId}/workouts
 */
export async function saveWorkoutSession(userId: string, workoutData: any): Promise<void> {
  if (!userId) return;
  const path = `users/${userId}/workouts`;
  logFirestoreOp('saveWorkoutSession', path);

  try {
    const workoutsColRef = collection(db, 'users', userId, 'workouts');
    const newWorkoutDoc = doc(workoutsColRef);
    await setDoc(newWorkoutDoc, {
      ...workoutData,
      createdAt: serverTimestamp()
    });
    console.log(`✅ [Firestore]: Workout session saved at ${path}/${newWorkoutDoc.id}`);
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to save workout session at ${path}:`, error);
  }
}

/**
 * Fetches all workout sessions for user at users/{userId}/workouts
 */
export async function getWorkoutSessions(userId: string): Promise<any[]> {
  if (!userId) return [];
  const path = `users/${userId}/workouts`;
  logFirestoreOp('getWorkoutSessions', path);

  try {
    const workoutsColRef = collection(db, 'users', userId, 'workouts');
    const q = query(workoutsColRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to get workout sessions at ${path}:`, error);
    return [];
  }
}

/**
 * Saves logged daily meal logs under users/{userId}/meals
 */
export async function saveMealLog(userId: string, mealData: any): Promise<void> {
  if (!userId) return;
  const path = `users/${userId}/meals`;
  logFirestoreOp('saveMealLog', path);

  try {
    const mealsColRef = collection(db, 'users', userId, 'meals');
    const newMealDoc = doc(mealsColRef);
    await setDoc(newMealDoc, {
      ...mealData,
      createdAt: serverTimestamp()
    });
    console.log(`✅ [Firestore]: Meal log saved at ${path}/${newMealDoc.id}`);
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to save meal log at ${path}:`, error);
  }
}

/**
 * Fetches all meal logs for user at users/{userId}/meals
 */
export async function getMealLogs(userId: string): Promise<any[]> {
  if (!userId) return [];
  const path = `users/${userId}/meals`;
  logFirestoreOp('getMealLogs', path);

  try {
    const mealsColRef = collection(db, 'users', userId, 'meals');
    const q = query(mealsColRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error(`❌ [Firestore Error]: Failed to get meal logs at ${path}:`, error);
    return [];
  }
}
