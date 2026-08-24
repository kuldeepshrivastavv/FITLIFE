import React, { useState } from 'react';
import { 
  Home, User, Utensils, Dumbbell, LogOut, ArrowLeft, Menu, X, 
  LayoutDashboard, Check, ChevronRight 
} from 'lucide-react';
import { HealthData } from './HealthMetricsPage';
import ProfileModule from './modules/ProfileModule';
import DashboardModule from './modules/DashboardModule';
import MealLoggingModule from './modules/MealLoggingModule';
import WorkoutTrackingModule from './modules/WorkoutTrackingModule';

interface FitLifeAppWorkspaceProps {
  healthData: HealthData;
  onUpdateHealthData: (data: HealthData) => void;
  onBackToLanding: () => void;
  onLogout: () => void;
  initialTab?: 'profile' | 'dashboard' | 'meals' | 'workouts';
}

export default function FitLifeAppWorkspace({ 
  healthData, 
  onUpdateHealthData, 
  onBackToLanding, 
  onLogout,
  initialTab = 'dashboard'
}: FitLifeAppWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'dashboard' | 'meals' | 'workouts'>(initialTab);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      desc: 'Overview & Health Score', 
      icon: <LayoutDashboard size={20} className="text-cyan-400" />
    },
    { 
      id: 'profile', 
      label: 'Profile & Stats', 
      desc: 'Edit age, height, weight & goals', 
      icon: <User size={20} className="text-[#E85B48]" />
    },
    { 
      id: 'meals', 
      label: 'Meal Logging', 
      desc: 'Spoonacular API live search, macros & nutrients', 
      icon: <Utensils size={20} className="text-amber-400" />
    },
    { 
      id: 'workouts', 
      label: 'Workout Tracking', 
      desc: 'Log exercises, sets, reps & calories burned', 
      icon: <Dumbbell size={20} className="text-emerald-400" />
    },
  ];

  const currentModule = menuItems.find(m => m.id === activeTab) || menuItems[0];

  return (
    <div className="min-h-screen bg-[#09090c] text-white font-sans flex relative overflow-x-hidden">
      
      {/* Cinematic Dark Background Image Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center opacity-25 pointer-events-none mix-blend-luminosity"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2000&auto=format&fit=crop')` 
        }}
      ></div>

      {/* Dark Ambient Lighting Vignette */}
      <div className="fixed inset-0 z-0 bg-gradient-to-t from-[#09090c] via-[#09090c]/80 to-transparent pointer-events-none"></div>

      {/* ========================================================================= */}
      {/* FLOATING LEFT VERTICAL ICON BAR (DESKTOP ONLY) */}
      {/* ========================================================================= */}
      <aside className="hidden md:flex fixed left-4 top-4 bottom-4 z-40 w-16 bg-[#16161c]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-3 flex-col items-center justify-between shadow-2xl">
        
        {/* Brand Logo Top */}
        <div className="flex flex-col items-center gap-6 pt-2">
          <div 
            onClick={onBackToLanding}
            className="w-11 h-11 rounded-2xl bg-white border border-white/20 flex items-center justify-center overflow-hidden shadow-lg shadow-black/50 cursor-pointer hover:scale-105 transition-all p-1"
            title="FitLife Workspace"
          >
            <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain rounded-xl" />
          </div>

          {/* Navigation Icons List */}
          <div className="flex flex-col items-center gap-4">
            
            {/* Dashboard (Home) */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-white text-black shadow-xl scale-105'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Dashboard"
            >
              <Home size={20} />
            </button>

            {/* Profile */}
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeTab === 'profile'
                  ? 'bg-white text-black shadow-xl scale-105'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Profile & Health Data"
            >
              <User size={20} />
            </button>

            {/* Workout Tracking */}
            <button
              onClick={() => setActiveTab('workouts')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeTab === 'workouts'
                  ? 'bg-white text-black shadow-xl scale-105'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Workout Tracking"
            >
              <Dumbbell size={20} />
            </button>

            {/* Meal Logging */}
            <button
              onClick={() => setActiveTab('meals')}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                activeTab === 'meals'
                  ? 'bg-white text-black shadow-xl scale-105'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Meal Logging"
            >
              <Utensils size={20} />
            </button>

          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-4 pb-2">
          <button 
            onClick={onBackToLanding}
            className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all"
            title="Landing Site"
          >
            <ArrowLeft size={18} />
          </button>

          <button 
            onClick={onLogout}
            className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-gray-400 hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition-all"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>

      </aside>

      {/* ========================================================================= */}
      {/* FLOATING MOBILE BOTTOM NAVIGATION BAR */}
      {/* ========================================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#16161c]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 pb-safe flex items-center justify-around shadow-2xl max-w-full">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            activeTab === 'dashboard' ? 'text-[#E85B48] font-bold scale-105' : 'text-gray-400'
          }`}
        >
          <Home size={20} />
          <span className="text-[10px] mt-0.5">Home</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            activeTab === 'profile' ? 'text-[#E85B48] font-bold scale-105' : 'text-gray-400'
          }`}
        >
          <User size={20} />
          <span className="text-[10px] mt-0.5">Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('workouts')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            activeTab === 'workouts' ? 'text-[#E85B48] font-bold scale-105' : 'text-gray-400'
          }`}
        >
          <Dumbbell size={20} />
          <span className="text-[10px] mt-0.5">Workouts</span>
        </button>

        <button
          onClick={() => setActiveTab('meals')}
          className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
            activeTab === 'meals' ? 'text-[#E85B48] font-bold scale-105' : 'text-gray-400'
          }`}
        >
          <Utensils size={20} />
          <span className="text-[10px] mt-0.5">Meals</span>
        </button>

        <button
          onClick={onBackToLanding}
          className="flex flex-col items-center justify-center p-2 rounded-xl text-gray-400"
        >
          <ArrowLeft size={20} />
          <span className="text-[10px] mt-0.5">Exit</span>
        </button>
      </nav>

      {/* ========================================================================= */}
      {/* MAIN CONTAINER CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 ml-0 md:ml-24 min-h-screen z-10 flex flex-col p-3 sm:p-8 pt-safe pb-28 md:pb-8 max-w-full overflow-x-hidden">
        
        {/* ========================================================================= */}
        {/* MINIMALIST WORKSPACE HEADER */}
        {/* ========================================================================= */}
        <header className="flex items-center justify-between gap-2 sm:gap-4 mb-6 sm:mb-8 bg-[#121218]/90 backdrop-blur-xl border border-white/10 px-3 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-2xl header-safe-top">
          
          {/* Left Corner: Brand Logo / Exit Icon on mobile */}
          <div className="flex items-center gap-2">
            <div 
              onClick={onBackToLanding}
              className="w-8 h-8 md:hidden rounded-xl bg-white border border-white/20 flex items-center justify-center overflow-hidden p-0.5 cursor-pointer"
            >
              <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
          </div>

          {/* Middle / Center: Active Section Name */}
          <div className="flex items-center justify-center">
            <h2 className="text-sm sm:text-lg font-extrabold text-white tracking-wide truncate max-w-[180px] sm:max-w-none">
              {currentModule.label}
            </h2>
          </div>

          {/* Right Corner: User Profile Badge & Exit Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* User Login Profile Badge */}
            <div className="flex items-center gap-1.5 sm:gap-2 bg-white/5 border border-white/10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#E85B48] flex items-center justify-center font-extrabold text-white text-[10px] sm:text-xs">
                {healthData.name ? healthData.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="text-left hidden xs:block sm:block">
                <span className="font-bold text-white max-w-[80px] sm:max-w-[120px] truncate block leading-tight text-[11px] sm:text-xs">{healthData.name || 'User'}</span>
                <span className="text-[8px] sm:text-[9px] text-gray-400 font-semibold block">Pro Member</span>
              </div>
            </div>

            {/* Exit / Logout Logo Button */}
            <button 
              onClick={onLogout}
              className="p-1.5 sm:p-2 text-gray-400 hover:text-red-400 bg-white/5 border border-white/10 hover:bg-red-500/10 rounded-xl transition-all"
              title="Exit Workspace"
            >
              <LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>

          </div>

        </header>

        {/* ========================================================================= */}
        {/* SECTION SELECTOR DROPDOWN / MODAL MENU */}
        {/* ========================================================================= */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-start modal-safe-top pt-20 pl-4 md:pl-24 pr-4">
            
            <div className="bg-[#171722] border border-white/15 w-full max-w-md rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 animate-fadeIn">
              
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-extrabold text-white">Select Section</h3>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/5 text-gray-400 hover:text-white flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>

              {/* List of 4 Sections */}
              <div className="space-y-2.5">
                {menuItems.map((item) => {
                  const isSelected = activeTab === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as any);
                        setIsMenuOpen(false);
                      }}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#E85B48] border-[#E85B48] text-white shadow-lg shadow-[#E85B48]/30 font-bold'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-white/5'
                        }`}>
                          {item.icon}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-white">{item.label}</h4>
                          <p className={`text-[11px] ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <Check size={18} className="text-white shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>

            </div>

            <div className="flex-1 h-full" onClick={() => setIsMenuOpen(false)}></div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODULE SECTION VIEWS */}
        {/* ========================================================================= */}
        <main className="flex-1 animate-fadeIn max-w-full overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <DashboardModule 
              healthData={healthData} 
              onNavigateTab={(tab) => setActiveTab(tab)} 
            />
          )}

          {activeTab === 'profile' && (
            <ProfileModule 
              healthData={healthData} 
              onUpdateHealthData={onUpdateHealthData} 
            />
          )}

          {activeTab === 'meals' && (
            <MealLoggingModule 
              healthData={healthData} 
            />
          )}

          {activeTab === 'workouts' && (
            <WorkoutTrackingModule 
              healthData={healthData} 
            />
          )}
        </main>

      </div>

    </div>
  );
}
