import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const faqs = [
  {
    q: 'What is FitLife?',
    a: 'FitLife is a personal health and fitness tracking platform that helps you monitor calories, workouts, hydration, mood, and progress.'
  },
  {
    q: 'Is FitLife free to use?',
    a: 'You can offer a free plan with the core tracking features and introduce premium features later if needed.'
  },
  {
    q: 'How does FitLife calculate BMI?',
    a: 'FitLife calculates BMI using your weight and height and displays your corresponding BMI category.'
  },
  {
    q: 'How are my daily calorie goals calculated?',
    a: 'Your calorie target is estimated using your profile, BMR, activity level, and fitness goal.'
  },
  {
    q: 'Can I track my workouts?',
    a: 'Yes. FitLife lets you follow workouts, track exercises, sets, reps, and progress.'
  },
  {
    q: 'Can I use FitLife on mobile?',
    a: 'Yes. The interface is designed to be responsive and usable across desktop, tablet, and mobile devices.'
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="w-full bg-white px-6 md:px-12 lg:px-24 py-24 text-center">

      <div className="flex items-center justify-center gap-2 text-[#E85B48] font-medium text-sm mb-4">
        <span className="w-8 h-px bg-[#E85B48]"></span>
        FAQ
        <span className="w-8 h-px bg-[#E85B48]"></span>
      </div>
      <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-12">Frequently Asked Questions</h2>

      <div className="max-w-3xl mx-auto text-left space-y-4">
        {faqs.map((faq, i) => (
          <div key={i} className="border-b border-gray-200 pb-4">
            <button 
              className="w-full flex justify-between items-center py-4 text-left font-medium text-gray-900 hover:text-[#E85B48] transition-colors"
              onClick={() => setOpenIndex(i === openIndex ? -1 : i)}
            >
              <span>{faq.q}</span>
              {i === openIndex ? <Minus size={16} className="text-[#E85B48]" /> : <Plus size={16} className="text-gray-400" />}
            </button>
            {i === openIndex && (
              <div className="text-sm text-gray-500 pb-4 pr-8">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
