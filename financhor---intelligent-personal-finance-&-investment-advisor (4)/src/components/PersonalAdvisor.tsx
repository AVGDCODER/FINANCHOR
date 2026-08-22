import React, { useState, useMemo, useEffect } from 'react';
import {
  Compass,
  Check,
  ArrowRight,
  ArrowLeft,
  Wallet,
  Calendar,
  GraduationCap,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { PersonaId, ExperienceLevel, AdvisorPlan } from '../types';
import { PERSONAS, calculateAdvisorPlan, calculateCompounding } from '../data/personas';
import { DonutChart } from './DonutChart';
import { Card, Button, Badge } from './ui';
import { formatINR, formatCompactINR } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

interface PersonalAdvisorProps {
  onPlanReady?: (plan: AdvisorPlan) => void;
}

export const PersonalAdvisor: React.FC<PersonalAdvisorProps> = ({ onPlanReady }) => {
  const [step, setStep] = useState<'persona' | 'details' | 'result'>('persona');
  const [selectedPersonaId, setSelectedPersonaId] = useState<PersonaId | null>(null);
  const [budget, setBudget] = useState<number>(3000);
  const [horizon, setHorizon] = useState<number>(5);
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const { user, savePlanToProfile, isAuthenticated, openAuthModal } = useAuth();

  const selectedPersona = useMemo(
    () => PERSONAS.find((p) => p.id === selectedPersonaId) ?? null,
    [selectedPersonaId]
  );

  const plan = useMemo(() => {
    if (!selectedPersonaId) return null;
    return calculateAdvisorPlan(selectedPersonaId, budget, horizon, experience);
  }, [selectedPersonaId, budget, horizon, experience]);

  const handleSelectPersona = (id: PersonaId) => {
    const p = PERSONAS.find((item) => item.id === id);
    if (!p) return;
    setSelectedPersonaId(id);
    setBudget(p.defaultBudget);
    setHorizon(p.defaultHorizon);
    setExperience(p.defaultExperience);
    setStep('details');
  };

  useEffect(() => {
    if (step === 'result' && plan) {
      onPlanReady?.(plan);
    }
  }, [step, plan, onPlanReady]);

  const chartSegments = useMemo(() => {
    if (!plan) return [];
    return plan.lines.map((line) => ({
      label: line.bucket,
      value: line.amount,
      color: line.color,
    }));
  }, [plan]);

  const handleSaveToProfile = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (plan) {
      savePlanToProfile(plan);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  return (
    <section id="advisor" className="scroll-mt-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-3">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
            <Compass className="h-3.5 w-3.5" /> PERSONAL ADVISOR
          </Badge>
          <h2 className="text-2xl font-serif italic font-light tracking-tight text-white sm:text-3xl">
            Tell us who you are. We'll tell you where every rupee goes.
          </h2>
          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-zinc-400">
            Answer one question about yourself. FinAnchor builds a personalised investment plan across real estate, gold, and the share market — split into SIPs and trading — based on your budget, goals, and experience.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mt-6 flex items-center gap-2">
          {(['persona', 'details', 'result'] as const).map((s, idx) => {
            const stepOrder = ['persona', 'details', 'result'];
            const currentIndex = stepOrder.indexOf(step);
            const isCompleted = currentIndex > idx;
            const isCurrent = step === s;

            return (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-xl text-xs font-mono font-bold transition ${
                    isCurrent
                      ? 'bg-[#d4af37] text-black shadow-gold'
                      : isCompleted
                      ? 'bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40'
                      : 'bg-white/[0.04] text-zinc-500 border border-white/[0.06]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                {idx < 2 && (
                  <div
                    className={`h-0.5 w-8 rounded-full ${
                      isCompleted ? 'bg-[#d4af37]/40' : 'bg-white/[0.06]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* STEP 1: PERSONA SELECTOR */}
        {step === 'persona' && (
          <Card className="mt-6 animate-fade-up">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#d4af37]/20 text-xs font-mono font-bold text-[#d4af37]">
                1
              </span>
              <h3 className="text-lg font-serif italic text-white">Who are you?</h3>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Pick the profile that fits you best.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectPersona(p.id)}
                  className="group flex flex-col items-start rounded-xl border border-[#222222] bg-[#0c0c0c] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#d4af37]/50 hover:bg-[#121212] cursor-pointer"
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="mt-2 text-sm font-serif italic text-white">{p.label}</span>
                  <span className="mt-1 text-xs leading-relaxed text-zinc-400">{p.blurb}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#d4af37] opacity-0 transition group-hover:opacity-100">
                    Select <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* STEP 2: DETAILS ADJUSTMENT */}
        {step === 'details' && selectedPersona && (
          <Card className="mt-6 animate-fade-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#d4af37]/20 text-xs font-mono font-bold text-[#d4af37]">
                  2
                </span>
                <h3 className="text-lg font-serif italic text-white">Your details</h3>
              </div>
              <button
                onClick={() => setStep('persona')}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer font-mono uppercase tracking-wider"
              >
                <ArrowLeft className="h-3 w-3" /> Back
              </button>
            </div>

            {/* Persona Callout */}
            <div className="mt-4 rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] p-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedPersona.emoji}</span>
                <span className="text-sm font-serif italic text-white">{selectedPersona.label}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">{selectedPersona.advice}</p>
            </div>

            {/* Sliders Grid */}
            <div className="mt-6 grid gap-7 lg:grid-cols-3">
              {/* Budget */}
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <Wallet className="h-4 w-4 text-[#d4af37]" /> Monthly budget
                </label>
                <div className="mt-1 font-mono text-2xl font-bold text-white">
                  {formatINR(budget)}{' '}
                  <span className="text-xs font-normal text-zinc-500 font-sans">/mo</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={50000}
                  step={100}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="risk-slider mt-3"
                  style={
                    {
                      '--thumb-color': '#d4af37',
                      '--track-fill': '#d4af37',
                      '--track-fill-end': '#e6ca65',
                    } as React.CSSProperties
                  }
                />
                <div className="mt-1.5 flex justify-between text-[10px] font-mono text-zinc-500">
                  <span>₹200</span>
                  <span>₹50,000</span>
                </div>
              </div>

              {/* Time Horizon */}
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <Calendar className="h-4 w-4 text-[#d4af37]" /> Time horizon
                </label>
                <div className="mt-1 font-mono text-2xl font-bold text-white">
                  {horizon}{' '}
                  <span className="text-xs font-normal text-zinc-500 font-sans">
                    yr{horizon !== 1 ? 's' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={horizon}
                  onChange={(e) => setHorizon(Number(e.target.value))}
                  className="risk-slider mt-3"
                  style={
                    {
                      '--thumb-color': '#d4af37',
                      '--track-fill': '#d4af37',
                      '--track-fill-end': '#e6ca65',
                    } as React.CSSProperties
                  }
                />
                <div className="mt-1.5 flex justify-between text-[10px] font-mono text-zinc-500">
                  <span>1 yr</span>
                  <span>20 yr</span>
                </div>
              </div>

              {/* Experience */}
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <GraduationCap className="h-4 w-4 text-[#d4af37]" /> Experience
                </label>
                <div className="mt-3 flex flex-col gap-2">
                  {[
                    { v: 'beginner' as const, label: 'Beginner', desc: 'New to investing' },
                    { v: 'intermediate' as const, label: 'Intermediate', desc: 'Some experience' },
                    { v: 'advanced' as const, label: 'Advanced', desc: 'Active investor' },
                  ].map((exp) => (
                    <button
                      key={exp.v}
                      type="button"
                      onClick={() => setExperience(exp.v)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left transition cursor-pointer ${
                        experience === exp.v
                          ? 'border-[#d4af37]/60 bg-[#d4af37]/10'
                          : 'border-[#222222] bg-[#0c0c0c] hover:border-white/15'
                      }`}
                    >
                      <div>
                        <div
                          className={`text-xs font-semibold uppercase tracking-wider ${
                            experience === exp.v ? 'text-[#d4af37]' : 'text-zinc-200'
                          }`}
                        >
                          {exp.label}
                        </div>
                        <div className="text-[11px] text-zinc-400">{exp.desc}</div>
                      </div>
                      {experience === exp.v && <Check className="h-4 w-4 text-[#d4af37]" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-7 flex justify-end">
              <Button onClick={() => setStep('result')} size="lg">
                Show my plan <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 3: RESULT DASHBOARD */}
        {step === 'result' && plan && (
          <div className="mt-6 animate-fade-up">
            <Card className="overflow-hidden">
              {/* Result Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d4af37] font-mono">
                    <Lightbulb className="h-3.5 w-3.5" /> Your personalised plan
                  </div>
                  <p className="mt-1.5 max-w-2xl text-xs sm:text-sm leading-relaxed text-zinc-300">
                    {plan.summary}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setStep('details')}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer font-mono uppercase"
                  >
                    <ArrowLeft className="h-3 w-3" /> Adjust
                  </button>
                  <Button
                    onClick={handleSaveToProfile}
                    size="sm"
                    variant="outline"
                    className="border-[#d4af37]/40 text-[#d4af37]"
                  >
                    {savedSuccess ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#d4af37]" /> Plan Locked!
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" /> Save to Profile
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Chart & Breakdowns */}
              <div className="mt-6 grid gap-6 lg:grid-cols-5">
                {/* Donut Chart Column */}
                <div className="lg:col-span-2 flex flex-col items-center">
                  <DonutChart
                    segments={chartSegments}
                    size={240}
                    thickness={28}
                    centerLabel={formatCompactINR(plan.total)}
                    centerSub="per month"
                  />
                  <div className="mt-5 w-full space-y-2">
                    {plan.lines.map((line) => (
                      <div
                        key={line.bucket}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5"
                      >
                        <span
                          className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                          style={{ backgroundColor: line.color }}
                        />
                        <span className="flex-1 text-xs font-medium text-white">{line.bucket}</span>
                        <span className="font-mono text-xs text-zinc-400">{line.pct}%</span>
                        <span className="font-mono text-sm font-semibold text-white">
                          {formatINR(line.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Details Column */}
                <div className="lg:col-span-3 space-y-3">
                  {plan.lines.map((line) => (
                    <div
                      key={line.bucket}
                      className="rounded-xl border border-[#222222] bg-[#0c0c0c] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: line.color }}
                          />
                          <span className="text-sm font-serif italic text-white">{line.bucket}</span>
                        </div>
                        <span className="font-mono text-base font-bold" style={{ color: line.color }}>
                          {formatINR(line.amount)}
                          <span className="text-xs font-normal text-zinc-500 font-sans">/mo</span>
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                        <span className="font-semibold text-zinc-200">What to do: </span>
                        {line.what}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        <span className="font-semibold text-zinc-200">Why: </span>
                        {line.why}
                      </p>
                    </div>
                  ))}

                  {/* Warnings box */}
                  {plan.warnings.length > 0 && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                        <AlertTriangle className="h-3.5 w-3.5" /> Things to keep in mind
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {plan.warnings.map((w, idx) => (
                          <li key={idx} className="flex gap-2 text-xs leading-relaxed text-zinc-300">
                            <span className="text-amber-400">•</span> {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Caution box */}
                  <div className="rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-400">
                      <AlertTriangle className="h-3.5 w-3.5" /> {plan.persona.label}: Caution
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">{plan.persona.caution}</p>
                  </div>
                </div>
              </div>

              {/* Compounding Projections */}
              <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-[#222222] bg-gradient-to-br from-[#d4af37]/[0.05] to-transparent p-5 sm:grid-cols-3">
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">
                    In 1 year
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-[#d4af37]">
                    ≈ {formatCompactINR(plan.total * 12 * 1.12)}
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-500">@ 12% blended</div>
                </div>

                <div>
                  <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">
                    In {plan.horizon} yrs
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-[#d4af37]">
                    ≈ {formatCompactINR(calculateCompounding(plan.total * 12, 0.11, plan.horizon))}
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-500">SIP compounding</div>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">
                    If you skip it
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-red-400">₹0</div>
                  <div className="mt-0.5 text-xs text-zinc-500">Opportunity cost</div>
                </div>
              </div>

              {/* Ask AI Footer CTA */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.05] pt-5">
                <p className="flex items-center gap-2 text-xs text-zinc-400">
                  <TrendingUp className="h-3.5 w-3.5 text-[#d4af37]" /> Want a deeper, personalised answer? Ask the AI assistant below.
                </p>
                <Button
                  onClick={() => {
                    const el = document.getElementById('ai-chat');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  variant="outline"
                  size="sm"
                  className="border-[#d4af37]/40 text-[#d4af37]"
                >
                  Ask the AI <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
};
