import React, { useState, useCallback, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthGatekeeper } from './components/AuthGatekeeper';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PersonalAdvisor } from './components/PersonalAdvisor';
import { AIChat } from './components/AIChat';
import { HypeChecker } from './components/HypeChecker';
import { RiskTranslator } from './components/RiskTranslator';
import { PortfolioTracker } from './components/PortfolioTracker';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { AdvisorPlan } from './types';

function FinAnchorApp() {
  const { isAuthenticated } = useAuth();
  const [activePlan, setActivePlan] = useState<AdvisorPlan | null>(null);

  // Always ensure the starting page Hero is the first thing visible on load & login/signup
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [isAuthenticated]);

  const handlePlanReady = useCallback((plan: AdvisorPlan) => {
    setActivePlan(plan);
  }, []);

  return (
    <AuthGatekeeper>
      <div className="min-h-screen bg-[#080808] text-[#f4f4f5] selection:bg-[#d4af37]/30 selection:text-white font-sans antialiased">
        <Navbar />

        <main>
          <Hero />

          <div className="space-y-24 pb-12">
            <PersonalAdvisor onPlanReady={handlePlanReady} />
            <AIChat plan={activePlan} />
            <HypeChecker />
            <RiskTranslator />
            <PortfolioTracker />
          </div>
        </main>

        <Footer />
        <AuthModal />
      </div>
    </AuthGatekeeper>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <FinAnchorApp />
    </AuthProvider>
  );
}
