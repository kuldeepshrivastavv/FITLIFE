import React from 'react';
import { ArrowRight } from 'lucide-react';

interface CTAProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
}

export default function CTA({ onOpenAuth }: CTAProps) {
  return (
    <section className="w-full bg-[#0a0a0f] px-6 md:px-12 lg:px-24 py-32 text-center relative overflow-hidden" id="cta">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#E85B48]/10 blur-[120px] rounded-[100%] pointer-events-none"></div>
      
      <div className="relative z-10 max-w-3xl mx-auto">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
          Ready to Take Control<br />of Your Health?
        </h2>
        <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
          Set your goals. Track your progress. Build better habits. Start your FitLife journey today.
        </p>
        
        <div className="flex flex-col items-center justify-center">
          <button 
            onClick={() => onOpenAuth?.('signup')}
            className="bg-[#E85B48] text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-orange-600 transition-colors flex items-center gap-2 group shadow-xl shadow-[#E85B48]/25"
          >
            Get Started Free 
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>

          
          <p className="text-gray-500 text-sm mt-6 font-medium">
            No complicated setup. Just your goals and a better way to track them.
          </p>
        </div>
      </div>
    </section>
  );
}
