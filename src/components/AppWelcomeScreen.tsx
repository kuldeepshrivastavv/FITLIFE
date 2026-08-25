import React from 'react';
import { ChevronRight } from 'lucide-react';

interface AppWelcomeScreenProps {
  onGetStarted: () => void;
  onSignIn?: () => void;
}

export default function AppWelcomeScreen({ onGetStarted }: AppWelcomeScreenProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#09090c] text-white flex flex-col justify-between items-center px-6 pt-safe pb-safe overflow-hidden font-sans select-none">
      
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[450px] sm:h-[450px] bg-[#E85B48]/20 blur-[130px] rounded-full pointer-events-none"></div>

      {/* Empty Top Space for Safe Area Balance */}
      <div className="w-full pt-4"></div>

      {/* Center Branding Area: FITLIFE Logo + "Smart Tracking" */}
      <div className="w-full max-w-sm flex flex-col items-center justify-center my-auto z-10 text-center space-y-5 animate-fadeIn">
        
        {/* FITLIFE Logo */}
        <div className="relative group">
          <div className="absolute -inset-2 bg-gradient-to-r from-[#E85B48] to-orange-500 rounded-3xl blur-lg opacity-40"></div>
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white border border-white/20 p-3 shadow-2xl flex items-center justify-center overflow-hidden">
            <img 
              src="/fitlife_logo.png" 
              alt="FITLIFE Logo" 
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Text directly below logo: Smart Tracking */}
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide">
          Smart Tracking
        </h1>

      </div>

      {/* Bottom CTA Area: GET STARTED Button */}
      <div className="w-full max-w-sm z-10 pb-8 sm:pb-10 flex flex-col items-center">
        <button
          onClick={onGetStarted}
          className="w-full bg-gradient-to-r from-[#E85B48] to-[#ff6b57] hover:from-orange-600 hover:to-[#E85B48] text-white font-extrabold text-base py-4 px-6 rounded-2xl shadow-xl shadow-[#E85B48]/30 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          <span>GET STARTED</span>
          <ChevronRight size={20} />
        </button>
      </div>

    </div>
  );
}
