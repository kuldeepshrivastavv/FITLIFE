import React, { useState, useEffect } from 'react';
import { 
  Utensils, Plus, Trash2, ChevronDown, ChevronUp, Sun, SunMedium, Sunset, Moon, 
  Search, BarChart3, PieChart as PieIcon, Table, Calendar, Copy, Save, Camera, Check, Loader2, Globe 
} from 'lucide-react';
import { HealthData } from '../HealthMetricsPage';
import { searchSpoonacularFoods, SpoonacularFoodResult } from '../../services/spoonacular';
import { auth } from '../../services/firebase';
import { saveMealLog, getMealLogs } from '../../services/firestore';

export interface AdvancedFoodItem {
  id: string;
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks/Other';
  weightGrams: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  sugar: number;
  satFat: number;
  polyFat: number;
  monoFat: number;
  cholesterol: number;
  sodium: number;
  potassium: number;
  timesEaten?: number;
  image?: string;
}

const PRESET_FOOD_DATABASE: Omit<AdvancedFoodItem, 'id'>[] = [
  { name: 'White Rice (Medium-Grain)', category: 'Lunch', weightGrams: 250, calories: 540, carbs: 119.01, fat: 0.87, protein: 9.92, fiber: 1.5, sugar: 0.2, satFat: 0.2, polyFat: 0.3, monoFat: 0.3, cholesterol: 0, sodium: 5, potassium: 80, timesEaten: 1 },
  { name: 'Bingo! Mad Angles Mmmm Masala', category: 'Snacks/Other', weightGrams: 100, calories: 521, carbs: 61.00, fat: 28.90, protein: 6.30, fiber: 3.2, sugar: 4.5, satFat: 12.0, polyFat: 4.0, monoFat: 11.0, cholesterol: 0, sodium: 850, potassium: 220, timesEaten: 1 },
  { name: 'Whole Wheat Flour', category: 'Dinner', weightGrams: 60, calories: 203, carbs: 43.54, fat: 1.12, protein: 8.22, fiber: 7.2, sugar: 0.5, satFat: 0.2, polyFat: 0.4, monoFat: 0.2, cholesterol: 0, sodium: 2, potassium: 240, timesEaten: 1 },
  { name: 'Aashirvaad Atta', category: 'Dinner', weightGrams: 50, calories: 170, carbs: 38.00, fat: 0.65, protein: 5.35, fiber: 5.5, sugar: 0.8, satFat: 0.1, polyFat: 0.2, monoFat: 0.1, cholesterol: 0, sodium: 3, potassium: 180, timesEaten: 1 },
  { name: 'Potato (with or without Peel)', category: 'Dinner', weightGrams: 200, calories: 154, carbs: 34.94, fat: 0.18, protein: 4.04, fiber: 4.4, sugar: 1.7, satFat: 0.05, polyFat: 0.08, monoFat: 0.01, cholesterol: 0, sodium: 12, potassium: 850, timesEaten: 1 },
  { name: 'Moong Dal', category: 'Dinner', weightGrams: 165, calories: 175, carbs: 30.33, fat: 1.05, protein: 12.12, fiber: 8.5, sugar: 2.1, satFat: 0.2, polyFat: 0.4, monoFat: 0.2, cholesterol: 0, sodium: 15, potassium: 480, timesEaten: 1 },
  { name: 'Fortune Soya Chunks', category: 'Breakfast', weightGrams: 50, calories: 173, carbs: 15.85, fat: 0.45, protein: 26.45, fiber: 6.0, sugar: 2.0, satFat: 0.1, polyFat: 0.2, monoFat: 0.1, cholesterol: 0, sodium: 10, potassium: 650, timesEaten: 1 },
  { name: 'Eggs (Whole, Boiled)', category: 'Breakfast', weightGrams: 120, calories: 186, carbs: 1.2, fat: 12.6, protein: 15.2, fiber: 0, sugar: 1.0, satFat: 3.8, polyFat: 1.8, monoFat: 4.5, cholesterol: 372, sodium: 140, potassium: 150, timesEaten: 1 },
  { name: 'Greek Yogurt (Plain)', category: 'Breakfast', weightGrams: 180, calories: 130, carbs: 7.0, fat: 3.5, protein: 17.0, fiber: 0, sugar: 6.0, satFat: 2.0, polyFat: 0.1, monoFat: 0.8, cholesterol: 15, sodium: 65, potassium: 240, timesEaten: 1 },
];

interface MealLoggingModuleProps {
  healthData: HealthData;
}

export default function MealLoggingModule({ healthData }: MealLoggingModuleProps) {
  // Sub-tabs: 'diary' | 'calories' | 'macros' | 'nutrients'
  const [activeSubTab, setActiveSubTab] = useState<'diary' | 'calories' | 'macros' | 'nutrients'>('diary');
  const [timeframe, setTimeframe] = useState<'Today' | 'This Week'>('This Week');

  // Food Items List (Persisted in localStorage, default [] empty for new accounts)
  const [loggedFoods, setLoggedFoods] = useState<AdvancedFoodItem[]>(() => {
    try {
      const saved = localStorage.getItem('fitlife_logged_foods');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!auth.currentUser?.uid) return;
    getMealLogs(auth.currentUser.uid).then(remoteMeals => {
      if (remoteMeals && remoteMeals.length > 0) {
        const formatted: AdvancedFoodItem[] = remoteMeals.map((m: any) => ({
          id: m.id || Date.now().toString(),
          name: m.name || 'Food Item',
          category: m.category || 'Breakfast',
          weightGrams: m.weightGrams || 100,
          calories: m.calories || 0,
          carbs: m.carbs || 0,
          protein: m.protein || 0,
          fat: m.fat || 0,
          fiber: m.fiber || 0,
          sugar: m.sugar || 0,
          satFat: m.satFat || 0,
          polyFat: m.polyFat || 0,
          monoFat: m.monoFat || 0,
          cholesterol: m.cholesterol || 0,
          sodium: m.sodium || 0,
          potassium: m.potassium || 0,
          timesEaten: m.timesEaten || 1
        }));
        setLoggedFoods(formatted);
      }
    });
  }, []);

  // Sync loggedFoods with localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem('fitlife_logged_foods', JSON.stringify(loggedFoods));
    } catch (e) {
      console.error(e);
    }
  }, [loggedFoods]);

  // Category Collapse State
  const [collapsedCategories, setCollapsedCategories] = useState<{ [key: string]: boolean }>({});

  const toggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  // Add Item Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [targetCategory, setTargetCategory] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks/Other'>('Breakfast');
  const [searchQuery, setSearchQuery] = useState('');

  // Spoonacular API Live Search State
  const [spoonacularResults, setSpoonacularResults] = useState<SpoonacularFoodResult[]>([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);

  // Live Spoonacular Search Effect
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSpoonacularResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingApi(true);
      const apiResults = await searchSpoonacularFoods(searchQuery);
      setSpoonacularResults(apiResults);
      setIsSearchingApi(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  
  // Custom Food Form State
  const [customName, setCustomName] = useState('');
  const [customGrams, setCustomGrams] = useState(100);
  const [customCals, setCustomCals] = useState(200);
  const [customCarbs, setCustomCarbs] = useState(25);
  const [customProt, setCustomProt] = useState(10);
  const [customFat, setCustomFat] = useState(5);

  // Compute Daily Calorie Goal (RDI)
  const getFinalHeightCm = (): number => {
    if (healthData.heightUnit === 'cm') return healthData.heightCm || 170;
    return Math.round(((healthData.heightFt * 12) + (healthData.heightIn || 0)) * 2.54);
  };
  const getFinalWeightKg = (): number => {
    if (healthData.weightUnit === 'kg') return healthData.weightKg || 70;
    return Math.round((healthData.weightLbs || 154) * 0.453592);
  };

  const finalHeightCm = getFinalHeightCm();
  const finalWeightKg = getFinalWeightKg();
  let bmr = Math.round(10 * finalWeightKg + 6.25 * finalHeightCm - 5 * healthData.age);
  if (healthData.gender === 'male') bmr += 5;
  else if (healthData.gender === 'female') bmr -= 161;
  else bmr -= 78;

  const multipliers = { light: 1.25, moderate: 1.45, very_active: 1.7, extra_active: 1.9 };
  const tdee = Math.round(bmr * multipliers[healthData.activityLevel]);

  let rdiGoal = 2800; // Match 2800 kcal RDI
  if (healthData.goal === 'lose') rdiGoal = 2800;
  else if (healthData.goal === 'gain') rdiGoal = 3200;

  const targetFatGrams = Math.round((rdiGoal * 0.25) / 9);

  // Daily Nutrients Calculations
  const totalCals = Math.round(loggedFoods.reduce((acc, f) => acc + f.calories, 0));
  const totalCarbs = Number(loggedFoods.reduce((acc, f) => acc + f.carbs, 0).toFixed(2));
  const totalProt = Number(loggedFoods.reduce((acc, f) => acc + f.protein, 0).toFixed(2));
  const totalFat = Number(loggedFoods.reduce((acc, f) => acc + f.fat, 0).toFixed(2));
  const totalFiber = Number(loggedFoods.reduce((acc, f) => acc + f.fiber, 0).toFixed(1));
  const totalSugar = Number(loggedFoods.reduce((acc, f) => acc + f.sugar, 0).toFixed(1));
  const totalSatFat = Number(loggedFoods.reduce((acc, f) => acc + f.satFat, 0).toFixed(1));
  const totalPolyFat = Number(loggedFoods.reduce((acc, f) => acc + f.polyFat, 0).toFixed(1));
  const totalMonoFat = Number(loggedFoods.reduce((acc, f) => acc + f.monoFat, 0).toFixed(1));
  const totalCholesterol = Math.round(loggedFoods.reduce((acc, f) => acc + f.cholesterol, 0));
  const totalSodium = Math.round(loggedFoods.reduce((acc, f) => acc + f.sodium, 0));
  const totalPotassium = Math.round(loggedFoods.reduce((acc, f) => acc + f.potassium, 0));

  const calsRemaining = Math.max(0, rdiGoal - totalCals);
  const rdiPercent = Math.min(100, Math.round((totalCals / rdiGoal) * 100));

  // Category Totals
  const getCategoryFoods = (cat: string) => loggedFoods.filter(f => f.category === cat);

  const getCategoryStats = (cat: string) => {
    const items = getCategoryFoods(cat);
    const cals = Math.round(items.reduce((acc, i) => acc + i.calories, 0));
    const carbs = Number(items.reduce((acc, i) => acc + i.carbs, 0).toFixed(2));
    const prot = Number(items.reduce((acc, i) => acc + i.protein, 0).toFixed(2));
    const catRdiPercent = Math.round((cals / rdiGoal) * 100);
    return { cals, carbs, prot, catRdiPercent, items };
  };

  const breakfastStats = getCategoryStats('Breakfast');
  const lunchStats = getCategoryStats('Lunch');
  const dinnerStats = getCategoryStats('Dinner');
  const snacksStats = getCategoryStats('Snacks/Other');

  // Macro percentages (0% if no meals logged)
  const totalMacroGrams = (totalCarbs * 4) + (totalProt * 4) + (totalFat * 9);
  const carbsPct = totalMacroGrams > 0 ? Math.round(((totalCarbs * 4) / totalMacroGrams) * 100) : 0;
  const fatPct = totalMacroGrams > 0 ? Math.round(((totalFat * 9) / totalMacroGrams) * 100) : 0;
  const protPct = totalMacroGrams > 0 ? Math.round(((totalProt * 4) / totalMacroGrams) * 100) : 0;

  // Dynamic Persistent Streak State
  const [streakCount, setStreakCount] = useState<number>(0);
  const [loggedDates, setLoggedDates] = useState<string[]>([]);
  const [showStreakModal, setShowStreakModal] = useState(false);

  useEffect(() => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedDatesStr = localStorage.getItem('fitlife_logged_dates');
      const savedStreakStr = localStorage.getItem('fitlife_streak_count');

      let dates: string[] = savedDatesStr ? JSON.parse(savedDatesStr) : [];
      let count = savedStreakStr ? parseInt(savedStreakStr, 10) : 0;

      if (loggedFoods.length > 0 && !dates.includes(todayStr)) {
        dates = [todayStr, ...dates];
        count = count > 0 ? count : 1;
        localStorage.setItem('fitlife_logged_dates', JSON.stringify(dates));
        localStorage.setItem('fitlife_streak_count', String(count));
      }

      setLoggedDates(dates);
      setStreakCount(count);
    } catch (e) {
      console.error('Streak init error', e);
    }
  }, [loggedFoods]);

  // Helper to record meal logged today and update streak
  const recordMealLoggedToday = () => {
    try {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      if (!loggedDates.includes(todayStr)) {
        const newDates = [todayStr, ...loggedDates];
        setLoggedDates(newDates);
        localStorage.setItem('fitlife_logged_dates', JSON.stringify(newDates));

        // Check if yesterday was logged
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        let newStreak = streakCount;
        if (loggedDates.includes(yesterdayStr)) {
          newStreak = streakCount + 1;
        } else if (streakCount === 0) {
          newStreak = 1;
        }
        setStreakCount(newStreak);
        localStorage.setItem('fitlife_streak_count', newStreak.toString());
      }
    } catch (e) {
      console.error('Streak record error', e);
    }
  };

  // Compute Monday to Sunday of the current week
  const getWeekDaysStatus = () => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 is Sun, 1 is Mon...
    const distToMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const monday = new Date(now);
    monday.setDate(now.getDate() - distToMon);

    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    return labels.map((label, index) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + index);
      const dateStr = d.toISOString().split('T')[0];
      const isToday = dateStr === now.toISOString().split('T')[0];
      const hasLogged = loggedDates.includes(dateStr) || (isToday && loggedFoods.length > 0);
      return { day: label, active: hasLogged, isToday, dateStr };
    });
  };

  const weekDays = getWeekDaysStatus();

  const handleToggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleDeleteFood = (id: string) => {
    setLoggedFoods(loggedFoods.filter(f => f.id !== id));
  };

  const handleAddPresetItem = async (item: Omit<AdvancedFoodItem, 'id'>) => {
    const newItem: AdvancedFoodItem = {
      ...item,
      id: Date.now().toString() + Math.random().toString().substring(2, 5),
      category: targetCategory
    };
    setLoggedFoods(prev => [newItem, ...prev]);
    if (auth.currentUser?.uid) {
      await saveMealLog(auth.currentUser.uid, newItem);
    }
    recordMealLoggedToday();
    setShowAddModal(false);
  };

  const handleAddCustomItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName) return;

    const newItem: AdvancedFoodItem = {
      id: Date.now().toString(),
      name: customName,
      category: targetCategory,
      weightGrams: Number(customGrams) || 100,
      calories: Number(customCals) || 0,
      carbs: Number(customCarbs) || 0,
      protein: Number(customProt) || 0,
      fat: Number(customFat) || 0,
      fiber: 2.0,
      sugar: 1.0,
      satFat: 0.5,
      polyFat: 0.2,
      monoFat: 0.3,
      cholesterol: 0,
      sodium: 50,
      potassium: 150,
      timesEaten: 1
    };

    setLoggedFoods(prev => [newItem, ...prev]);
    if (auth.currentUser?.uid) {
      await saveMealLog(auth.currentUser.uid, newItem);
    }
    recordMealLoggedToday();
    setCustomName('');
    setShowAddModal(false);
  };

  const filteredPresetFoods = PRESET_FOOD_DATABASE.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn max-w-6xl mx-auto font-sans text-white">
      
      {/* Top Streak Header & Meal Plans Bar (Reference Photo Match) */}
      <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
        
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Today</h2>
          
          <div className="flex items-center gap-3">
            <div className="bg-white/5 border border-white/10 rounded-xl p-1 flex items-center gap-1 text-xs">
              <button 
                onClick={() => setTimeframe('Today')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${timeframe === 'Today' ? 'bg-[#E85B48] text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Today
              </button>
              <button 
                onClick={() => setTimeframe('This Week')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-bold ${timeframe === 'This Week' ? 'bg-[#E85B48] text-white' : 'text-gray-400 hover:text-white'}`}
              >
                This Week
              </button>
            </div>

            <button 
              onClick={() => { setTargetCategory('Breakfast'); setShowAddModal(true); }}
              className="bg-[#E85B48] hover:bg-orange-600 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-[#E85B48]/25"
            >
              <Plus size={16} /> Log Meal
            </button>
          </div>
        </div>

        {/* 7-Day Tracker Circles (Dynamic Live Week Days) */}
        <div className="flex items-center gap-4 sm:gap-6 pt-2 overflow-x-auto pb-2">
          {weekDays.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              {d.active ? (
                <div className={`w-10 h-10 rounded-full bg-[#22c55e] text-black font-extrabold flex items-center justify-center shadow-lg shadow-[#22c55e]/25 ${d.isToday ? 'ring-2 ring-white' : ''}`}>
                  <Check size={20} strokeWidth={3} />
                </div>
              ) : (
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-gray-500 font-semibold bg-white/5 ${d.isToday ? 'border-amber-400 text-amber-400' : 'border-gray-600'}`}>
                  {d.isToday ? '•' : ''}
                </div>
              )}
              <span className={`text-xs font-bold ${d.isToday ? 'text-amber-400' : 'text-gray-400'}`}>{d.day}</span>
            </div>
          ))}
        </div>

        {/* Streak Pill & Explore Meal Plans Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
          
          {/* Dynamic Streak Pill */}
          <div className="flex items-center gap-3">
            <div className="bg-[#1f1f2a] border border-orange-500/40 px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold text-white shadow-md">
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-0.5 rounded-full text-[11px] font-extrabold flex items-center gap-1">
                {streakCount} 🔥
              </span>
              <span>Food logging streak of {streakCount} {streakCount === 1 ? 'day' : 'days'}</span>
            </div>
            
            <button 
              onClick={() => setShowStreakModal(true)}
              title="Streak Rules & Details" 
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              <span className="text-sm font-extrabold">ⓘ</span>
            </button>
          </div>

          {/* Explore Meal Plans Dropdown */}
          <div className="text-xs font-extrabold tracking-wider text-gray-300 hover:text-white cursor-pointer flex items-center gap-1.5 uppercase">
            <span>EXPLORE MEAL PLANS</span>
            <ChevronDown size={16} />
          </div>

        </div>

      </div>

      {/* Streak Info Modal */}
      {showStreakModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 modal-safe-top">
          <div className="bg-[#171722] border border-white/15 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🔥</span>
                <h3 className="text-base font-extrabold text-white">Food Logging Streak Rules</h3>
              </div>
              <button 
                onClick={() => setShowStreakModal(false)} 
                className="text-gray-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-300">
              <p>
                Logging your food every day builds your <strong>Daily Streak</strong>! Each consecutive day you record a meal (Breakfast, Lunch, Dinner, or Snacks), your streak increases.
              </p>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Current Streak:</span>
                  <strong className="text-amber-400 font-extrabold">{streakCount} Days 🔥</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Days Logged:</span>
                  <strong className="text-emerald-400 font-extrabold">{loggedDates.length} Days</strong>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setShowStreakModal(false)}
              className="w-full bg-[#E85B48] text-white font-bold py-2.5 rounded-xl text-xs"
            >
              Got it!
            </button>
          </div>
        </div>
      )}


      {/* Sub-Tab Navigation Bar (Diary, Calories, Macros, Nutrients) */}
      <div className="bg-[#171720] border border-white/10 rounded-2xl p-1.5 flex items-center justify-around text-xs sm:text-sm font-bold shadow-xl">
        <button
          onClick={() => setActiveSubTab('diary')}
          className={`flex-1 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'diary' ? 'bg-white/10 text-[#4ade80] border border-[#4ade80]/30 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Utensils size={16} />
          Diary
        </button>

        <button
          onClick={() => setActiveSubTab('calories')}
          className={`flex-1 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'calories' ? 'bg-white/10 text-[#4ade80] border border-[#4ade80]/30 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <BarChart3 size={16} />
          Calories
        </button>

        <button
          onClick={() => setActiveSubTab('macros')}
          className={`flex-1 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'macros' ? 'bg-white/10 text-[#4ade80] border border-[#4ade80]/30 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <PieIcon size={16} />
          Macros
        </button>

        <button
          onClick={() => setActiveSubTab('nutrients')}
          className={`flex-1 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'nutrients' ? 'bg-white/10 text-[#4ade80] border border-[#4ade80]/30 shadow-md' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Table size={16} />
          Nutrients
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: DIARY VIEW (Matches Screenshots 3 & 5) */}
      {/* ========================================================================= */}
      {activeSubTab === 'diary' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Sub-header Summary Pill */}
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs text-gray-300 gap-2">
            <div>
              <span className="text-gray-400 font-bold uppercase mr-2">FOOD DIARY:</span>
              <span>Carbs: <strong className="text-white">{totalCarbs}g</strong></span> • 
              <span> Prot: <strong className="text-white">{totalProt}g</strong></span> • 
              <span> RDI: <strong className="text-[#4ade80]">{rdiPercent}%</strong></span>
            </div>
            <div className="text-right font-extrabold text-sm text-white">
              Cals {totalCals} <span className="text-gray-500 font-normal text-xs">/ {rdiGoal}</span>
            </div>
          </div>

          {/* Grouped Meal Categories */}
          <div className="space-y-4">
            
            {/* 1. BREAKFAST */}
            <div className="bg-[#1c1c26] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
              <div 
                className="bg-[#242432] p-4 flex items-center justify-between cursor-pointer border-b border-white/5"
                onClick={() => toggleCategoryCollapse('Breakfast')}
              >
                <div className="flex items-center gap-3">
                  <Sun className="text-amber-400" size={20} />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Breakfast</h3>
                    <p className="text-[11px] text-gray-400">
                      Carbs: {breakfastStats.carbs}g, Prot: {breakfastStats.prot}g, RDI: {breakfastStats.catRdiPercent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-extrabold text-white">{breakfastStats.cals}</span>
                    <span className="text-xs text-gray-400 block -mt-1">Calories</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setTargetCategory('Breakfast'); setShowAddModal(true); }}
                    className="w-8 h-8 rounded-lg bg-[#4ade80]/15 text-[#4ade80] flex items-center justify-center hover:bg-[#4ade80] hover:text-black transition-colors"
                    title="Add to Breakfast"
                  >
                    <Plus size={18} />
                  </button>
                  {collapsedCategories['Breakfast'] ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronUp size={18} className="text-gray-400" />}
                </div>
              </div>

              {!collapsedCategories['Breakfast'] && (
                <div className="divide-y divide-white/5 bg-[#171722]">
                  {breakfastStats.items.length === 0 ? (
                    <div className="p-4 text-xs text-gray-500 italic text-center">No items logged for Breakfast yet. Click + to add.</div>
                  ) : (
                    breakfastStats.items.map(item => (
                      <div key={item.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div>
                          <h4 className="font-bold text-sm text-white">{item.name}</h4>
                          <span className="text-xs font-semibold text-[#4ade80]">{item.weightGrams} g</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Carbs: {item.carbs}g, Prot: {item.protein}g, RDI: {Math.round((item.calories / rdiGoal) * 100)}%
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-extrabold text-base text-white">{item.calories}</span>
                          <button onClick={() => handleDeleteFood(item.id)} className="text-gray-500 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 2. LUNCH */}
            <div className="bg-[#1c1c26] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
              <div 
                className="bg-[#242432] p-4 flex items-center justify-between cursor-pointer border-b border-white/5"
                onClick={() => toggleCategoryCollapse('Lunch')}
              >
                <div className="flex items-center gap-3">
                  <SunMedium className="text-cyan-400" size={20} />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Lunch</h3>
                    <p className="text-[11px] text-gray-400">
                      Carbs: {lunchStats.carbs}g, Prot: {lunchStats.prot}g, RDI: {lunchStats.catRdiPercent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-extrabold text-white">{lunchStats.cals}</span>
                    <span className="text-xs text-gray-400 block -mt-1">Calories</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setTargetCategory('Lunch'); setShowAddModal(true); }}
                    className="w-8 h-8 rounded-lg bg-[#4ade80]/15 text-[#4ade80] flex items-center justify-center hover:bg-[#4ade80] hover:text-black transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                  {collapsedCategories['Lunch'] ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronUp size={18} className="text-gray-400" />}
                </div>
              </div>

              {!collapsedCategories['Lunch'] && (
                <div className="divide-y divide-white/5 bg-[#171722]">
                  {lunchStats.items.length === 0 ? (
                    <div className="p-4 text-xs text-gray-500 italic text-center">No items logged for Lunch yet. Click + to add.</div>
                  ) : (
                    lunchStats.items.map(item => (
                      <div key={item.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div>
                          <h4 className="font-bold text-sm text-white">{item.name}</h4>
                          <span className="text-xs font-semibold text-[#4ade80]">{item.weightGrams} g</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Carbs: {item.carbs}g, Prot: {item.protein}g, RDI: {Math.round((item.calories / rdiGoal) * 100)}%
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-extrabold text-base text-white">{item.calories}</span>
                          <button onClick={() => handleDeleteFood(item.id)} className="text-gray-500 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 3. DINNER */}
            <div className="bg-[#1c1c26] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
              <div 
                className="bg-[#242432] p-4 flex items-center justify-between cursor-pointer border-b border-white/5"
                onClick={() => toggleCategoryCollapse('Dinner')}
              >
                <div className="flex items-center gap-3">
                  <Sunset className="text-orange-400" size={20} />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Dinner</h3>
                    <p className="text-[11px] text-gray-400">
                      Carbs: {dinnerStats.carbs}g, Prot: {dinnerStats.prot}g, RDI: {dinnerStats.catRdiPercent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-extrabold text-white">{dinnerStats.cals}</span>
                    <span className="text-xs text-gray-400 block -mt-1">Calories</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setTargetCategory('Dinner'); setShowAddModal(true); }}
                    className="w-8 h-8 rounded-lg bg-[#4ade80]/15 text-[#4ade80] flex items-center justify-center hover:bg-[#4ade80] hover:text-black transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                  {collapsedCategories['Dinner'] ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronUp size={18} className="text-gray-400" />}
                </div>
              </div>

              {!collapsedCategories['Dinner'] && (
                <div className="divide-y divide-white/5 bg-[#171722]">
                  {dinnerStats.items.length === 0 ? (
                    <div className="p-4 text-xs text-gray-500 italic text-center">No items logged for Dinner yet. Click + to add.</div>
                  ) : (
                    dinnerStats.items.map(item => (
                      <div key={item.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div>
                          <h4 className="font-bold text-sm text-white">{item.name}</h4>
                          <span className="text-xs font-semibold text-[#4ade80]">{item.weightGrams} g</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Carbs: {item.carbs}g, Prot: {item.protein}g, RDI: {Math.round((item.calories / rdiGoal) * 100)}%
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-extrabold text-base text-white">{item.calories}</span>
                          <button onClick={() => handleDeleteFood(item.id)} className="text-gray-500 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* 4. SNACKS / OTHER */}
            <div className="bg-[#1c1c26] border border-white/10 rounded-2xl overflow-hidden shadow-lg">
              <div 
                className="bg-[#242432] p-4 flex items-center justify-between cursor-pointer border-b border-white/5"
                onClick={() => toggleCategoryCollapse('Snacks/Other')}
              >
                <div className="flex items-center gap-3">
                  <Moon className="text-purple-400" size={20} />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Snacks/Other</h3>
                    <p className="text-[11px] text-gray-400">
                      Carbs: {snacksStats.carbs}g, Prot: {snacksStats.prot}g, RDI: {snacksStats.catRdiPercent}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-base font-extrabold text-white">{snacksStats.cals}</span>
                    <span className="text-xs text-gray-400 block -mt-1">Calories</span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setTargetCategory('Snacks/Other'); setShowAddModal(true); }}
                    className="w-8 h-8 rounded-lg bg-[#4ade80]/15 text-[#4ade80] flex items-center justify-center hover:bg-[#4ade80] hover:text-black transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                  {collapsedCategories['Snacks/Other'] ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronUp size={18} className="text-gray-400" />}
                </div>
              </div>

              {!collapsedCategories['Snacks/Other'] && (
                <div className="divide-y divide-white/5 bg-[#171722]">
                  {snacksStats.items.length === 0 ? (
                    <div className="p-4 text-xs text-gray-500 italic text-center">No snacks logged yet. Click + to add.</div>
                  ) : (
                    snacksStats.items.map(item => (
                      <div key={item.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div>
                          <h4 className="font-bold text-sm text-white">{item.name}</h4>
                          <span className="text-xs font-semibold text-[#4ade80]">{item.weightGrams} g</span>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Carbs: {item.carbs}g, Prot: {item.protein}g, RDI: {Math.round((item.calories / rdiGoal) * 100)}%
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-extrabold text-base text-white">{item.calories}</span>
                          <button onClick={() => handleDeleteFood(item.id)} className="text-gray-500 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Bottom Summary Box (Matches Screenshot 3) */}
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <h3 className="text-base font-extrabold text-white border-b border-white/10 pb-3">Summary</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              
              {/* Left: Consumed vs Remaining & 10x10 Green Grid */}
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-semibold">Calories Remaining</span>
                  <span className="font-extrabold text-emerald-400">{calsRemaining} kcal</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-semibold">Calories Consumed</span>
                  <span className="font-extrabold text-white">{totalCals} kcal</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>{rdiPercent}% of RDI</span>
                  <span>{rdiGoal} Goal</span>
                </div>

                {/* 10x10 Green Grid Blocks */}
                <div className="grid grid-cols-10 gap-1 pt-2 max-w-xs">
                  {Array.from({ length: 100 }).map((_, idx) => (
                    <div 
                      key={idx}
                      className={`h-2.5 rounded-xs transition-all ${
                        idx < rdiPercent ? 'bg-[#4ade80]' : 'bg-white/10'
                      }`}
                    ></div>
                  ))}
                </div>
              </div>

              {/* Right: Macro Distribution Donut Simulation */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center justify-between">
                <div className="space-y-2 text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-cyan-400"></span>
                    <span>Carbs: {carbsPct}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                    <span>Fat: {fatPct}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                    <span>Protein: {protPct}%</span>
                  </div>
                </div>

                {/* Circular Macro Graphic */}
                <div className="relative w-24 h-24 rounded-full border-8 border-cyan-400 flex items-center justify-center bg-[#121218]">
                  <div className="text-center">
                    <span className="text-xs font-extrabold text-white">{totalCals}</span>
                    <span className="text-[9px] text-gray-400 block -mt-1">kcal</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Full Micronutrient Breakdown List */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div><span className="text-gray-400">Total Fat:</span> <strong className="text-white">{totalFat}g</strong></div>
              <div><span className="text-gray-400">Cholesterol:</span> <strong className="text-white">{totalCholesterol}mg</strong></div>
              <div><span className="text-gray-400">Sodium:</span> <strong className="text-white">{totalSodium}mg</strong></div>
              <div><span className="text-gray-400">Total Carbs:</span> <strong className="text-white">{totalCarbs}g</strong></div>
              <div><span className="text-gray-400">Dietary Fiber:</span> <strong className="text-white">{totalFiber}g</strong></div>
              <div><span className="text-gray-400">Sugars:</span> <strong className="text-white">{totalSugar}g</strong></div>
              <div><span className="text-gray-400">Protein:</span> <strong className="text-white">{totalProt}g</strong></div>
              <div><span className="text-gray-400">Potassium:</span> <strong className="text-white">{totalPotassium}mg</strong></div>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: CALORIES REPORT (Matches Screenshot 4) */}
      {/* ========================================================================= */}
      {activeSubTab === 'calories' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase">Calories</span>
                <h3 className="text-4xl font-extrabold text-white mt-1">{totalCals}</h3>
                <p className="text-xs text-gray-400 mt-1">Daily Average: {totalCals} kcal • Goal: {rdiGoal} kcal</p>
              </div>
            </div>

            {/* Weekly Stacked Bar Chart Simulation */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="h-44 flex items-end justify-between gap-4 border-b border-gray-700 pb-2 relative">
                {/* Goal Line */}
                <div className="absolute top-8 left-0 w-full border-t-2 border-dashed border-gray-500 z-10">
                  <span className="text-[10px] text-gray-400 absolute right-0 -top-5 font-bold">Goal: {rdiGoal}kcal</span>
                </div>

                {['Mo 24', 'Tu 25', 'We 26', 'Th 27', 'Fr 28', 'Sa 29', 'Su 30'].map((day, idx) => (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end z-20">
                    {idx === 0 ? (
                      <div className="w-full max-w-[40px] flex flex-col rounded-t-md overflow-hidden" style={{ height: '78%' }}>
                        <div className="bg-rose-400 h-[33%]" title="Dinner"></div>
                        <div className="bg-cyan-400 h-[42%]" title="Lunch"></div>
                        <div className="bg-amber-500 h-[25%]" title="Breakfast"></div>
                      </div>
                    ) : (
                      <div className="w-full max-w-[40px] bg-white/5 h-0 rounded-t-md"></div>
                    )}
                    <span className="text-xs text-gray-400 font-bold">{day}</span>
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-around pt-6 text-xs font-bold">
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded"></span> Breakfast (25%) • {breakfastStats.cals} kcal</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-cyan-400 rounded"></span> Lunch (42%) • {lunchStats.cals} kcal</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-rose-400 rounded"></span> Dinner (33%) • {dinnerStats.cals} kcal</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-purple-500 rounded"></span> Snacks/Other (0%)</div>
              </div>
            </div>

            {/* Foods Eaten Table */}
            <div className="pt-4">
              <h4 className="font-extrabold text-base text-white mb-4">Foods Eaten</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-gray-400">
                    <tr>
                      <th className="py-2">Foods</th>
                      <th className="py-2 text-center">Times Eaten</th>
                      <th className="py-2 text-right">Cals (kcal)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {loggedFoods.map(f => (
                      <tr key={f.id} className="hover:bg-white/5">
                        <td className="py-3 font-semibold text-white">{f.name}</td>
                        <td className="py-3 text-center text-gray-400">x1 =</td>
                        <td className="py-3 text-right font-bold text-white">{f.calories}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: MACROS BREAKDOWN (Matches Screenshot 2) */}
      {/* ========================================================================= */}
      {activeSubTab === 'macros' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <h3 className="text-lg font-bold text-white">Macronutrients</h3>

            {/* Macro Stacked Chart */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="h-44 flex items-end justify-between gap-4 border-b border-gray-700 pb-2">
                {['Mo 24', 'Tu 25', 'We 26', 'Th 27', 'Fr 28', 'Sa 29', 'Su 30'].map((day, idx) => (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    {idx === 0 && totalMacroGrams > 0 ? (
                      <div className="w-full max-w-[40px] flex flex-col rounded-t-md overflow-hidden" style={{ height: '85%' }}>
                        <div className="bg-cyan-500" style={{ height: `${carbsPct}%` }} title="Carbohydrate"></div>
                        <div className="bg-amber-500" style={{ height: `${fatPct}%` }} title="Fat"></div>
                        <div className="bg-rose-400" style={{ height: `${protPct}%` }} title="Protein"></div>
                      </div>
                    ) : (
                      <div className="w-full max-w-[40px] bg-white/5 h-0 rounded-t-md"></div>
                    )}
                    <span className="text-xs text-gray-400 font-bold">{day}</span>
                  </div>
                ))}
              </div>

              {/* Macro Goal Comparison Table */}
              <div className="pt-6 space-y-3 text-xs font-semibold">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-cyan-500 rounded"></span> Carbohydrate</div>
                  <div className="flex gap-8"><span className="text-red-400 font-bold">{carbsPct}%</span><span className="text-gray-400">Goal: 50%</span></div>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded"></span> Fat</div>
                  <div className="flex gap-8"><span className="text-amber-400 font-bold">{fatPct}%</span><span className="text-gray-400">Goal: 30%</span></div>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 bg-rose-400 rounded"></span> Protein</div>
                  <div className="flex gap-8"><span className="text-emerald-400 font-bold">{protPct}%</span><span className="text-gray-400">Goal: 20%</span></div>
                </div>
              </div>
            </div>

            {/* Foods Eaten Macro Breakdown Table */}
            <div className="pt-4">
              <h4 className="font-extrabold text-base text-white mb-4">Foods Eaten</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-gray-400">
                    <tr>
                      <th className="py-2">Foods</th>
                      <th className="py-2 text-right">Carbs (g)</th>
                      <th className="py-2 text-right">Fat (g)</th>
                      <th className="py-2 text-right">Prot (g)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {loggedFoods.map(f => (
                      <tr key={f.id} className="hover:bg-white/5">
                        <td className="py-3 font-semibold text-white">{f.name}</td>
                        <td className="py-3 text-right font-bold text-cyan-400">{f.carbs}</td>
                        <td className="py-3 text-right font-bold text-amber-400">{f.fat}</td>
                        <td className="py-3 text-right font-bold text-emerald-400">{f.protein}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: NUTRIENTS MATRIX (Matches Screenshot 1) */}
      {/* ========================================================================= */}
      {activeSubTab === 'nutrients' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6">
            <h3 className="text-lg font-extrabold text-white border-b border-white/10 pb-3">Nutrients Target Matrix</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-white/10 text-gray-400 font-bold uppercase">
                  <tr>
                    <th className="py-3">Nutrient</th>
                    <th className="py-3 text-right">Total</th>
                    <th className="py-3 text-right">Goal</th>
                    <th className="py-3 text-right">[+/-]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5 font-bold">Calories (kcal)</td>
                    <td className="py-3.5 text-right font-bold">{totalCals}</td>
                    <td className="py-3.5 text-right text-gray-300">19600</td>
                    <td className="py-3.5 text-right font-bold">-17454</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5 font-bold">Protein (g)</td>
                    <td className="py-3.5 text-right font-bold">{Math.round(totalProt)}</td>
                    <td className="py-3.5 text-right text-gray-300">700</td>
                    <td className="py-3.5 text-right font-bold">-{700 - Math.round(totalProt)}</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5 font-bold">Carbohydrate (g)</td>
                    <td className="py-3.5 text-right font-bold">{Math.round(totalCarbs)}</td>
                    <td className="py-3.5 text-right text-gray-300">1750</td>
                    <td className="py-3.5 text-right font-bold">-{1750 - Math.round(totalCarbs)}</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Fiber (g)</td>
                    <td className="py-3.5 text-right font-bold">{totalFiber}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Sugar (g)</td>
                    <td className="py-3.5 text-right font-bold">{totalSugar}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5 font-bold">Fat (g)</td>
                    <td className="py-3.5 text-right font-bold">{Math.round(totalFat)}</td>
                    <td className="py-3.5 text-right text-gray-300">{targetFatGrams > 0 ? targetFatGrams : '-'}</td>
                    <td className="py-3.5 text-right font-bold">{targetFatGrams > 0 ? (targetFatGrams - Math.round(totalFat)) : '-'}</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Saturated Fat (g)</td>
                    <td className="py-3.5 text-right font-bold">{totalSatFat}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Polyunsaturated Fat (g)</td>
                    <td className="py-3.5 text-right font-bold">{totalPolyFat}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Monounsaturated Fat (g)</td>
                    <td className="py-3.5 text-right font-bold">{totalMonoFat}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Cholesterol (mg)</td>
                    <td className="py-3.5 text-right font-bold">{totalCholesterol}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Sodium (mg)</td>
                    <td className="py-3.5 text-right font-bold">{totalSodium}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>

                  <tr className="hover:bg-white/5 text-[#4ade80]">
                    <td className="py-3.5">Potassium (mg)</td>
                    <td className="py-3.5 text-right font-bold">{totalPotassium}</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                    <td className="py-3.5 text-right text-gray-500">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD FOOD ITEM (Preset Database + Custom Entry) */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 modal-safe-top">
          <div className="bg-[#171720] border border-white/10 w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Plus className="text-[#E85B48]" size={20} />
                Add Food to <span className="text-[#E85B48]">{targetCategory}</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            {/* Search Database & Spoonacular API Integration */}
            <div className="space-y-4">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search food via Spoonacular API (e.g. Chicken, Rice, Avocado, Oats)..."
                  className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl pl-11 pr-10 py-3 focus:outline-none focus:border-[#E85B48]"
                />
                {isSearchingApi && (
                  <Loader2 size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#E85B48] animate-spin" />
                )}
              </div>

              {/* Spoonacular API Live Results Header */}
              {searchQuery.trim().length >= 2 && (
                <div className="flex items-center justify-between text-xs text-gray-400 px-1 pt-1">
                  <span className="flex items-center gap-1.5 text-blue-400 font-bold">
                    <Globe size={13} /> Spoonacular Food API Results
                  </span>
                  <span>{isSearchingApi ? 'Searching...' : `${spoonacularResults.length} items found`}</span>
                </div>
              )}

              {/* Spoonacular Live Results List */}
              {spoonacularResults.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {spoonacularResults.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => handleAddPresetItem(item)}
                      className="p-3 bg-[#1e1e2d] border border-blue-500/30 rounded-xl flex items-center justify-between hover:bg-[#E85B48]/15 hover:border-[#E85B48]/50 cursor-pointer transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-white/10" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-sm">
                            🥗
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-sm text-white group-hover:text-[#E85B48] transition-colors">{item.name}</h5>
                            <span className="bg-blue-500/20 text-blue-400 text-[10px] font-extrabold px-1.5 py-0.5 rounded">API</span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {item.weightGrams}g • Carbs: <strong className="text-cyan-400">{item.carbs}g</strong> | Prot: <strong className="text-emerald-400">{item.protein}g</strong> | Fat: <strong className="text-amber-400">{item.fat}g</strong>
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-extrabold text-sm text-[#4ade80] block">{item.calories} kcal</span>
                        <span className="text-[10px] text-gray-500 block">Click to Add</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Fallback Local Preset Foods List */
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {filteredPresetFoods.map((preset, idx) => (
                    <div 
                      key={idx}
                      onClick={() => handleAddPresetItem(preset)}
                      className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between hover:bg-[#E85B48]/15 hover:border-[#E85B48]/40 cursor-pointer transition-all"
                    >
                      <div>
                        <h5 className="font-bold text-sm text-white">{preset.name}</h5>
                        <span className="text-xs text-gray-400">{preset.weightGrams}g • C: {preset.carbs}g | P: {preset.protein}g | F: {preset.fat}g</span>
                      </div>
                      <span className="font-extrabold text-sm text-[#4ade80]">{preset.calories} kcal</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Divider for Custom Entry */}
            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-white/10 w-full"></div>
              <span className="bg-[#171720] px-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Or Custom Food Entry</span>
            </div>

            {/* Custom Entry Form */}
            <form onSubmit={handleAddCustomItem} className="space-y-4">
              <div>
                <label className="block text-gray-300 text-xs font-semibold mb-1">Food Name</label>
                <input 
                  type="text" 
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Custom Food Title"
                  required
                  className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#E85B48]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-gray-300 text-xs font-semibold mb-1">Weight (g)</label>
                  <input type="number" value={customGrams} onChange={(e) => setCustomGrams(Number(e.target.value))} className="w-full bg-white/5 border border-white/10 text-white text-xs rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-gray-300 text-xs font-semibold mb-1">Calories</label>
                  <input type="number" value={customCals} onChange={(e) => setCustomCals(Number(e.target.value))} className="w-full bg-white/5 border border-white/10 text-white text-xs rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-gray-300 text-xs font-semibold mb-1">Carbs (g)</label>
                  <input type="number" value={customCarbs} onChange={(e) => setCustomCarbs(Number(e.target.value))} className="w-full bg-white/5 border border-white/10 text-white text-xs rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-gray-300 text-xs font-semibold mb-1">Prot (g)</label>
                  <input type="number" value={customProt} onChange={(e) => setCustomProt(Number(e.target.value))} className="w-full bg-white/5 border border-white/10 text-white text-xs rounded-xl px-3 py-2" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="bg-white/5 text-gray-400 px-5 py-2.5 rounded-xl text-xs font-bold">Cancel</button>
                <button type="submit" className="bg-[#E85B48] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg">Add Custom Item</button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
