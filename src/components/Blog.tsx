import React from 'react';

const posts = [
  {
    title: 'How Many Calories Should You Eat Daily?',
    desc: 'Learn how your activity level and fitness goals affect your daily calorie needs.',
    img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2070&auto=format&fit=crop'
  },
  {
    title: 'Why Hydration Matters for Fitness',
    desc: 'Understand how proper hydration can support your everyday performance.',
    img: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=2070&auto=format&fit=crop'
  },
  {
    title: '5 Simple Ways to Stay Consistent With Your Workouts',
    desc: 'Practical habits to help you build a workout routine that lasts.',
    img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop'
  }
];

export default function Blog() {
  return (
    <section id="blog" className="w-full bg-[#0a0a0f] px-6 md:px-12 lg:px-24 py-24">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[#E85B48] font-medium text-sm">
            <span className="w-8 h-px bg-[#E85B48]"></span>
            Health & Fitness Tips
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
            Simple Tips.<br/>Better Habits.
          </h2>
        </div>
        <button className="mt-6 md:mt-0 bg-[#E85B48] text-white px-8 py-3 text-sm font-semibold hover:bg-orange-600 transition-colors">
          View All Tips
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((p, i) => (
          <div key={i} className="bg-white p-4 group cursor-pointer">
             <div className="h-48 overflow-hidden mb-4">
               <img src={p.img} alt={p.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
             </div>
             <h3 className="text-lg font-bold text-gray-900 mb-2">{p.title}</h3>
             <p className="text-gray-500 text-sm">{p.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
