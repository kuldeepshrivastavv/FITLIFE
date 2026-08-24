import React from 'react';
import { ArrowRight } from 'lucide-react';

interface CTAProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
}

export default function CTA({ onOpenAuth }: CTAProps) {
  return (
    <section className="w-full bg-[#0a0a0f] px-4 sm:px-6 md:px-12 lg:px-24 py-16 sm:py-24 md:py-32 text-center relative overflow-hidden" id="cta">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[600px] sm:max-w-[800px] h-[250px] sm:h-[400px] bg-[#E85B48]/10 blur-[90px] sm:blur-[120px] rounded-[100%] pointer-events-none"></div>
      
      <div className="relative z-10 max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
          Ready to Take Control<br className="hidden sm:inline" /> of Your Health?
        </h2>
        <p className="text-gray-400 text-xs sm:text-base md:text-xl mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
          Set your goals. Track your progress. Build better habits. Start your FitLife journey today.
        </p>
        
        <div className="flex flex-col items-center justify-center">
          <button 
            onClick={() => onOpenAuth?.('signup')}
            className="w-full sm:w-auto bg-[#E85B48] text-white px-8 sm:px-10 py-3.5 sm:py-4 rounded-full font-bold text-base sm:text-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2 group shadow-xl shadow-[#E85B48]/25 text-center"
          >
            Get Started Free 
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>

          
          <p className="text-gray-500 text-xs sm:text-sm mt-5 sm:mt-6 font-medium">
            No complicated setup. Just your goals and a better way to track them.
          </p>
        </div>
      </div>
    </section>
  );
}
