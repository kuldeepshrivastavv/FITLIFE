import React from 'react';

interface AboutProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
}

export default function About({ onOpenAuth }: AboutProps) {
  return (
    <section id="about" className="w-full bg-white px-4 sm:px-6 md:px-12 lg:px-24 py-12 sm:py-16 md:py-20 flex flex-col md:flex-row items-center gap-10 md:gap-16 overflow-hidden">
      <div className="w-full md:w-1/2 flex flex-col items-center md:items-start">
        <img 
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
          alt="Fitness Trainer" 
          className="w-full max-w-md object-cover rounded-xl shadow-lg"
        />
        <p className="mt-6 text-xs sm:text-sm text-gray-500 leading-relaxed max-w-md text-center md:text-left">
          Whether you're trying to lose weight, build muscle, maintain your current fitness, or simply become healthier, FitLife gives you the tools and insights to stay on track.
        </p>
      </div>

      <div className="w-full md:w-1/2 space-y-5 sm:space-y-6">
        <div className="flex items-center gap-2 text-[#E85B48] font-medium text-xs sm:text-sm">
          <span className="w-8 h-px bg-[#E85B48]"></span>
          About Us
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
          Your Personal Health &<br className="hidden sm:inline" /> Fitness Companion
        </h2>
        <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-md">
          FitLife brings your everyday health goals into one simple place. Track what you eat, how you move, how much water you drink, and how you feel — then use your progress to make better decisions every day.
        </p>
        
        <div className="flex gap-4 pt-2 sm:pt-4">
          <button 
            onClick={() => onOpenAuth?.('signin')}
            className="w-full sm:w-auto bg-[#E85B48] text-white px-6 sm:px-8 py-3 rounded-lg text-sm font-semibold hover:bg-orange-600 transition-colors shadow-md shadow-[#E85B48]/20 flex items-center justify-center gap-2 text-center"
          >
            Discover FitLife &rarr;
          </button>
        </div>


        <div className="pt-4 sm:pt-8 flex justify-center md:justify-start">
           <img 
             src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
             alt="Gym Interior" 
             className="w-full max-w-md h-40 sm:h-48 object-cover grayscale rounded-xl"
           />
        </div>
      </div>
    </section>
  );
}
