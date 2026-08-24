import React from 'react';
import { Activity, Flame, Droplets, Dumbbell, Target, Scale, HeartPulse } from 'lucide-react';

export default function HealthCalculation() {
  const cards = [
    { title: 'BMI', desc: 'Understand your weight category based on your height and weight.', icon: <Scale size={24} className="text-[#E85B48]" /> },
    { title: 'BMR', desc: 'Discover how many calories your body burns at rest.', icon: <Flame size={24} className="text-[#E85B48]" /> },
    { title: 'Daily Calories', desc: 'Get a personalized daily calorie target based on your activity and goals.', icon: <Target size={24} className="text-[#E85B48]" /> },
    { title: 'Ideal Weight', desc: 'Get an estimated healthy weight range based on your profile.', icon: <Activity size={24} className="text-[#E85B48]" /> },
  ];

  return (
    <section className="w-full bg-[#0a0a0f] px-6 md:px-12 lg:px-24 py-24 text-white overflow-hidden relative" id="health-calculations">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 items-center">
        
        {/* Left Side: Content & Cards */}
        <div className="lg:w-1/2 w-full z-10">
          <div className="flex items-center gap-2 text-[#E85B48] font-medium text-sm mb-4">
            <span className="w-8 h-px bg-[#E85B48]"></span>
            Know Your Body
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-12 leading-tight">
            Understand What's<br/>Happening Inside
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {cards.map((card, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 p-6 rounded-xl hover:bg-white/10 transition-colors">
                <div className="mb-4 bg-white/5 inline-flex p-3 rounded-lg">
                  {card.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 text-white">{card.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Dashboard Visual */}
        <div className="lg:w-1/2 w-full relative z-10">
           {/* Decorative elements behind dashboard */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#E85B48]/10 blur-3xl rounded-full pointer-events-none"></div>
           
           <div className="relative bg-[#13131A] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl max-w-md mx-auto">
             
             {/* Header */}
             <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E85B48] to-orange-600 flex items-center justify-center">
                   <HeartPulse size={24} className="text-white" />
                 </div>
                 <div>
                   <h4 className="font-bold text-lg">Health Overview</h4>
                   <p className="text-xs text-gray-500">Updated just now</p>
                 </div>
               </div>
               <div className="text-right">
                 <div className="flex items-baseline gap-1 justify-end">
                   <span className="text-3xl font-bold text-[#E85B48]">87</span>
                   <span className="text-gray-500 text-sm">/100</span>
                 </div>
                 <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Health Score</p>
               </div>
             </div>

             {/* Stats Grid */}
             <div className="grid grid-cols-2 gap-4 mb-6">
               <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                 <div className="text-gray-400 text-xs mb-2 uppercase tracking-wider">BMI</div>
                 <div className="text-2xl font-bold text-white mb-2">22.4</div>
                 <div className="text-[10px] font-medium text-emerald-400 bg-emerald-400/10 inline-block px-2 py-1 rounded">Normal Weight</div>
               </div>
               
               <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                 <div className="text-gray-400 text-xs mb-2 uppercase tracking-wider">Daily Calories</div>
                 <div className="text-2xl font-bold text-white mb-2">2,240 <span className="text-sm font-normal text-gray-500">kcal</span></div>
                 <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden mt-3">
                   <div className="bg-[#E85B48] h-full w-[70%]"></div>
                 </div>
               </div>
             </div>

             {/* Progress Bars */}
             <div className="space-y-4">
               {/* Water */}
               <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
                     <Droplets size={18} />
                   </div>
                   <div>
                     <h5 className="font-semibold text-sm">Water</h5>
                     <p className="text-xs text-gray-400 mt-0.5">2.2L / 3.0L</p>
                   </div>
                 </div>
                 <div className="text-right">
                   <span className="text-lg font-bold text-white">75%</span>
                 </div>
               </div>

               {/* Workout */}
               <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                     <Dumbbell size={18} />
                   </div>
                   <div>
                     <h5 className="font-semibold text-sm">Workout</h5>
                     <p className="text-xs text-gray-400 mt-0.5">Strength Training</p>
                   </div>
                 </div>
                 <div className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 text-xs font-bold px-3 py-1.5 rounded-md">
                   Completed
                 </div>
               </div>
             </div>

           </div>
        </div>
      </div>
    </section>
  );
}
