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
    <nav className="w-full bg-[#0a0a0f]/90 backdrop-blur-md text-white py-4 px-6 md:px-12 lg:px-24 flex items-center justify-between sticky top-0 z-50 border-b border-white/10">
      <a href="#home" className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-white border border-white/20 flex items-center justify-center p-0.5 overflow-hidden shadow-md">
          <img src="/fitlife_logo.png" alt="FitLife Logo" className="w-full h-full object-contain" />
        </div>
        <span className="text-xl font-bold tracking-wider">FitLife</span>
      </a>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium">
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

      <div className="hidden md:flex items-center gap-4">
        {userEmail ? (
          <div className="flex items-center gap-3">
            <button 
              onClick={onOpenMetrics}
              className="bg-[#E85B48]/15 border border-[#E85B48]/30 text-white px-4 py-1.5 rounded-full text-xs font-semibold hover:bg-[#E85B48] transition-all flex items-center gap-1.5"
            >
              <span>📊 Health Metrics</span>
            </button>
            <span className="text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              👤 {userEmail}
            </span>
            <button 
              onClick={onLogout}
              className="text-xs text-gray-400 hover:text-white underline transition-colors"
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
              className="bg-[#E85B48] text-white px-6 py-2 text-sm font-semibold hover:bg-orange-600 transition-colors rounded-md shadow-lg shadow-[#E85B48]/20"
            >
              Get Started
            </button>
          </>
        )}
      </div>

      <button 
        className="md:hidden text-white p-2"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle Menu"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-[#0a0a0f] border-b border-white/10 py-4 px-6 flex flex-col gap-4 md:hidden z-50">
          <a href="#home" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1">Home</a>
          <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1">Features</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1">About</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#E85B48] transition-colors py-1">FAQ</a>
          {userEmail ? (
            <div className="pt-2 border-t border-white/10 flex flex-col gap-3">
              <button 
                onClick={() => { onOpenMetrics?.(); setMobileMenuOpen(false); }}
                className="bg-[#E85B48] text-white py-2 text-xs font-bold rounded-lg text-center"
              >
                📊 My Health Metrics
              </button>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">👤 {userEmail}</span>
                <button onClick={() => { onLogout?.(); setMobileMenuOpen(false); }} className="text-xs text-red-400">Sign Out</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <button 
                onClick={() => { onOpenAuth?.('signin'); setMobileMenuOpen(false); }} 
                className="text-sm font-semibold text-center text-gray-300 py-2"
              >
                Sign In
              </button>
              <button 
                onClick={() => { onOpenAuth?.('signup'); setMobileMenuOpen(false); }} 
                className="bg-[#E85B48] text-white px-6 py-2.5 text-sm font-semibold text-center hover:bg-orange-600 transition-colors rounded-md"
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


