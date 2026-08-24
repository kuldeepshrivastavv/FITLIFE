import React from 'react';

interface HeroProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
}

export default function Hero({ onOpenAuth }: HeroProps) {
  return (
    <section id="home" className="w-full bg-[#0a0a0f] text-white px-4 sm:px-6 md:px-12 lg:px-24 py-12 sm:py-16 md:py-24 flex flex-col md:flex-row items-center justify-between overflow-hidden gap-10 md:gap-0">

      <div className="w-full md:w-1/2 space-y-5 sm:space-y-6">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
          Transform Your<br className="hidden sm:inline" /> Fitness Into Shape
        </h1>
        <p className="text-gray-400 max-w-md text-xs sm:text-sm leading-relaxed">
          Track your calories, workouts, hydration, mood, and progress — all in one simple fitness companion.
        </p>

        <div className="pt-2 flex flex-wrap gap-4">
          <button 
            onClick={() => onOpenAuth?.('signup')}
            className="w-full sm:w-auto bg-[#E85B48] text-white px-6 sm:px-8 py-3.5 rounded-lg font-bold text-sm hover:bg-orange-600 transition-colors shadow-lg shadow-[#E85B48]/25 flex items-center justify-center gap-2 text-center"
          >
            Start Your Journey Free &rarr;
          </button>
        </div>

        
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
          <div className="relative shrink-0">
            <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full border border-gray-700 flex items-center justify-center overflow-hidden bg-gray-900">
               {/* Placeholder for Dumbbell Image */}
               <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-800 rounded-full flex items-center justify-center text-xs text-gray-500">Dumbbell</div>
            </div>
          </div>
          <div className="space-y-3.5 sm:space-y-4">
             <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#E85B48] rounded-full"></div>
                <span className="text-xs sm:text-sm font-medium">Steps Tracking</span>
             </div>
             <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#E85B48] rounded-full"></div>
                <span className="text-xs sm:text-sm font-medium">Meal Logs</span>
             </div>
             <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#E85B48] rounded-full"></div>
                <span className="text-xs sm:text-sm font-medium">Workout Tracking</span>
             </div>
          </div>
        </div>
      </div>
      
      <div className="w-full md:w-1/2 mt-8 md:mt-0 flex justify-center md:justify-end relative">
         <div className="w-full max-w-[280px] sm:w-72 h-[380px] sm:h-[450px] bg-gray-800 relative z-10 rounded-xl overflow-hidden shadow-2xl">
            {/* Placeholder for Hero Trainer Image */}
            <img src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop" alt="Trainer" className="w-full h-full object-cover opacity-80" />
         </div>
         {/* Decorative element */}
         <div className="absolute top-6 right-4 sm:top-10 sm:right-10 w-20 h-20 sm:w-24 sm:h-24 border border-[#E85B48] opacity-20 -z-0 pointer-events-none"></div>
      </div>
    </section>
  );
}
