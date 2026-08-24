import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
  onOpenMetrics?: () => void;
  userEmail?: string;
  onLogout?: () => void;
}

export default function Navbar({ onOpenAuth, onOpenMetrics, userEmail, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="w-full bg-[#0a0a0f]/90 backdrop-blur-md text-white py-3 sm:py-4 px-4 sm:px-6 md:px-12 lg:px-24 flex items-center justify-between sticky top-0 z-50 border-b border-white/10 header-safe-top">
      <a href="#home" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center p-0.5 overflow-hidden shadow-md">
          <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain" />
        </div>
        <span className="text-lg sm:text-xl font-bold tracking-wider">FitLife</span>
      </a>
      
      <div className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium">
        <a href="#home" className="hover:text-[#E85B48] transition-colors">Home</a>
        <a href="#features" className="hover:text-[#E85B48] transition-colors">Features</a>
        <a href="#about" className="hover:text-[#E85B48] transition-colors">About</a>
        <a href="#faq" className="hover:text-[#E85B48] transition-colors">FAQ</a>
        {userEmail && (
          <button 
            onClick={onOpenMetrics} 
            className="text-[#E85B48] font-bold hover:underline transition-all flex items-center gap-1"
          >
            📊 My Health Metrics
          </button>
        )}
      </div>

      <div className="hidden md:flex items-center gap-3 lg:gap-4">
        {userEmail ? (
          <div className="flex items-center gap-3">
            <button 
              onClick={onOpenMetrics}
              className="bg-[#E85B48]/15 border border-[#E85B48]/30 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-[#E85B48] transition-all flex items-center gap-1.5"
            >
              <span>📊 Health Metrics</span>
            </button>
            <span className="text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 max-w-[150px] lg:max-w-none truncate">
              👤 {userEmail}
            </span>
            <button 
              onClick={onLogout}
              className="text-xs text-gray-400 hover:text-white underline transition-colors shrink-0"
            >
              Sign out
            </button>
          </div>
        ) : (
          <>
            <button 
              onClick={() => onOpenAuth?.('signin')}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors px-3 py-2"
            >
              Sign In
            </button>
            <button 
              onClick={() => onOpenAuth?.('signup')}
              className="bg-[#E85B48] text-white px-5 lg:px-6 py-2 text-sm font-semibold hover:bg-orange-600 transition-colors rounded-md shadow-lg shadow-[#E85B48]/20"
            >
              Get Started
            </button>
          </>
        )}
      </div>

      <button 
        className="md:hidden text-white p-2 focus:outline-none"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle Menu"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-[#0a0a0f] border-b border-white/10 py-4 px-4 sm:px-6 flex flex-col gap-4 md:hidden z-50 shadow-2xl">
          <a href="#home" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1 text-sm font-medium">Home</a>
          <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1 text-sm font-medium">Features</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1 text-sm font-medium">About</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1 text-sm font-medium">FAQ</a>
          {userEmail ? (
            <div className="pt-3 border-t border-white/10 flex flex-col gap-3">
              <button 
                onClick={() => { onOpenMetrics?.(); setMobileMenuOpen(false); }}
                className="bg-[#E85B48] text-white py-2.5 text-xs font-bold rounded-lg text-center shadow-md"
              >
                📊 My Health Metrics
              </button>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-gray-400 truncate max-w-[200px]">👤 {userEmail}</span>
                <button onClick={() => { onLogout?.(); setMobileMenuOpen(false); }} className="text-xs text-red-400 font-semibold hover:underline shrink-0">Sign Out</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
              <button 
                onClick={() => { onOpenAuth?.('signin'); setMobileMenuOpen(false); }} 
                className="text-sm font-semibold text-center text-gray-300 py-2 rounded-md hover:bg-white/5"
              >
                Sign In
              </button>
              <button 
                onClick={() => { onOpenAuth?.('signup'); setMobileMenuOpen(false); }} 
                className="bg-[#E85B48] text-white px-6 py-2.5 text-sm font-semibold text-center hover:bg-orange-600 transition-colors rounded-md shadow-md"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}


