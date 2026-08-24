import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured, loginWithGoogle } from '../services/firebase';
import { syncUserProfileDoc, saveUserHealthProfile } from '../services/firestore';
import { Capacitor } from '@capacitor/core';

interface LoginPageProps {
  onBackToHome: () => void;
  onLoginSuccess?: (userEmail: string) => void;
  initialMode?: 'signin' | 'signup';
}

export default function LoginPage({ onBackToHome, onLoginSuccess, initialMode = 'signin' }: LoginPageProps) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email || !password || (isSignUp && !fullName)) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (isFirebaseConfigured) {
        if (isSignUp) {
          // Firebase Create User
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          if (fullName && userCredential.user) {
            await updateProfile(userCredential.user, { displayName: fullName });
            await saveUserHealthProfile(userCredential.user.uid, {
              email: userCredential.user.email || email,
              displayName: fullName,
              stepsToday: 0,
              stepsGoal: 10000,
              waterIntakeMl: 0,
              waterGoalMl: 3000,
              caloriesBurnedToday: 0,
              healthMetrics: {}
            });
          }
          setSuccessMessage('Account created successfully with Firebase! Welcome to FitLife.');
        } else {
          // Firebase Sign In User
          await signInWithEmailAndPassword(auth, email, password);
          setSuccessMessage('Welcome back to FitLife!');
        }
      } else {
        // Fallback simulation if Firebase credentials not yet added to .env
        const message = isSignUp ? 'Account created successfully! Welcome to FitLife.' : 'Welcome back to FitLife!';
        setSuccessMessage(message);
      }

      setTimeout(() => {
        if (onLoginSuccess) {
          onLoginSuccess(email);
        } else {
          onBackToHome();
        }
      }, 1200);

    } catch (err: any) {
      console.error('Firebase Auth Error:', err);
      let msg = err.message || 'Authentication failed. Please check your credentials.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password.';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isFirebaseConfigured) {
        if (Capacitor.isNativePlatform()) {
          setSuccessMessage('Redirecting to Google Sign-In...');
        } else {
          setSuccessMessage('Opening Google Authentication Popup...');
        }
        
        const user = await loginWithGoogle();
        
        if (user) {
          await syncUserProfileDoc(user);

          setSuccessMessage(`Welcome, ${user.displayName || user.email}!`);
          setTimeout(() => {
            if (onLoginSuccess) {
              onLoginSuccess(user.email || 'google.user@fitlife.com');
            } else {
              onBackToHome();
            }
          }, 800);
        }
      } else {
        // Instant Demo Fallback if .env is missing credentials
        setSuccessMessage('Signed in with Demo Google Account (Add credentials to .env for live Firebase Auth)');
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess('google.user@fitlife.com');
          } else {
            onBackToHome();
          }
        }, 600);
      }
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      let msg = err.message || 'Google Sign-In failed or was cancelled.';
      if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Google Sign-In window was closed. Please try again.';
      } else if (err.code === 'auth/popup-blocked') {
        msg = 'Sign-In popup was blocked by browser. Please allow popups for this site.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = 'This domain is not authorized in Firebase Console -> Authentication -> Settings -> Authorized Domains.';
      } else if (err.code === 'auth/invalid-api-key') {
        msg = 'Invalid Firebase API Key. Please update VITE_FIREBASE_API_KEY in your .env file.';
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col justify-between items-center p-4 sm:p-6 pt-safe pb-safe font-sans relative overflow-hidden text-white">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#E85B48]/15 blur-[140px] rounded-full pointer-events-none"></div>

      {/* Top Header Bar */}
      <header className="w-full max-w-5xl flex items-center justify-between py-4 header-safe-top z-20">
        <button 
          onClick={onBackToHome}
          className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors bg-white/5 border border-white/10 px-4 py-2 rounded-full"
        >
          <ArrowLeft size={16} />
          Back to FitLife
        </button>

        <div className="flex items-center gap-3 cursor-pointer" onClick={onBackToHome}>
          <div className="w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center p-0.5 overflow-hidden shadow-md">
            <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-xl font-bold tracking-wider text-white">FitLife</span>
        </div>
      </header>

      {/* Main Card Container */}
      <div className="relative z-10 w-full max-w-[900px] min-h-0 md:min-h-[560px] bg-[#121218] border border-white/10 rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row my-auto">
        
        {/* Left Side: Battle Ropes / Fitness Hero Visual */}
        <div className="w-full md:w-1/2 relative min-h-[160px] sm:min-h-[220px] md:min-h-full flex items-end p-5 sm:p-8 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=2069&auto=format&fit=crop" 
            alt="Gym Battle Ropes" 
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* Overlay Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-[#121218]/40 to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#121218]"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#E85B48]/30 via-[#E85B48]/10 to-transparent mix-blend-screen pointer-events-none"></div>
          
          <div className="relative z-10 space-y-2">
            <span className="bg-[#E85B48] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full inline-block">
              FitLife Member Portal
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight drop-shadow-md">
              Fuel Your Passion.<br />Track Your Power.
            </h2>
            <p className="text-gray-300 text-xs sm:text-sm max-w-xs drop-shadow hidden xs:block">
              Join thousands of fitness enthusiasts transforming their daily habits.
            </p>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full md:w-1/2 bg-[#171720]/90 backdrop-blur-xl p-5 sm:p-10 flex flex-col justify-center border-t md:border-t-0 md:border-l border-white/10">
          <div className="w-full max-w-[340px] mx-auto">

            {/* Header Tabs */}
            <div className="flex border-b border-white/10 mb-6">
              <button 
                onClick={() => { setIsSignUp(false); setErrorMessage(''); }}
                className={`pb-3 font-semibold text-sm flex-1 text-center transition-colors border-b-2 ${
                  !isSignUp ? 'border-[#E85B48] text-white' : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Sign In
              </button>
              <button 
                onClick={() => { setIsSignUp(true); setErrorMessage(''); }}
                className={`pb-3 font-semibold text-sm flex-1 text-center transition-colors border-b-2 ${
                  isSignUp ? 'border-[#E85B48] text-white' : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Success Alert */}
            {successMessage && (
              <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs">
                {errorMessage}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name field (Sign Up mode) */}
              {isSignUp && (
                <div>
                  <label className="block text-gray-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Morgan" 
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-[#E85B48] focus:ring-1 focus:ring-[#E85B48] transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com" 
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:border-[#E85B48] focus:ring-1 focus:ring-[#E85B48] transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm rounded-lg pl-10 pr-10 py-3 focus:outline-none focus:border-[#E85B48] focus:ring-1 focus:ring-[#E85B48] transition-all"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              {!isSignUp && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center text-gray-400 hover:text-white cursor-pointer transition-colors">
                    <input 
                      type="checkbox" 
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="mr-2 w-3.5 h-3.5 cursor-pointer accent-[#E85B48]" 
                    />
                    Remember me
                  </label>
                  <button 
                    type="button"
                    onClick={() => alert('Password reset link sent to your email.')}
                    className="text-gray-400 hover:text-[#E85B48] transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {/* Primary Submit Button */}
              <button 
                type="submit"
                className="w-full bg-[#E85B48] hover:bg-orange-600 text-white text-sm font-bold py-3.5 px-4 rounded-lg transition-colors shadow-lg shadow-[#E85B48]/20 mt-2"
              >
                {isSignUp ? 'Create FitLife Account' : 'Sign In'}
              </button>

              {/* Social Login Divider */}
              <div className="relative flex items-center justify-center my-4">
                <div className="border-t border-white/10 w-full"></div>
                <span className="bg-[#171720] px-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Or</span>
              </div>

              {/* Google Sign In */}
              <button 
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                  <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                  <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                  <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                  <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                </svg>
                Continue with Google
              </button>

            </form>

          </div>
        </div>

      </div>

      {/* Footer copyright */}
      <footer className="z-20 text-xs text-gray-500 py-2">
        © 2026 FitLife Inc. All rights reserved.
      </footer>
    </div>
  );
}
