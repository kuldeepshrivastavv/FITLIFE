import React from 'react';

const services = [
  {
    title: 'Calorie Tracking',
    desc: "Know what you're eating and stay within your daily calorie goal.",
    img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2070&auto=format&fit=crop'
  },
  {
    title: 'Workout Logging',
    desc: 'Track your exercises, sets, and reps to monitor your progress over time.',
    img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop'
  },
  {
    title: 'Hydration Tracking',
    desc: 'Log your daily water intake to ensure you stay properly hydrated.',
    img: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=2070&auto=format&fit=crop'
  }
];

export default function Services() {
  return (
    <section id="features" className="w-full bg-white px-4 sm:px-6 md:px-12 lg:px-24 py-12 sm:py-16 md:py-20 overflow-hidden">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-12">
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2 text-[#E85B48] font-medium text-xs sm:text-sm">
            <span className="w-8 h-px bg-[#E85B48]"></span>
            Our Features
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
            Bring Your Fitness Ideas To Life
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm max-w-md">
            Build Better Habits. See Real Progress.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10">
        {services.map((srv, i) => (
          <div key={i} className={`flex flex-col ${i === 1 ? 'md:-mt-8' : ''}`}>
             <img src={srv.img} alt={srv.title} className="w-full h-64 sm:h-80 object-cover grayscale hover:grayscale-0 transition-all duration-500 rounded-xl" />
             <div className="bg-white p-5 sm:p-6 shadow-sm border border-gray-100 -mt-8 mx-3 sm:mx-4 relative z-10 rounded-xl">
               <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{srv.title}</h3>
               <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">{srv.desc}</p>
             </div>
          </div>
        ))}
      </div>
    </section>
  );
}
