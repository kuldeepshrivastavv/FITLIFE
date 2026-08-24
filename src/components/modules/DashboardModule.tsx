import React, { useState, useEffect } from 'react';
import { 
  Footprints, Flame, Droplets, Target, Activity as ActivityIcon, 
  TrendingUp, Award, Plus, Sparkles, Zap, ShieldCheck, Heart, RefreshCw 
} from 'lucide-react';
import { HealthData } from '../HealthMetricsPage';
import { 
  checkHealthConnectAvailability, 
  requestStepPermission, 
  readTodaySteps 
} from '../../services/healthConnect';
import { auth } from '../../services/firebase';
import { getUserHealthProfile, saveUserHealthProfile } from '../../services/firestore';

interface DashboardModuleProps {
  healthData: HealthData;
  onNavigateTab: (tab: 'profile' | 'dashboard' | 'meals' | 'workouts') => void;
}

export default function DashboardModule({ healthData, onNavigateTab }: DashboardModuleProps) {
  const [waterMl, setWaterMl] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('fitlife_water_ml');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const waterGoalMl = 3000; // 3.0L Target
  const [todaySteps, setTodaySteps] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('fitlife_today_steps');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [isSyncingSteps, setIsSyncingSteps] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.currentUser?.uid) return;
    getUserHealthProfile(auth.currentUser.uid).then(profile => {
      if (profile) {
        if (typeof profile.waterIntakeMl === 'number') setWaterMl(profile.waterIntakeMl);
        if (typeof profile.stepsToday === 'number') setTodaySteps(profile.stepsToday);
      }
    });
  }, []);

  const handleSyncSteps = async () => {
    setIsSyncingSteps(true);
    setSyncNotice(null);

    try {
      const availability = await checkHealthConnectAvailability();

      if (!availability.available) {
        const msg = availability.reason || 'Step sync is available in the Android app.';
        setSyncNotice('Step sync is available in the Android app.');
        alert(msg);
        return;
      }

      const granted = await requestStepPermission();
      if (!granted) {
        setSyncNotice('Health Connect step permission was denied or cancelled.');
        alert('Health Connect step permission was denied or cancelled.');
        return;
      }

      const result = await readTodaySteps();
      if (result.success) {
        setTodaySteps(result.steps);
        try { localStorage.setItem('fitlife_today_steps', String(result.steps)); } catch (e) {}
        if (auth.currentUser?.uid) {
          await saveUserHealthProfile(auth.currentUser.uid, { stepsToday: result.steps });
        }
        setSyncNotice(`Synced ${result.steps.toLocaleString()} steps from Health Connect!`);
      } else {
        const errMsg = result.error || 'Failed to read steps from Health Connect.';
        setSyncNotice(errMsg);
        alert(errMsg);
      }
    } catch (err: any) {
      console.error('Error syncing steps:', err);
      setSyncNotice('Failed to sync steps with Health Connect.');
    } finally {
      setIsSyncingSteps(false);
    }
  };

  // Health metric calculations
  const getFinalHeightCm = (data: HealthData): number => {
    if (data.heightUnit === 'cm') return data.heightCm || 0;
    const totalInches = ((data.heightFt || 0) * 12) + (data.heightIn || 0);
    return Math.round(totalInches * 2.54);
  };

  const getFinalWeightKg = (data: HealthData): number => {
    if (data.weightUnit === 'kg') return data.weightKg || 0;
    return Math.round((data.weightLbs || 0) * 0.453592);
  };

  const finalHeightCm = getFinalHeightCm(healthData);
  const finalWeightKg = getFinalWeightKg(healthData);
  const hasMetrics = finalHeightCm > 0 && finalWeightKg > 0 && healthData.age > 0;

  // BMR (Mifflin-St Jeor)
  let bmr = 0;
  let tdee = 0;
  let bmi = 0;
  let bmiCategory = { label: 'Set Profile Metrics', color: 'text-gray-400', hex: '#666' };

  if (hasMetrics) {
    bmr = Math.round(10 * finalWeightKg + 6.25 * finalHeightCm - 5 * healthData.age);
    if (healthData.gender === 'male') bmr += 5;
    else if (healthData.gender === 'female') bmr -= 161;
    else bmr -= 78;

    const multipliers = { light: 1.25, moderate: 1.45, very_active: 1.7, extra_active: 1.9 };
    tdee = Math.round(bmr * multipliers[healthData.activityLevel || 'moderate']);

    const heightM = finalHeightCm / 100;
    bmi = Number((finalWeightKg / (heightM * heightM)).toFixed(1));

    if (bmi < 18.5) bmiCategory = { label: 'Underweight', color: 'text-[#00b0ff]', hex: '#00b0ff' };
    else if (bmi >= 25 && bmi < 29.9) bmiCategory = { label: 'Overweight', color: 'text-amber-400', hex: '#ffc107' };
    else if (bmi >= 30 && bmi < 39.9) bmiCategory = { label: 'Obese', color: 'text-orange-400', hex: '#ff6d00' };
    else if (bmi >= 40) bmiCategory = { label: 'Severely Obese', color: 'text-red-500', hex: '#ff1744' };
    else bmiCategory = { label: 'Normal Weight', color: 'text-emerald-400', hex: '#00e676' };
  }

  // Precise Target Arc Angle in SVG coordinates (-180deg to 0deg)
  const getBmiPolarAngle = (val: number): number => {
    if (!hasMetrics || val <= 0) return -90;
    if (val < 18.5) {
      const pct = Math.max(0, (val - 14) / (18.5 - 14));
      return -179 + pct * 34;
    } else if (val < 25) {
      const pct = (val - 18.5) / (25 - 18.5);
      return -143 + pct * 34;
    } else if (val < 30) {
      const pct = (val - 25) / (30 - 25);
      return -107 + pct * 34;
    } else if (val < 40) {
      const pct = (val - 30) / (40 - 30);
      return -71 + pct * 34;
    } else {
      const pct = Math.min(1, (val - 40) / (45 - 40));
      return -35 + pct * 34;
    }
  };

  const needleRotationDeg = getBmiPolarAngle(bmi) + 90;

  let targetCalories = tdee;
  if (hasMetrics) {
    if (healthData.goal === 'lose') targetCalories = Math.round(tdee - 500);
    else if (healthData.goal === 'gain') targetCalories = Math.round(tdee + 400);
  }

  const targetProteinGrams = targetCalories > 0 ? Math.round((targetCalories * 0.30) / 4) : 0;
  const targetCarbsGrams = targetCalories > 0 ? Math.round((targetCalories * 0.45) / 4) : 0;
  const targetFatGrams = targetCalories > 0 ? Math.round((targetCalories * 0.25) / 9) : 0;

  const addWater = (amount: number) => {
    setWaterMl(prev => {
      const next = Math.min(5000, prev + amount);
      try { localStorage.setItem('fitlife_water_ml', String(next)); } catch (e) {}
      if (auth.currentUser?.uid) {
        saveUserHealthProfile(auth.currentUser.uid, { waterIntakeMl: next }).catch(() => {});
      }
      return next;
    });
  };

  // Helper to generate perfectly circular SVG arc wedge paths
  const createArcPath = (startAngleDeg: number, endAngleDeg: number, innerR: number, outerR: number, cx = 100, cy = 100) => {
    const startRad = (startAngleDeg * Math.PI) / 180;
    const endRad = (endAngleDeg * Math.PI) / 180;

    const x1_out = cx + outerR * Math.cos(startRad);
    const y1_out = cy + outerR * Math.sin(startRad);
    const x2_out = cx + outerR * Math.cos(endRad);
    const y2_out = cy + outerR * Math.sin(endRad);

    const x1_in = cx + innerR * Math.cos(endRad);
    const y1_in = cy + innerR * Math.sin(endRad);
    const x2_in = cx + innerR * Math.cos(startRad);
    const y2_in = cy + innerR * Math.sin(startRad);

    return `M ${x1_out.toFixed(2)} ${y1_out.toFixed(2)} A ${outerR} ${outerR} 0 0 1 ${x2_out.toFixed(2)} ${y2_out.toFixed(2)} L ${x1_in.toFixed(2)} ${y1_in.toFixed(2)} A ${innerR} ${innerR} 0 0 0 ${x2_in.toFixed(2)} ${y2_in.toFixed(2)} Z`;
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto font-sans text-white pb-12">
      
      {/* ========================================================================= */}
      {/* DASHBOARD METRICS GRID */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ROW 1 CARD 1: ACTIVITY / STEPS WIDGET */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4 hover:border-orange-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                <Footprints size={20} />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-white">Daily Steps Activity</h4>
                <span className="text-xs text-gray-400 block">Real-time Step Tracker</span>
              </div>
            </div>

            <button
              onClick={handleSyncSteps}
              disabled={isSyncingSteps}
              className="bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/30 text-xs font-extrabold px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Sync steps from Android Health Connect"
            >
              <RefreshCw size={13} className={isSyncingSteps ? 'animate-spin' : ''} />
              <span>{isSyncingSteps ? 'Syncing...' : 'Sync Steps'}</span>
            </button>
          </div>

          {/* Sync Status Notice */}
          {syncNotice && (
            <div className="text-[11px] bg-orange-500/10 border border-orange-500/20 text-orange-300 px-3 py-1.5 rounded-xl font-medium flex items-center justify-between animate-fadeIn">
              <span>{syncNotice}</span>
            </div>
          )}

          {/* Dot-Matrix Timeline Bar Graph */}
          {todaySteps > 0 ? (
            <div className="h-24 flex items-end gap-2 justify-between py-2 bg-black/20 rounded-2xl px-4">
              {[
                [2, 5], [3, 6], [4, 8], [2, 5], [7, 10], 
                [3, 8], [6, 10], [4, 7], [2, 6], [5, 9]
              ].map((col, i) => (
                <div key={i} className="flex-1 flex flex-col gap-1 items-center justify-end h-full">
                  <div className="w-3 h-3.5 bg-orange-500 rounded-xs opacity-90"></div>
                  <div className="w-3 h-3.5 bg-orange-500 rounded-xs opacity-75"></div>
                  {col.length > 2 && <div className="w-3 h-3.5 bg-orange-500 rounded-xs opacity-50"></div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-24 flex items-center justify-center bg-black/20 rounded-2xl px-4 text-center">
              <span className="text-xs text-gray-500 font-semibold">No steps recorded today. Tap "Sync Steps" to sync from Health Connect.</span>
            </div>
          )}

          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-3xl font-black text-white tracking-tight">{todaySteps.toLocaleString()}</div>
              <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                <span>👣</span> Steps Walked Today (Goal: 10,000)
              </span>
            </div>
            <span className="text-xs text-emerald-400 font-extrabold">
              {Math.round((todaySteps / 10000) * 100)}% Goal
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ROW 1 CARD 2: BODY MASS INDEX SPEEDOMETER METER (FLAWLESS 1:1 REPLICA) */}
        {/* ========================================================================= */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition-all text-center relative overflow-hidden">
          <div className="flex items-center justify-between text-left">
            <h4 className="font-extrabold text-xs sm:text-sm text-white tracking-wider uppercase">BODY MASS INDEX METER</h4>
            <span className={`text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full border bg-white/5 ${bmiCategory.color}`}>
              {bmiCategory.label}
            </span>
          </div>

          {/* FLAWLESS MATHEMATICAL SVG GAUGE METER */}
          <div className="relative py-2 flex flex-col items-center justify-center">
            
            <div className="relative w-full max-w-[280px] sm:w-80 h-48 flex items-center justify-center">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 200 120">
                
                {/* --- 5 COLORED PIE WEDGES WITH CRISP WHITE BORDERS --- */}
                {/* 1. Underweight Arc (Cyan #00b0ff) */}
                <path d={createArcPath(-179, -145, 54, 96)} fill="#00b0ff" stroke="#ffffff" strokeWidth="1.5" />
                
                {/* 2. Normal Arc (Vibrant Green #00e676) */}
                <path d={createArcPath(-143, -109, 54, 96)} fill="#00e676" stroke="#ffffff" strokeWidth="1.5" />
                
                {/* 3. Overweight Arc (Amber Yellow #ffc107) */}
                <path d={createArcPath(-107, -73, 54, 96)} fill="#ffc107" stroke="#ffffff" strokeWidth="1.5" />
                
                {/* 4. Obese Arc (Orange #ff6d00) */}
                <path d={createArcPath(-71, -37, 54, 96)} fill="#ff6d00" stroke="#ffffff" strokeWidth="1.5" />
                
                {/* 5. Severely Obese Arc (Vibrant Red #ff1744) */}
                <path d={createArcPath(-35, -1, 54, 96)} fill="#ff1744" stroke="#ffffff" strokeWidth="1.5" />

                {/* --- PERFECTLY ALIGNED EMBEDDED TEXT LABELS --- */}
                {/* 1. Underweight Text */}
                <g transform="rotate(-72, 100, 100)">
                  <text x="100" y="24" fill="#ffffff" fontSize="4.2" fontWeight="900" textAnchor="middle">UNDERWEIGHT</text>
                  <text x="100" y="30" fill="#ffffff" fontSize="4" fontWeight="800" textAnchor="middle">&lt; 18.5</text>
                </g>

                {/* 2. Normal Text */}
                <g transform="rotate(-36, 100, 100)">
                  <text x="100" y="24" fill="#ffffff" fontSize="4.8" fontWeight="900" textAnchor="middle">NORMAL</text>
                  <text x="100" y="30" fill="#ffffff" fontSize="4.2" fontWeight="800" textAnchor="middle">18.5 – 24.9</text>
                </g>

                {/* 3. Overweight Text */}
                <g transform="rotate(0, 100, 100)">
                  <text x="100" y="24" fill="#ffffff" fontSize="4.5" fontWeight="900" textAnchor="middle">OVERWEIGHT</text>
                  <text x="100" y="30" fill="#ffffff" fontSize="4.2" fontWeight="800" textAnchor="middle">25.0 – 29.9</text>
                </g>

                {/* 4. Obese Text */}
                <g transform="rotate(36, 100, 100)">
                  <text x="100" y="24" fill="#ffffff" fontSize="4.5" fontWeight="900" textAnchor="middle">OBESE</text>
                  <text x="100" y="30" fill="#ffffff" fontSize="4.2" fontWeight="800" textAnchor="middle">30.0 – 39.9</text>
                </g>

                {/* 5. Severely Obese Text */}
                <g transform="rotate(72, 100, 100)">
                  <text x="100" y="24" fill="#ffffff" fontSize="4" fontWeight="900" textAnchor="middle">SEVERELY OBESE</text>
                  <text x="100" y="30" fill="#ffffff" fontSize="3.8" fontWeight="800" textAnchor="middle">≥ 40.0</text>
                </g>

                {/* Inner Semi-Circle Hollow Background Arc */}
                <path d="M 45 100 A 55 55 0 0 1 155 100 Z" fill="#14141c" />

                {/* --- ACCURATE NEEDLE POINTER & PIVOT RING (POINTS EXACTLY INTO ACTIVE BMI WEDGE) --- */}
                <g style={{ transform: `rotate(${needleRotationDeg}deg)`, transformOrigin: '100px 100px', transition: 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                  {/* Tapered Pointer Needle pointing straight UP initially */}
                  <polygon points="96,100 98,24 100,12 102,24 104,100" fill="#1b1b22" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="100" cy="100" r="11" fill="#ffffff" />
                  <circle cx="100" cy="100" r="7.5" fill="#1b1b22" />
                  <circle cx="100" cy="100" r="3" fill="#ffffff" />
                </g>
              </svg>
            </div>

            {/* Score Text */}
            <div className="-mt-1">
              <span className="text-2xl sm:text-3xl font-black text-white">{bmi}</span>
              <span className="text-[10px] sm:text-xs text-gray-400 block font-semibold">BMI Score ({bmiCategory.label})</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center sm:justify-between gap-1 sm:gap-2 text-[8px] sm:text-[9px] text-gray-400 font-bold border-t border-white/10 pt-3">
            <span className="text-[#00b0ff]">&lt;18.5 Underweight</span>
            <span className="text-[#00e676]">18.5-24.9 Normal</span>
            <span className="text-[#ffc107]">25-29.9 Overweight</span>
            <span className="text-[#ff6d00]">30-39.9 Obese</span>
            <span className="text-[#ff1744]">&ge;40 Severely Obese</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ROW 1 CARD 3: HYDRATION & WATER INTAKE TRACKER */}
        {/* ========================================================================= */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Droplets size={20} />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-white">Daily Hydration</h4>
                <span className="text-xs text-gray-400 block">Water Intake Tracker</span>
              </div>
            </div>
            <span className="text-xs font-black text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
              {(waterMl / 1000).toFixed(1)}L / {(waterGoalMl / 1000).toFixed(1)}L
            </span>
          </div>

          {/* Liquid Level Visualizer */}
          <div className="relative h-20 bg-black/30 border border-cyan-500/20 rounded-2xl overflow-hidden flex items-end p-2">
            <div 
              className="w-full bg-gradient-to-t from-cyan-600 to-blue-400 rounded-xl transition-all duration-500 flex items-center justify-center"
              style={{ height: `${Math.min(100, Math.round((waterMl / waterGoalMl) * 100))}%` }}
            >
              <span className="text-xs font-black text-white drop-shadow">
                {Math.round((waterMl / waterGoalMl) * 100)}% Hydrated
              </span>
            </div>
          </div>

          {/* Quick Add Buttons */}
          <div className="flex gap-3">
            <button 
              onClick={() => addWater(250)}
              className="flex-1 bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-cyan-300 font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1"
            >
              <Plus size={14} /> +250 ml Glass
            </button>

            <button 
              onClick={() => addWater(500)}
              className="flex-1 bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-cyan-300 font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1"
            >
              <Plus size={14} /> +500 ml Bottle
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* ROW 2 CARDS: BMR, TDEE & TARGET CALORIE / MACRO BUDGET */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 1. BMR REST BURN CARD */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Flame size={18} />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">BMR Rest Burn</h4>
                <span className="text-[10px] text-gray-400 block">Basal Metabolic Rate</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-3xl font-black text-purple-400">{bmr} <span className="text-sm font-bold text-gray-400">kcal/day</span></div>
            <p className="text-xs text-gray-400">Calories burned at complete rest to maintain vital organs</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-xs text-gray-300 space-y-1">
            <div className="flex justify-between">
              <span>Resting Heart Rate</span>
              <strong className="text-gray-400">-- (No Sensor)</strong>
            </div>
            <div className="flex justify-between">
              <span>Profile Status</span>
              <strong className="text-purple-400">{hasMetrics ? 'Calculated' : 'Setup Profile'}</strong>
            </div>
          </div>
        </div>

        {/* 2. TDEE ACTIVE BURN CARD */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Zap size={18} />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">TDEE Total Burn</h4>
                <span className="text-[10px] text-gray-400 block">Total Daily Energy Expenditure</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-3xl font-black text-amber-400">{tdee} <span className="text-sm font-bold text-gray-400">kcal/day</span></div>
            <p className="text-xs text-gray-400">Total daily burn with physical activity ({healthData.activityLevel || 'moderate'})</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-xs text-gray-300 space-y-1">
            <div className="flex justify-between">
              <span>Activity Level</span>
              <strong className="text-amber-400 capitalize">{healthData.activityLevel ? healthData.activityLevel.replace('_', ' ') : 'Moderate'}</strong>
            </div>
            <div className="flex justify-between">
              <span>Active Exercise Burn</span>
              <strong className="text-white">+{Math.round(tdee - bmr)} kcal</strong>
            </div>
          </div>
        </div>

        {/* 3. DAILY TARGET CALORIE & MACRO BUDGET */}
        <div className="bg-[#14141c]/90 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4 hover:border-[#E85B48]/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#E85B48]/20 text-[#E85B48] flex items-center justify-center">
                <Target size={18} />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">Daily Calorie Target</h4>
                <span className="text-[10px] text-gray-400 block">Goal: {healthData.goal ? healthData.goal.toUpperCase() : 'MAINTAIN'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-3xl font-black text-[#E85B48]">{targetCalories} <span className="text-sm font-bold text-gray-400">kcal/day</span></div>
            <p className="text-xs text-gray-400">Target calorie budget tailored to your goal</p>
          </div>

          {/* Macro Split Targets */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-white/5 border border-white/10 rounded-xl p-2">
              <span className="text-[9px] text-emerald-400 font-bold block">PROTEIN</span>
              <strong className="text-white font-extrabold">{targetProteinGrams}g</strong>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-2">
              <span className="text-[9px] text-cyan-400 font-bold block">CARBS</span>
              <strong className="text-white font-extrabold">{targetCarbsGrams}g</strong>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-2">
              <span className="text-[9px] text-amber-400 font-bold block">FATS</span>
              <strong className="text-white font-extrabold">{targetFatGrams}g</strong>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
