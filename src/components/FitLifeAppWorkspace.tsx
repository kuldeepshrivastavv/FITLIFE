import React, { useState } from 'react';
import { 
  Home, User, Utensils, Dumbbell, LogOut, ArrowLeft, Menu, X, 
  LayoutDashboard, Check, ChevronRight 
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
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
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#16161c]/95 backdrop-blur-xl border-t border-white/10 px-3 py-1.5 pb-safe flex items-center justify-around shadow-2xl max-w-full">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'dashboard' ? 'text-[#E85B48] bg-[#E85B48]/10 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Home size={20} className={activeTab === 'dashboard' ? 'stroke-[2.5]' : 'stroke-2'} />
          <span className="text-[10px] mt-0.5 tracking-tight">Home</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'profile' ? 'text-[#E85B48] bg-[#E85B48]/10 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <User size={20} className={activeTab === 'profile' ? 'stroke-[2.5]' : 'stroke-2'} />
          <span className="text-[10px] mt-0.5 tracking-tight">Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('workouts')}
          className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'workouts' ? 'text-[#E85B48] bg-[#E85B48]/10 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Dumbbell size={20} className={activeTab === 'workouts' ? 'stroke-[2.5]' : 'stroke-2'} />
          <span className="text-[10px] mt-0.5 tracking-tight">Workouts</span>
        </button>

        <button
          onClick={() => setActiveTab('meals')}
          className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all duration-150 active:scale-95 ${
            activeTab === 'meals' ? 'text-[#E85B48] bg-[#E85B48]/10 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Utensils size={20} className={activeTab === 'meals' ? 'stroke-[2.5]' : 'stroke-2'} />
          <span className="text-[10px] mt-0.5 tracking-tight">Meals</span>
        </button>

        <button
          onClick={onBackToLanding}
          className="flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-gray-400 hover:text-white transition-all duration-150 active:scale-95"
        >
          <ArrowLeft size={20} className="stroke-2" />
          <span className="text-[10px] mt-0.5 tracking-tight">Exit</span>
        </button>
      </nav>


      {/* ========================================================================= */}
      {/* MAIN CONTAINER CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 ml-0 md:ml-24 min-h-screen z-10 flex flex-col p-3 sm:p-8 pt-safe pb-28 md:pb-8 max-w-full overflow-x-hidden">
        
        {/* ========================================================================= */}
        {/* GLOBAL APP HEADER */}
        {/* ========================================================================= */}
        <header className="relative w-full flex items-center justify-between py-3 mb-6 header-safe-top z-20">
          
          {/* Left Side: FITLIFE Logo */}
          <div className="flex items-center gap-2">
            <div 
              onClick={onBackToLanding}
              className={Capacitor.isNativePlatform() ? "w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center overflow-hidden p-0.5 shadow-md cursor-pointer active:scale-95 transition-transform" : "w-8 h-8 rounded-xl bg-white border border-white/20 flex md:hidden items-center justify-center overflow-hidden p-0.5 shadow-md cursor-pointer active:scale-95 transition-transform"}
              title="FITLIFE"
            >
              <img src="/fitlife_logo.png" alt="FITLIFE Logo" className="w-full h-full object-contain" />
            </div>
          </div>




          {/* Center: Current Page Name (Strictly Centered Horizontally) */}
          <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none text-center">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide truncate max-w-[200px] sm:max-w-none">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'profile' && 'Profile'}
              {activeTab === 'workouts' && 'Workouts'}
              {activeTab === 'meals' && 'Meals'}
            </h1>
          </div>

          {/* Right Side: Clickable User Profile Avatar (Navigates to Profile) */}
          <div className="flex items-center gap-2">
            <div 
              onClick={() => setActiveTab('profile')}
              className="w-9 h-9 rounded-full bg-[#E85B48] border border-white/20 flex items-center justify-center font-black text-white text-sm shadow-md cursor-pointer hover:opacity-90 active:scale-95 transition-all"
              title="Go to Profile"
            >
              {healthData.name ? healthData.name.charAt(0).toUpperCase() : 'U'}
            </div>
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
