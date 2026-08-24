import React from 'react';
import { Quote } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      quote: "FitLife made tracking my daily health incredibly simple. I can see everything in one place without feeling overwhelmed.",
      name: "Alex M.",
      role: "Fitness Enthusiast"
    },
    {
      quote: "The progress charts and daily goals keep me consistent. It's become part of my everyday routine.",
      name: "Sarah K.",
      role: "FitLife User"
    },
    {
      quote: "I finally understand how my calories, workouts and hydration fit together.",
      name: "Daniel R.",
      role: "Fitness Beginner"
    }
  ];

  return (
    <section className="w-full bg-white px-4 sm:px-6 md:px-12 lg:px-24 py-12 sm:py-16 md:py-24 overflow-hidden" id="testimonials">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <div className="flex items-center justify-center gap-2 text-[#E85B48] font-medium text-xs sm:text-sm mb-3 sm:mb-4">
            <span className="w-8 h-px bg-[#E85B48]"></span>
            Real Progress
            <span className="w-8 h-px bg-[#E85B48]"></span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
            What FitLife Users Say
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="bg-gray-50 p-6 sm:p-8 rounded-2xl relative">
              <Quote className="text-[#E85B48]/20 w-10 h-10 sm:w-12 sm:h-12 absolute top-5 right-5 sm:top-6 sm:right-6" />
              <div className="relative z-10">
                <p className="text-gray-600 text-sm sm:text-base md:text-lg leading-relaxed italic mb-6 sm:mb-8 min-h-0 md:min-h-[100px]">
                  "{testimonial.quote}"
                </p>
                <div>
                  <h4 className="font-bold text-sm sm:text-base text-gray-900">{testimonial.name}</h4>
                  <p className="text-gray-500 text-xs sm:text-sm">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
