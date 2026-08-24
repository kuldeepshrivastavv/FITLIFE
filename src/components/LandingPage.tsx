import React from 'react';
import Navbar from './Navbar';
import Hero from './Hero';
import About from './About';
import Services from './Services';
import HealthCalculation from './HealthCalculation';
import Testimonials from './Testimonials';
import Blog from './Blog';
import FAQ from './FAQ';
import CTA from './CTA';
import Footer from './Footer';

interface LandingPageProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
  onOpenMetrics?: () => void;
  userEmail?: string;
  onLogout?: () => void;
}

export default function LandingPage({ onOpenAuth, onOpenMetrics, userEmail, onLogout }: LandingPageProps) {
  return (
    <div className="w-full max-w-full min-h-screen bg-white overflow-x-hidden">
      <Navbar onOpenAuth={onOpenAuth} onOpenMetrics={onOpenMetrics} userEmail={userEmail} onLogout={onLogout} />

      <main>
        <Hero onOpenAuth={onOpenAuth} />
        <About onOpenAuth={onOpenAuth} />
        <Services />
        <HealthCalculation />
        <Testimonials />
        <Blog />
        <FAQ />
        <CTA onOpenAuth={onOpenAuth} />
      </main>
      <Footer />
    </div>
  );
}

