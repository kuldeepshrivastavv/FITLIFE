import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#0a0a0f] text-white pt-12 sm:pt-16 pb-8 px-4 sm:px-6 md:px-12 lg:px-24 border-t border-white/5 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12 border-b border-gray-800 pb-8 sm:pb-12 mb-6 sm:mb-8">
        
        {/* Brand */}
        <div className="col-span-2 sm:col-span-2 md:col-span-1">
          <div className="flex items-center gap-3 mb-3 sm:mb-4">
            <div className="w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center p-0.5 overflow-hidden shadow-md">
              <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-xl font-bold tracking-wider">FitLife</span>
          </div>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed pr-4">
            Your personal health & fitness companion.
          </p>
        </div>

        {/* Product */}
        <div className="col-span-1">
           <h4 className="font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider text-gray-100">Product</h4>
           <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-gray-400">
             <li><a href="#features" className="hover:text-[#E85B48] transition-colors">Features</a></li>
             <li><a href="#health-calculations" className="hover:text-[#E85B48] transition-colors">Dashboard</a></li>
             <li><a href="#testimonials" className="hover:text-[#E85B48] transition-colors">Testimonials</a></li>
           </ul>
        </div>
        
        {/* Company */}
        <div className="col-span-1">
           <h4 className="font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider text-gray-100">Company</h4>
           <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-gray-400">
             <li><a href="#about" className="hover:text-[#E85B48] transition-colors">About</a></li>
             <li><a href="#blog" className="hover:text-[#E85B48] transition-colors">Blog</a></li>
             <li><a href="#faq" className="hover:text-[#E85B48] transition-colors">FAQ</a></li>
           </ul>
        </div>

        {/* Legal */}
        <div className="col-span-2 sm:col-span-1">
           <h4 className="font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider text-gray-100">Legal</h4>
           <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-gray-400 flex sm:flex-col gap-4 sm:gap-0">
             <li><a href="#" className="hover:text-[#E85B48] transition-colors">Privacy Policy</a></li>
             <li><a href="#" className="hover:text-[#E85B48] transition-colors">Terms of Service</a></li>
           </ul>
        </div>

      </div>
      
      <div className="text-center md:text-left max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs text-gray-600 gap-2 sm:gap-4">
        <p>© 2026 FitLife. All rights reserved.</p>
      </div>
    </footer>
  );
}
