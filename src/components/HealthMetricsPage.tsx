import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';

import { 
  ArrowLeft, ArrowRight, User, Calendar, Activity, 
  Flame, Scale, Target, Droplets, HeartPulse, Check, Sparkles, RefreshCw 
} from 'lucide-react';

export interface HealthData {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  heightUnit: 'cm' | 'ft';
  heightCm: number;
  heightFt: number;
  heightIn: number;
  weightUnit: 'kg' | 'lbs';
  weightKg: number;
  weightLbs: number;
  activityLevel: 'light' | 'moderate' | 'very_active' | 'extra_active';
  goal: 'lose' | 'maintain' | 'gain';
}

interface HealthMetricsPageProps {
  onBackToHome: () => void;
  initialName?: string;
  onSaveMetrics?: (data: HealthData) => void;
  onCompleteOnboarding?: (data: HealthData) => void;
}

export default function HealthMetricsPage({ onBackToHome, initialName = 'Fitness Explorer', onSaveMetrics, onCompleteOnboarding }: HealthMetricsPageProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [name, setName] = useState(initialName);
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');

  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [heightCm, setHeightCm] = useState<number>(175);
  const [heightFt, setHeightFt] = useState<number>(5);
  const [heightIn, setHeightIn] = useState<number>(9);

  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [weightKg, setWeightKg] = useState<number>(70);
  const [weightLbs, setWeightLbs] = useState<number>(154);

  const [activityLevel, setActivityLevel] = useState<'light' | 'moderate' | 'very_active' | 'extra_active'>('moderate');
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('lose');

  // Convert height to cm for formulas
  const getFinalHeightCm = (): number => {
    if (heightUnit === 'cm') return heightCm || 170;
    const totalInches = (heightFt * 12) + (heightIn || 0);
    return Math.round(totalInches * 2.54);
  };

  // Convert weight to kg for formulas
  const getFinalWeightKg = (): number => {
    if (weightUnit === 'kg') return weightKg || 70;
    return Math.round((weightLbs || 154) * 0.453592);
  };

  // Calculations
  const finalHeightCm = getFinalHeightCm();
  const finalWeightKg = getFinalWeightKg();

  // BMI Calculation
  const heightM = finalHeightCm / 100;
  const bmi = Number((finalWeightKg / (heightM * heightM)).toFixed(1));

  const getBmiCategory = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' };
    if (val <= 24.9) return { label: 'Normal Weight', color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' };
    if (val <= 29.9) return { label: 'Overweight', color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/30' };
    return { label: 'Obese', color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/30' };
  };
  const bmiInfo = getBmiCategory(bmi);

  // BMR (Mifflin-St Jeor Equation)
  let bmr = Math.round(10 * finalWeightKg + 6.25 * finalHeightCm - 5 * age);
  if (gender === 'male') bmr += 5;
  else if (gender === 'female') bmr -= 161;
  else bmr -= 78;

  // Activity Multipliers
  const activityMultipliers = {
    light: 1.25,
    moderate: 1.45,
    very_active: 1.7,
    extra_active: 1.9,
  };
  const tdee = Math.round(bmr * activityMultipliers[activityLevel]);

  // Calorie Target based on Goal
  let calorieTarget = tdee;
  if (goal === 'lose') calorieTarget = Math.round(tdee - 500);
  else if (goal === 'gain') calorieTarget = Math.round(tdee + 400);

  // Hydration Target (liters)
  const waterLiters = (finalWeightKg * 0.035).toFixed(1);

  // Macros (Protein = 2g/kg, Fat = 25% of cals, Carbs = remainder)
  const proteinGrams = Math.round(finalWeightKg * 2.0);
  const fatGrams = Math.round((calorieTarget * 0.25) / 9);
  const carbGrams = Math.max(50, Math.round((calorieTarget - (proteinGrams * 4 + fatGrams * 9)) / 4));

  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3 | 4);
    } else {
      const data: HealthData = {
        name, age, gender, heightUnit, heightCm, heightFt, heightIn,
        weightUnit, weightKg, weightLbs, activityLevel, goal
      };
      if (onSaveMetrics) onSaveMetrics(data);
      if (onCompleteOnboarding) {
        onCompleteOnboarding(data);
      } else {
        setCurrentStep(4);
      }
    }
  };


  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-sans relative overflow-hidden flex flex-col justify-between p-4 sm:p-8 pt-safe pb-safe">
      {/* Glow background effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#E85B48]/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#E85B48]/10 blur-[150px] rounded-full pointer-events-none"></div>

      {/* Top Header */}
      <header className="relative w-full max-w-6xl mx-auto flex items-center justify-between py-4 header-safe-top z-20">
        {/* Left Side: FITLIFE Logo */}
        <div className="flex items-center gap-2">
          <div 
            onClick={onBackToHome}
            className={Capacitor.isNativePlatform() ? "w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center overflow-hidden p-0.5 shadow-md cursor-pointer active:scale-95 transition-transform" : "w-8 h-8 rounded-xl bg-white border border-white/20 flex md:hidden items-center justify-center overflow-hidden p-0.5 shadow-md cursor-pointer active:scale-95 transition-transform"}
            title="FITLIFE"
          >
            <img src="/fitlife_logo.png" alt="FITLIFE Logo" className="w-full h-full object-contain" />
          </div>
        </div>



        {/* Center: Title (Strictly Centered Horizontally) */}
        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none text-center">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide truncate max-w-[200px] sm:max-w-none">
            Health Metrics
          </h1>
        </div>

        {/* Right Side: Profile Avatar */}
        <div className="flex items-center gap-2">
          <div 
            onClick={onBackToHome}
            className="w-9 h-9 rounded-full bg-[#E85B48] border border-white/20 flex items-center justify-center font-black text-white text-sm shadow-md cursor-pointer hover:opacity-90 active:scale-95 transition-all"
            title="Profile"
          >
            {name ? name.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>
      </header>


      {/* Main Container */}
      <main className="w-full max-w-4xl mx-auto my-auto z-10 py-6">
        
        {/* Progress Step Indicator */}
        <div className="mb-8 max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-3 text-gray-400">
            <span className={currentStep >= 1 ? 'text-[#E85B48]' : ''}>1. About You</span>
            <span className={currentStep >= 2 ? 'text-[#E85B48]' : ''}>2. Body Stats</span>
            <span className={currentStep >= 3 ? 'text-[#E85B48]' : ''}>3. Your Goal</span>
            <span className={currentStep === 4 ? 'text-[#E85B48]' : ''}>4. Health Metrics</span>
          </div>

          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden flex">
            <div 
              className="bg-gradient-to-r from-[#E85B48] to-orange-500 h-full transition-all duration-500 ease-out" 
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* STEP 1: ABOUT YOU */}
        {currentStep === 1 && (
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl max-w-2xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-3 text-[#E85B48] font-semibold text-xs uppercase tracking-wider mb-2">
              <Sparkles size={16} />
              Step 1 of 3
            </div>
            <h2 className="text-3xl font-extrabold mb-2">Tell Us About Yourself</h2>
            <p className="text-gray-400 text-sm mb-8">We'll customize your health score and calorie recommendations based on your profile.</p>

            <div className="space-y-6">
              {/* Name Field */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name" 
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:border-[#E85B48] focus:ring-1 focus:ring-[#E85B48]"
                  />
                </div>
              </div>

              {/* Age Field */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold uppercase tracking-wider mb-2">
                  Age (Years)
                </label>
                <div className="relative">
                  <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="number" 
                    min={12} 
                    max={100}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:border-[#E85B48] focus:ring-1 focus:ring-[#E85B48]"
                  />
                </div>
              </div>

              {/* Gender Selection */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold uppercase tracking-wider mb-3">
                  Gender
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: 'male', label: 'Male', icon: '👨' },
                    { id: 'female', label: 'Female', icon: '👩' },
                    { id: 'other', label: 'Other', icon: '🧑' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id as any)}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                        gender === g.id 
                          ? 'border-[#E85B48] bg-[#E85B48]/15 text-white font-bold' 
                          : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-2xl">{g.icon}</span>
                      <span className="text-xs">{g.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-10 flex justify-end">
              <button 
                onClick={handleNextStep}
                className="bg-[#E85B48] hover:bg-orange-600 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-[#E85B48]/20 flex items-center gap-2"
              >
                Continue to Body Stats
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: BODY STATS */}
        {currentStep === 2 && (
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl max-w-2xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-3 text-[#E85B48] font-semibold text-xs uppercase tracking-wider mb-2">
              <Scale size={16} />
              Step 2 of 3
            </div>
            <h2 className="text-3xl font-extrabold mb-2">Body Measurements</h2>
            <p className="text-gray-400 text-sm mb-8">Enter your height, weight, and everyday physical activity level.</p>

            <div className="space-y-6">
              
              {/* Height Input with Unit Toggle */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-gray-300 text-xs font-semibold uppercase tracking-wider">
                    Height
                  </label>
                  <div className="bg-white/5 border border-white/10 p-0.5 rounded-lg flex text-xs">
                    <button 
                      type="button" 
                      onClick={() => setHeightUnit('cm')} 
                      className={`px-3 py-1 rounded-md transition-colors ${heightUnit === 'cm' ? 'bg-[#E85B48] text-white font-bold' : 'text-gray-400'}`}
                    >
                      CM
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setHeightUnit('ft')} 
                      className={`px-3 py-1 rounded-md transition-colors ${heightUnit === 'ft' ? 'bg-[#E85B48] text-white font-bold' : 'text-gray-400'}`}
                    >
                      FT / IN
                    </button>
                  </div>
                </div>

                {heightUnit === 'cm' ? (
                  <input 
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#E85B48]"
                    placeholder="Height in cm (e.g. 175)"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <input 
                      type="number"
                      value={heightFt}
                      onChange={(e) => setHeightFt(Number(e.target.value))}
                      className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#E85B48]"
                      placeholder="Feet (e.g. 5)"
                    />
                    <input 
                      type="number"
                      value={heightIn}
                      onChange={(e) => setHeightIn(Number(e.target.value))}
                      className="bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#E85B48]"
                      placeholder="Inches (e.g. 9)"
                    />
                  </div>
                )}
              </div>

              {/* Weight Input with Unit Toggle */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-gray-300 text-xs font-semibold uppercase tracking-wider">
                    Weight
                  </label>
                  <div className="bg-white/5 border border-white/10 p-0.5 rounded-lg flex text-xs">
                    <button 
                      type="button" 
                      onClick={() => setWeightUnit('kg')} 
                      className={`px-3 py-1 rounded-md transition-colors ${weightUnit === 'kg' ? 'bg-[#E85B48] text-white font-bold' : 'text-gray-400'}`}
                    >
                      KG
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setWeightUnit('lbs')} 
                      className={`px-3 py-1 rounded-md transition-colors ${weightUnit === 'lbs' ? 'bg-[#E85B48] text-white font-bold' : 'text-gray-400'}`}
                    >
                      LBS
                    </button>
                  </div>
                </div>

                {weightUnit === 'kg' ? (
                  <input 
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#E85B48]"
                    placeholder="Weight in kg (e.g. 70)"
                  />
                ) : (
                  <input 
                    type="number"
                    value={weightLbs}
                    onChange={(e) => setWeightLbs(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-[#E85B48]"
                    placeholder="Weight in lbs (e.g. 154)"
                  />
                )}
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-gray-300 text-xs font-semibold uppercase tracking-wider mb-3">
                  Activity Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'light', title: 'Lightly Active', desc: 'Desk job, light daily walking' },
                    { id: 'moderate', title: 'Moderately Active', desc: 'Exercise 3-4 days/week' },
                    { id: 'very_active', title: 'Very Active', desc: 'Intense workouts 6-7 days/week' },
                    { id: 'extra_active', title: 'Extra Active / Athlete', desc: 'Physical job or heavy daily training' },
                  ].map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setActivityLevel(act.id as any)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        activityLevel === act.id
                          ? 'border-[#E85B48] bg-[#E85B48]/15 text-white'
                          : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                      }`}
                    >
                      <h4 className="font-bold text-sm text-white mb-1">{act.title}</h4>
                      <p className="text-xs text-gray-400">{act.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Actions */}
            <div className="mt-10 flex justify-between">
              <button 
                onClick={() => setCurrentStep(1)}
                className="bg-white/5 hover:bg-white/10 text-gray-300 px-6 py-3.5 rounded-xl transition-all text-sm font-semibold"
              >
                Back
              </button>
              <button 
                onClick={handleNextStep}
                className="bg-[#E85B48] hover:bg-orange-600 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-[#E85B48]/20 flex items-center gap-2"
              >
                Continue to Goals
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: YOUR GOAL */}
        {currentStep === 3 && (
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl max-w-2xl mx-auto animate-fadeIn">
            <div className="flex items-center gap-3 text-[#E85B48] font-semibold text-xs uppercase tracking-wider mb-2">
              <Target size={16} />
              Step 3 of 3
            </div>
            <h2 className="text-3xl font-extrabold mb-2">What is Your Primary Goal?</h2>
            <p className="text-gray-400 text-sm mb-8">Select your target outcome so we can calculate your daily energy targets.</p>

            <div className="grid grid-cols-1 gap-4">
              {[
                { 
                  id: 'lose', 
                  title: 'Lose Weight & Burn Fat', 
                  desc: 'Mild calorie deficit (-500 kcal/day) for sustainable fat loss.',
                  badge: '-500 kcal'
                },
                { 
                  id: 'maintain', 
                  title: 'Maintain Weight & Stay Fit', 
                  desc: 'Energy balance matching your exact daily expenditure.',
                  badge: 'Balanced TDEE'
                },
                { 
                  id: 'gain', 
                  title: 'Gain Weight & Build Muscle', 
                  desc: 'Controlled surplus (+400 kcal/day) for muscle hypertrophy.',
                  badge: '+400 kcal'
                },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id as any)}
                  className={`p-5 rounded-2xl border flex items-center justify-between transition-all ${
                    goal === g.id
                      ? 'border-[#E85B48] bg-[#E85B48]/15 text-white ring-1 ring-[#E85B48]'
                      : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <div className="text-left">
                    <h4 className="font-bold text-base text-white mb-1">{g.title}</h4>
                    <p className="text-xs text-gray-400">{g.desc}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                    goal === g.id ? 'bg-[#E85B48] text-white border-[#E85B48]' : 'bg-white/5 text-gray-400 border-white/10'
                  }`}>
                    {g.badge}
                  </span>
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-10 flex justify-between">
              <button 
                onClick={() => setCurrentStep(2)}
                className="bg-white/5 hover:bg-white/10 text-gray-300 px-6 py-3.5 rounded-xl transition-all text-sm font-semibold"
              >
                Back
              </button>
              <button 
                onClick={handleNextStep}
                className="bg-gradient-to-r from-[#E85B48] to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold px-10 py-3.5 rounded-xl transition-all shadow-xl shadow-[#E85B48]/30 flex items-center gap-2"
              >
                Get Started
                <Sparkles size={18} />
              </button>
            </div>

          </div>
        )}

        {/* STEP 4: HEALTH METRICS DASHBOARD */}
        {currentStep === 4 && (
          <div className="space-y-8 animate-fadeIn">
            {/* Overview Card */}
            <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/10">
                <div>
                  <span className="text-xs text-[#E85B48] font-bold uppercase tracking-wider bg-[#E85B48]/10 px-3 py-1 rounded-full border border-[#E85B48]/20">
                    Live Personalized Analysis
                  </span>
                  <h2 className="text-3xl font-extrabold text-white mt-3">
                    Health Metrics for {name}
                  </h2>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1">
                    {age} yrs • {gender.toUpperCase()} • {finalHeightCm} cm • {finalWeightKg} kg • Goal: <span className="text-[#E85B48] font-bold capitalize">{goal} Weight</span>
                  </p>
                </div>

                <button 
                  onClick={() => setCurrentStep(1)}
                  className="bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <RefreshCw size={14} />
                  Update Stats
                </button>
              </div>

              {/* Grid of Key Calculations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                
                {/* BMI Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 relative overflow-hidden">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">BMI</span>
                    <Scale size={20} className="text-[#E85B48]" />
                  </div>
                  <div className="text-3xl font-extrabold text-white mb-2">{bmi}</div>
                  <div className={`text-xs font-semibold px-2.5 py-1 rounded-md inline-block border ${bmiInfo.bg} ${bmiInfo.color} ${bmiInfo.border}`}>
                    {bmiInfo.label}
                  </div>
                </div>

                {/* BMR Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">BMR</span>
                    <Flame size={20} className="text-[#E85B48]" />
                  </div>
                  <div className="text-3xl font-extrabold text-white mb-1">{bmr} <span className="text-sm font-normal text-gray-500">kcal/day</span></div>
                  <p className="text-[11px] text-gray-400">Calories burned at rest</p>
                </div>

                {/* TDEE Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">TDEE</span>
                    <Activity size={20} className="text-[#E85B48]" />
                  </div>
                  <div className="text-3xl font-extrabold text-white mb-1">{tdee} <span className="text-sm font-normal text-gray-500">kcal/day</span></div>
                  <p className="text-[11px] text-gray-400">Total daily burn with activity</p>
                </div>

                {/* Calorie Target Card */}
                <div className="bg-[#E85B48]/15 border border-[#E85B48]/30 rounded-2xl p-5 relative">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs text-[#E85B48] font-bold uppercase tracking-wider">Target Calories</span>
                    <Target size={20} className="text-[#E85B48]" />
                  </div>
                  <div className="text-3xl font-extrabold text-white mb-1">{calorieTarget} <span className="text-sm font-normal text-gray-400">kcal/day</span></div>
                  <p className="text-[11px] text-gray-300 font-medium">Personalized for your goal</p>
                </div>

              </div>
            </div>

            {/* Hydration & Macros Split Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Hydration */}
              <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-blue-400 font-bold text-xs uppercase tracking-wider mb-4">
                    <Droplets size={18} />
                    Hydration Goal
                  </div>
                  <h3 className="text-2xl font-extrabold mb-2">{waterLiters} Liters / day</h3>
                  <p className="text-gray-400 text-xs leading-relaxed">
                    Based on your weight of {finalWeightKg} kg, staying hydrated enhances metabolism and muscle recovery.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-gray-400">Recommended Glasses</span>
                  <span className="font-bold text-white text-sm">{Math.round(Number(waterLiters) * 4)} Glasses (250ml)</span>
                </div>
              </div>

              {/* Macro Split */}
              <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <HeartPulse size={18} />
                    Daily Macro Breakdown
                  </div>
                  <span className="text-xs text-gray-400">Target: {calorieTarget} kcal</span>
                </div>

                <div className="space-y-4">
                  {/* Protein */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-300">Protein (30%)</span>
                      <span className="text-white font-bold">{proteinGrams}g</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full w-[30%]"></div>
                    </div>
                  </div>

                  {/* Fats */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-300">Fats (25%)</span>
                      <span className="text-white font-bold">{fatGrams}g</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full w-[25%]"></div>
                    </div>
                  </div>

                  {/* Carbs */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-gray-300">Carbohydrates (45%)</span>
                      <span className="text-white font-bold">{carbGrams}g</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#E85B48] h-full w-[45%]"></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="flex justify-center pt-4">
              <button 
                onClick={() => {
                  const data: HealthData = {
                    name, age, gender, heightUnit, heightCm, heightFt, heightIn,
                    weightUnit, weightKg, weightLbs, activityLevel, goal
                  };
                  if (onSaveMetrics) onSaveMetrics(data);
                  if (onCompleteOnboarding) onCompleteOnboarding(data);
                  else onBackToHome();
                }}
                className="bg-[#E85B48] hover:bg-orange-600 text-white font-bold px-10 py-4 rounded-xl transition-all shadow-xl shadow-[#E85B48]/30 flex items-center gap-3 cursor-pointer"
              >
                Save & Continue to FitLife
                <Check size={20} />
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
