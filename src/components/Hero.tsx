import React from 'react';

interface HeroProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
}

export default function Hero({ onOpenAuth }: HeroProps) {
  return (
    <section id="home" className="w-full bg-[#0a0a0f] text-white px-4 sm:px-6 md:px-12 lg:px-24 py-16 sm:py-20 md:py-28 flex flex-col md:flex-row items-center justify-between overflow-hidden gap-12 md:gap-8">

      {/* Left Content Area: Hero Text & Call-To-Action */}
      <div className="w-full md:w-1/2 space-y-6 flex flex-col items-center md:items-start text-center md:text-left">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight max-w-xl text-white">
          Transform Your<br className="hidden sm:inline" /> Fitness Into Shape
        </h1>
        
        <p className="text-gray-400 max-w-lg text-sm sm:text-base leading-relaxed">
          Track your calories, workouts, hydration, mood, and progress — all in one simple fitness companion.
        </p>

        <div className="pt-2 flex justify-center md:justify-start w-full">
          <button 
            onClick={() => onOpenAuth?.('signup')}
            className="w-full sm:w-auto bg-[#E85B48] text-white px-8 py-4 rounded-xl font-extrabold text-sm sm:text-base hover:bg-orange-600 transition-all duration-200 shadow-xl shadow-[#E85B48]/30 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2.5 text-center cursor-pointer"
          >
            <span>Start Your Journey Free</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>
      
      {/* Right Image Area */}
      <div className="w-full md:w-1/2 flex justify-center md:justify-end relative">
         <div className="w-full max-w-[280px] sm:w-80 h-[380px] sm:h-[480px] bg-gray-800 relative z-10 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <img 
              src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop" 
              alt="Trainer" 
              className="w-full h-full object-cover opacity-90" 
            />
         </div>
         {/* Subtle Accent Glow Frame */}
         <div className="absolute top-6 right-4 sm:top-10 sm:right-10 w-24 h-24 sm:w-28 sm:h-28 border-2 border-[#E85B48] opacity-30 -z-0 pointer-events-none rounded-2xl"></div>
      </div>

    </section>
  );
}
