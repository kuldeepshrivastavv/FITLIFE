import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import HealthMetricsPage, { HealthData } from './components/HealthMetricsPage';
import FitLifeAppWorkspace from './components/FitLifeAppWorkspace';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured, logoutUser } from './services/firebase';
import { getUserHealthProfile, syncUserProfileDoc, saveUserHealthProfile } from './services/firestore';
import { Capacitor } from '@capacitor/core';
import AppWelcomeScreen from './components/AppWelcomeScreen';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'metrics' | 'app'>('landing');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [userEmail, setUserEmail] = useState<string | undefined>(undefined);
  const [userMetrics, setUserMetrics] = useState<HealthData>(() => {
    try {
      const saved = localStorage.getItem('fitlife_user_metrics');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {
      name: '',
      age: 0,
      gender: 'male',
      heightUnit: 'cm',
      heightCm: 0,
      heightFt: 0,
      heightIn: 0,
      weightUnit: 'kg',
      weightKg: 0,
      weightLbs: 0,
      activityLevel: 'moderate',
      goal: 'maintain',
    };
  });

  const checkAndRestoreProfile = async (user: User): Promise<boolean> => {
    const platform = Capacitor.getPlatform();
    const projectId = 'fitlife-150b7';
    const path = `users/${user.uid}`;

    console.log(`[PROFILE_RESTORE] profile read starts`, {
      platform: Capacitor.isNativePlatform() ? `Native (${platform})` : 'Web Browser',
      projectId,
      uid: user.uid,
      path
    });

    try {
      const profile = await getUserHealthProfile(user.uid);
      const docExists = !!profile;
      const metrics = profile?.healthMetrics;

      const profileDataFound = !!(
        metrics && (
          (metrics.age && metrics.age > 0) ||
          (metrics.heightCm && metrics.heightCm > 0) ||
          (metrics.weightKg && metrics.weightKg > 0) ||
          !!metrics.goal
        )
      );

      console.log(`[PROFILE_RESTORE] profile read succeeds`, {
        platform: Capacitor.isNativePlatform() ? `Native (${platform})` : 'Web Browser',
        projectId,
        uid: user.uid,
        path,
        docExists,
        profileDataFound
      });

      if (profileDataFound && metrics) {
        const restoredMetrics: HealthData = {
          name: metrics.name || user.displayName || user.email?.split('@')[0] || 'User',
          age: metrics.age || 25,
          gender: metrics.gender || 'male',
          heightUnit: metrics.heightUnit || 'cm',
          heightCm: metrics.heightCm || 175,
          heightFt: metrics.heightFt || 5,
          heightIn: metrics.heightIn || 9,
          weightUnit: metrics.weightUnit || 'kg',
          weightKg: metrics.weightKg || 70,
          weightLbs: metrics.weightLbs || 154,
          activityLevel: metrics.activityLevel || 'moderate',
          goal: metrics.goal || 'maintain',
        };

        setUserMetrics(restoredMetrics);
        try { localStorage.setItem('fitlife_user_metrics', JSON.stringify(restoredMetrics)); } catch (e) {}

        console.log(`[PROFILE_RESTORE] profile data is restored`, restoredMetrics);
        console.log(`[PROFILE_RESTORE] onboarding is skipped because profile exists`);

        console.log('[PROFILE_RESTORE]', {
          platform: Capacitor.isNativePlatform() ? `Native (${platform})` : 'Web Browser',
          projectId,
          uid: user.uid,
          profileDocumentPath: path,
          documentExists: docExists,
          profileDataFound: true,
          onboardingCompletionDecision: 'SKIP_ONBOARDING_OPEN_APP'
        });

        setCurrentView('app');
        window.location.hash = '#app';
        return true;
      } else {
        console.log(`[PROFILE_RESTORE] onboarding is shown because profile does not exist`);

        console.log('[PROFILE_RESTORE]', {
          platform: Capacitor.isNativePlatform() ? `Native (${platform})` : 'Web Browser',
          projectId,
          uid: user.uid,
          profileDocumentPath: path,
          documentExists: docExists,
          profileDataFound: false,
          onboardingCompletionDecision: 'SHOW_ONBOARDING'
        });

        setCurrentView('metrics');
        window.location.hash = '#metrics';
        return false;
      }
    } catch (err) {
      console.error('❌ [PROFILE_RESTORE Error]: Failed to restore user profile:', err);
      setCurrentView('metrics');
      window.location.hash = '#metrics';
      return false;
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserEmail(user.email || 'user@fitlife.com');
        await syncUserProfileDoc(user);
        await checkAndRestoreProfile(user);
      } else {
        setUserEmail(undefined);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#login') {
        setAuthMode('signin');
        setCurrentView('login');
      } else if (hash === '#signup') {
        setAuthMode('signup');
        setCurrentView('login');
      } else if (hash === '#metrics') {
        setCurrentView('metrics');
      } else if (hash === '#app' || hash === '#dashboard') {
        setCurrentView('app');
      } else if ((currentView === 'login' || currentView === 'metrics' || currentView === 'app') && (hash === '' || hash === '#home')) {
        setCurrentView('landing');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentView]);

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setCurrentView('login');
    window.location.hash = mode === 'signup' ? '#signup' : '#login';
  };

  const handleOpenMetrics = () => {
    setCurrentView('metrics');
    window.location.hash = '#metrics';
  };

  const handleOpenAppWorkspace = () => {
    setCurrentView('app');
    window.location.hash = '#app';
  };

  const handleBackToHome = () => {
    setCurrentView('landing');
    window.location.hash = '#home';
  };

  const handleLoginSuccess = async (email: string) => {
    setUserEmail(email);
    const user = auth.currentUser;
    if (user) {
      await checkAndRestoreProfile(user);
    } else {
      setCurrentView('metrics');
      window.location.hash = '#metrics';
    }
  };

  const handleSaveMetrics = async (data: HealthData) => {
    setUserMetrics(data);
    try { localStorage.setItem('fitlife_user_metrics', JSON.stringify(data)); } catch (e) {}
    if (auth.currentUser?.uid) {
      await saveUserHealthProfile(auth.currentUser.uid, { healthMetrics: data, isProfileSaved: true });
    }
  };

  const handleCompleteOnboarding = async (data: HealthData) => {
    setUserMetrics(data);
    try { localStorage.setItem('fitlife_user_metrics', JSON.stringify(data)); } catch (e) {}
    if (auth.currentUser?.uid) {
      await saveUserHealthProfile(auth.currentUser.uid, { healthMetrics: data, isProfileSaved: true });
    }
    // Transition directly into the 4-Module FitLife App Workspace!
    setCurrentView('app');
    window.location.hash = '#app';
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.error('Logout Error:', e);
    }
    setUserEmail(undefined);
    try { localStorage.removeItem('fitlife_user_metrics'); } catch (e) {}
    setUserMetrics({
      name: '',
      age: 0,
      gender: 'male',
      heightUnit: 'cm',
      heightCm: 0,
      heightFt: 0,
      heightIn: 0,
      weightUnit: 'kg',
      weightKg: 0,
      weightLbs: 0,
      activityLevel: 'moderate',
      goal: 'maintain',
    });
    setCurrentView('landing');
    window.location.hash = '#home';
  };

  if (currentView === 'login') {
    return (
      <LoginPage 
        initialMode={authMode}
        onBackToHome={handleBackToHome}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (currentView === 'metrics') {
    return (
      <HealthMetricsPage
        initialName={userEmail ? userEmail.split('@')[0] : userMetrics.name}
        onBackToHome={handleBackToHome}
        onSaveMetrics={handleSaveMetrics}
        onCompleteOnboarding={handleCompleteOnboarding}
      />
    );
  }

  if (currentView === 'app') {
    return (
      <FitLifeAppWorkspace
        healthData={userMetrics}
        onUpdateHealthData={handleSaveMetrics}
        onBackToLanding={handleBackToHome}
        onLogout={handleLogout}
      />
    );
  }

  if (Capacitor.isNativePlatform()) {
    return (
      <AppWelcomeScreen 
        onGetStarted={() => handleOpenAuth('signin')}
        onSignIn={() => handleOpenAuth('signin')}
      />
    );
  }

  return (
    <LandingPage 
      onOpenAuth={handleOpenAuth} 
      onOpenMetrics={userEmail ? handleOpenAppWorkspace : handleOpenMetrics}
      userEmail={userEmail}
      onLogout={handleLogout}
    />
  );
}




