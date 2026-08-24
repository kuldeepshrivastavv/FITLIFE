import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithCredential,
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';

// Read Firebase configuration from environment variables with official fitlife-150b7 credentials
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBEDOohWZ4JkpQMtpMvNwwZzOAdqFonONI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "fitlife-150b7.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "fitlife-150b7",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "fitlife-150b7.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "385981522907",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:385981522907:web:b1591046b9ef41a51a7dfe",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7HD35SW9KG"
};

export const isFirebaseConfigured = true;

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize GoogleAuth plugin on native platform
if (typeof window !== 'undefined' && Capacitor.isNativePlatform()) {
  try {
    console.log('📱 [DEBUG_NATIVE_AUTH] Initializing GoogleAuth plugin...');
    GoogleAuth.initialize({
      clientId: '385981522907-cik3l0ic8hrdpe7io0nfn2vokbbsgbge.apps.googleusercontent.com'
    });
    console.log('✅ [DEBUG_NATIVE_AUTH] GoogleAuth.initialize() executed.');
  } catch (e) {
    console.warn('❌ [DEBUG_NATIVE_AUTH] GoogleAuth initialize notice:', e);
  }
}

// Initialize Analytics safely (works in browser environments)
export let analytics: any = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
      console.log('✅ [FitLife Firebase]: Firebase Analytics initialized');
    }
  }).catch(() => {});
}

// Authentication Providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function logAuthDiagnostic(context: string, user: User | null) {
  const platform = Capacitor.getPlatform();
  const isNative = Capacitor.isNativePlatform();
  console.log(`🔍 [AUTH_DIAGNOSTIC] ${context}`, {
    platform: isNative ? `Native (${platform})` : 'Web Browser',
    projectId: firebaseConfig.projectId,
    uid: user?.uid || 'NOT_AUTHENTICATED',
    email: user?.email || 'NO_EMAIL',
    providerData: user?.providerData?.map(p => ({ providerId: p.providerId, uid: p.uid, email: p.email })) || []
  });
}

/**
 * Triggers Google Sign-In with Firebase Auth.
 * Uses popup for desktop web browsers and native Google Play Services credential auth for Capacitor Android.
 */
export async function loginWithGoogle(): Promise<User> {
  try {
    if (Capacitor.isNativePlatform()) {
      console.log('📱 [DEBUG_NATIVE_AUTH]: Native Capacitor Android detected. Step 1: Triggering GoogleAuth.signIn()...');
      
      // Step 1: Call GoogleAuth.signIn()
      let googleUser: any;
      try {
        googleUser = await GoogleAuth.signIn();
        console.log('✅ [DEBUG_NATIVE_AUTH] Step 1 Success - GoogleAuth.signIn() result:', JSON.stringify(googleUser, null, 2));
      } catch (err: any) {
        const errDetails = {
          code: err?.code,
          message: err?.message,
          name: err?.name,
          rawString: JSON.stringify(err, Object.getOwnPropertyNames(err || {}))
        };
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 1 Failed - GoogleAuth.signIn() error object:', err);
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 1 Failed - GoogleAuth.signIn() error details:', errDetails);
        const detailedMessage = `Google Native Sign-In Failed (Step 1): [Code: ${err?.code || 'UNKNOWN'}] ${err?.message || JSON.stringify(err)}`;
        throw new Error(detailedMessage);
      }

      // Step 2: Validate returned idToken
      const idToken = googleUser?.authentication?.idToken;
      console.log('📱 [DEBUG_NATIVE_AUTH] Step 2: Validating returned idToken...');
      console.log('[DEBUG_NATIVE_AUTH] idToken presence:', !!idToken, idToken ? `(Length: ${idToken.length}, Prefix: ${idToken.substring(0, 15)}...)` : 'NULL/UNDEFINED');
      
      if (!idToken) {
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 2 Failed - idToken is missing from GoogleAuth response payload:', JSON.stringify(googleUser, null, 2));
        throw new Error(`Google Native Sign-In succeeded but no idToken returned. Response: ${JSON.stringify(googleUser)}`);
      }

      // Step 3: Create Firebase GoogleAuthProvider Credential
      console.log('📱 [DEBUG_NATIVE_AUTH] Step 3: Creating GoogleAuthProvider.credential(idToken)...');
      let credential: any;
      try {
        credential = GoogleAuthProvider.credential(idToken);
        console.log('✅ [DEBUG_NATIVE_AUTH] Step 3 Success - GoogleAuthProvider.credential created:', {
          providerId: credential.providerId,
          signInMethod: credential.signInMethod
        });
      } catch (err: any) {
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 3 Failed - GoogleAuthProvider.credential error:', err);
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 3 Failed - Details:', JSON.stringify(err, Object.getOwnPropertyNames(err || {})));
        throw new Error(`Firebase GoogleAuthProvider.credential failed: [Code: ${err?.code || 'NONE'}] ${err?.message || JSON.stringify(err)}`);
      }

      // Step 4: Execute signInWithCredential(auth, credential)
      console.log('📱 [DEBUG_NATIVE_AUTH] Step 4: Calling signInWithCredential(auth, credential)...');
      let userCredential: any;
      try {
        userCredential = await signInWithCredential(auth, credential);
        console.log('✅ [DEBUG_NATIVE_AUTH] Step 4 Success - signInWithCredential completed!', {
          uid: userCredential.user?.uid,
          email: userCredential.user?.email,
          displayName: userCredential.user?.displayName
        });
        logAuthDiagnostic('Android Native Google Login Completed', userCredential.user);
      } catch (firebaseError: any) {
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 4 Failed - signInWithCredential Firebase error object:', firebaseError);
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 4 Failed - Firebase Error Code:', firebaseError?.code);
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 4 Failed - Firebase Error Message:', firebaseError?.message);
        console.error('❌ [DEBUG_NATIVE_AUTH] Step 4 Failed - Full Error Details:', JSON.stringify(firebaseError, Object.getOwnPropertyNames(firebaseError || {})));
        
        const fbCode = firebaseError?.code || 'UNKNOWN_CODE';
        const fbMsg = firebaseError?.message || JSON.stringify(firebaseError);
        throw new Error(`Firebase Auth Error [${fbCode}]: ${fbMsg}`);
      }

      return userCredential.user;
    } else {
      console.log('💻 [Firebase Auth]: Web Browser detected. Using signInWithPopup.');
      const result = await signInWithPopup(auth, googleProvider);
      logAuthDiagnostic('Web Browser Google Login Completed', result.user);
      return result.user;
    }
  } catch (error: any) {
    console.error('❌ [DEBUG_NATIVE_AUTH] Final Catch in loginWithGoogle():', error);
    throw error;
  }
}

/**
 * Signs out current Firebase user
 */
export async function logoutUser(): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) {
      try {
        await GoogleAuth.signOut();
      } catch (e) {
        // ignore native signout error if not signed in natively
      }
    }
    await signOut(auth);
    console.log('✅ [Firebase Auth]: User signed out successfully');
  } catch (error) {
    console.error('❌ [Firebase SignOut Error]:', error);
    throw error;
  }
}

/**
 * Real-time listener for user authentication state changes
 */
export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => {
    logAuthDiagnostic('Auth State Changed', user);
    callback(user);
  });
}

export default app;
