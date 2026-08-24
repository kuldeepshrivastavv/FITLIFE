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
    <section className="w-full bg-white px-6 md:px-12 lg:px-24 py-24" id="testimonials">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-2 text-[#E85B48] font-medium text-sm mb-4">
            <span className="w-8 h-px bg-[#E85B48]"></span>
            Real Progress
            <span className="w-8 h-px bg-[#E85B48]"></span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
            What FitLife Users Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="bg-gray-50 p-8 rounded-2xl relative">
              <Quote className="text-[#E85B48]/20 w-12 h-12 absolute top-6 right-6" />
              <div className="relative z-10">
                <p className="text-gray-600 text-lg leading-relaxed italic mb-8 min-h-[100px]">
                  "{testimonial.quote}"
                </p>
                <div>
                  <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                  <p className="text-gray-500 text-sm">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
