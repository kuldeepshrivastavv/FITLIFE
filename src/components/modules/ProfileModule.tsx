import React, { useState } from 'react';
import { 
  User, Activity, ShieldCheck, Flame, Scale, Ruler, Target, Zap, 
  Sparkles, Check, RefreshCw, TrendingUp, Info 
} from 'lucide-react';
import { HealthData } from '../HealthMetricsPage';

interface ProfileModuleProps {
  healthData: HealthData;
  onUpdateHealthData: (data: HealthData) => void;
}

export default function ProfileModule({ healthData, onUpdateHealthData }: ProfileModuleProps) {
  const [formData, setFormData] = useState<HealthData>({ ...healthData });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Unit conversion helpers
  const getFinalHeightCm = (data: HealthData): number => {
    if (data.heightUnit === 'cm') return data.heightCm || 0;
    const totalInches = ((data.heightFt || 0) * 12) + (data.heightIn || 0);
    return Math.round(totalInches * 2.54);
  };

  const getFinalWeightKg = (data: HealthData): number => {
    if (data.weightUnit === 'kg') return data.weightKg || 0;
    return Math.round((data.weightLbs || 0) * 0.453592);
  };

  const finalHeightCm = getFinalHeightCm(formData);
  const finalWeightKg = getFinalWeightKg(formData);
  const hasMetrics = finalHeightCm > 0 && finalWeightKg > 0 && formData.age > 0;

  // Real-time BMR Calculation (Mifflin-St Jeor)
  let bmr = 0;
  let tdee = 0;
  let bmi = 0;
  let bmiCategory = { label: 'Not Set', color: 'text-gray-400' };

  if (hasMetrics) {
    bmr = Math.round(10 * finalWeightKg + 6.25 * finalHeightCm - 5 * formData.age);
    if (formData.gender === 'male') bmr += 5;
    else if (formData.gender === 'female') bmr -= 161;
    else bmr -= 78;

    const multipliers = { light: 1.25, moderate: 1.45, very_active: 1.7, extra_active: 1.9 };
    tdee = Math.round(bmr * multipliers[formData.activityLevel]);

    const heightM = finalHeightCm / 100;
    bmi = Number((finalWeightKg / (heightM * heightM)).toFixed(1));

    if (bmi < 18.5) bmiCategory = { label: 'Underweight', color: 'text-blue-400' };
    else if (bmi >= 25 && bmi < 29.9) bmiCategory = { label: 'Overweight', color: 'text-amber-400' };
    else if (bmi >= 30) bmiCategory = { label: 'Obese', color: 'text-red-400' };
    else bmiCategory = { label: 'Normal', color: 'text-emerald-400' };
  }

  let targetCalories = tdee;
  if (hasMetrics) {
    if (formData.goal === 'lose') targetCalories = Math.round(tdee - 500);
    else if (formData.goal === 'gain') targetCalories = Math.round(tdee + 400);
  }

  const targetProteinGrams = targetCalories > 0 ? Math.round((targetCalories * 0.30) / 4) : 0;
  const targetCarbsGrams = targetCalories > 0 ? Math.round((targetCalories * 0.45) / 4) : 0;
  const targetFatGrams = targetCalories > 0 ? Math.round((targetCalories * 0.25) / 9) : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHealthData(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-4 animate-fadeIn max-w-3xl mx-auto font-sans text-white pb-6">

      {/* Main 2-Column Compact Layout Form */}
      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: PERSONAL DETAILS, MEASUREMENTS & GOAL */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          
          {/* Card 1: Personal Details */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <User size={14} className="text-[#E85B48]" /> Personal Details
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 text-white text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-[#E85B48]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 mb-1">Age</label>
                <input 
                  type="number" 
                  value={formData.age || ''} 
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) || 0 })}
                  min="10" 
                  max="100"
                  placeholder="e.g. 25"
                  required
                  className="w-full bg-white/5 border border-white/10 text-white text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-[#E85B48]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-1">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'male', label: 'Male' },
                  { id: 'female', label: 'Female' },
                  { id: 'other', label: 'Other' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: g.id as any })}
                    className={`py-1.5 rounded-xl text-xs font-bold border ${
                      formData.gender === g.id 
                        ? 'bg-[#E85B48] border-[#E85B48] text-white shadow-md'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Height & Weight */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Ruler size={14} className="text-cyan-400" /> Body Measurements
            </h3>

            <div className="grid grid-cols-2 gap-3">
              
              {/* Height */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-1.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-gray-400">Height</span>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, heightUnit: formData.heightUnit === 'cm' ? 'ft' : 'cm' })}
                    className="text-[#E85B48] font-bold uppercase"
                  >
                    {formData.heightUnit} ⇄
                  </button>
                </div>
                {formData.heightUnit === 'cm' ? (
                  <input 
                    type="number" 
                    value={formData.heightCm || ''}
                    onChange={(e) => setFormData({ ...formData, heightCm: Number(e.target.value) })}
                    placeholder="e.g. 175"
                    className="w-full bg-transparent text-white text-sm font-black text-center focus:outline-none"
                  />
                ) : (
                  <div className="flex gap-1">
                    <input type="number" value={formData.heightFt || ''} onChange={(e) => setFormData({ ...formData, heightFt: Number(e.target.value) })} className="w-1/2 bg-transparent text-white text-xs font-black text-center focus:outline-none" placeholder="Ft" />
                    <input type="number" value={formData.heightIn || ''} onChange={(e) => setFormData({ ...formData, heightIn: Number(e.target.value) })} className="w-1/2 bg-transparent text-white text-xs font-black text-center focus:outline-none" placeholder="In" />
                  </div>
                )}
              </div>

              {/* Weight */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-1.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-gray-400">Weight</span>
                  <button 
                    type="button"
                    onClick={() => setFormData({ ...formData, weightUnit: formData.weightUnit === 'kg' ? 'lbs' : 'kg' })}
                    className="text-amber-400 font-bold uppercase"
                  >
                    {formData.weightUnit} ⇄
                  </button>
                </div>
                {formData.weightUnit === 'kg' ? (
                  <input 
                    type="number" 
                    value={formData.weightKg || ''}
                    onChange={(e) => setFormData({ ...formData, weightKg: Number(e.target.value) })}
                    placeholder="e.g. 70"
                    className="w-full bg-transparent text-white text-sm font-black text-center focus:outline-none"
                  />
                ) : (
                  <input 
                    type="number" 
                    value={formData.weightLbs || ''}
                    onChange={(e) => setFormData({ ...formData, weightLbs: Number(e.target.value) })}
                    placeholder="e.g. 154"
                    className="w-full bg-transparent text-white text-sm font-black text-center focus:outline-none"
                  />
                )}
              </div>

            </div>
          </div>

          {/* Card 3: Fitness Goal */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Target size={14} className="text-emerald-400" /> Primary Fitness Goal
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'lose', label: '📉 Lose Weight' },
                { id: 'maintain', label: '⚖️ Maintain' },
                { id: 'gain', label: '📈 Gain Muscle' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, goal: g.id as any })}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                    formData.goal === g.id 
                      ? 'bg-[#E85B48] border-[#E85B48] text-white shadow-md'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: ACTIVITY LEVEL, MACROS & SAVE BUTTON */}
        {/* ========================================================================= */}
        <div className="space-y-4">
          
          {/* Card 1: Activity Level */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Activity size={14} className="text-amber-400" /> Activity Level
            </h3>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'light', title: 'Lightly Active', desc: '1-2 workouts/wk' },
                { id: 'moderate', title: 'Moderately Active', desc: '3-4 workouts/wk' },
                { id: 'very_active', title: 'Very Active', desc: '5-6 workouts/wk' },
                { id: 'extra_active', title: 'Extra Active', desc: 'Daily Athlete' },
              ].map((act) => {
                const isSelected = formData.activityLevel === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, activityLevel: act.id as any })}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#E85B48] border-[#E85B48] text-white font-bold shadow-md'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs block font-bold">{act.title}</span>
                    <span className={`text-[10px] block ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>{act.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Recommended Macro Distribution */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/10 pb-2">
              <TrendingUp size={14} className="text-[#E85B48]" /> Recommended Daily Macros
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/5 border border-white/10 rounded-xl p-2">
                <span className="text-[9px] text-emerald-400 font-bold block">PROTEIN</span>
                <span className="text-base font-black text-white">{targetProteinGrams}g</span>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-2">
                <span className="text-[9px] text-cyan-400 font-bold block">CARBS</span>
                <span className="text-base font-black text-white">{targetCarbsGrams}g</span>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-2">
                <span className="text-[9px] text-amber-400 font-bold block">FATS</span>
                <span className="text-base font-black text-white">{targetFatGrams}g</span>
              </div>
            </div>

            {/* BMI Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[10px] text-gray-400">
                <span>BMI Range Visualizer</span>
                <span className={bmiCategory.color}>{bmiCategory.label} ({bmi})</span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex">
                <div className="bg-blue-400 h-full w-[25%]"></div>
                <div className="bg-emerald-400 h-full w-[35%]"></div>
                <div className="bg-amber-400 h-full w-[20%]"></div>
                <div className="bg-red-400 h-full w-[20%]"></div>
              </div>
            </div>
          </div>

          {/* Save Action Button */}
          <div className="space-y-2">
            {savedSuccess && (
              <div className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                <Check size={16} /> Saved & Recalculated Across App!
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-[#E85B48] to-amber-500 hover:opacity-95 text-white font-extrabold py-3 rounded-xl text-xs transition-all shadow-lg shadow-[#E85B48]/25 flex items-center justify-center gap-2"
            >
              <RefreshCw size={14} /> Save & Recalculate All Stats
            </button>
          </div>

        </div>

      </form>

    </div>
  );
}
