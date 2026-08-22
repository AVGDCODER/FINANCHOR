import React from 'react';
import {
  Compass,
  Bot,
  ShieldCheck,
  Gauge,
  ChartPie,
  Sparkles,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { Button, Badge } from './ui';

interface FeatureCard {
  id: string;
  icon: React.ElementType;
  title: string;
  desc: string;
}

const FEATURES: FeatureCard[] = [
  {
    id: 'advisor',
    icon: Compass,
    title: 'Personal Advisor',
    desc: 'Tell us who you are — student, homemaker, salaried — and get a rupee-by-rupee plan across real estate, gold, and the share market.',
  },
  {
    id: 'ai-chat',
    icon: Bot,
    title: 'AI Assistant',
    desc: 'A real AI tuned for Indian personal finance. Ask anything and get personalised, plain-English answers.',
  },
  {
    id: 'hype',
    icon: ShieldCheck,
    title: 'Hype Checker',
    desc: 'Paste any financial tip. Get a green, yellow, or red verdict backed by real market metrics.',
  },
  {
    id: 'risk',
    icon: Gauge,
    title: 'Risk Translator',
    desc: 'Slide your goal and see exactly how many rupees you could lose — not vague percentages.',
  },
  {
    id: 'portfolio',
    icon: ChartPie,
    title: 'One-Screen Net Worth',
    desc: 'Consolidate savings, FDs, and mutual funds into a single clean pie chart.',
  },
];

export const Hero: React.FC = () => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28 editorial-grid-bg">
      {/* Background Subtle Luxury Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full bg-[#d4af37]/10 blur-[140px]" />
      <div className="pointer-events-none absolute top-20 right-0 h-[320px] w-[320px] rounded-full bg-[#d4af37]/5 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          {/* Tagline Badge */}
          <div className="flex justify-center animate-fade-in">
            <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
              <Sparkles className="h-3.5 w-3.5" /> INVEST WITH CONFIDENCE, NOT HYPE
            </Badge>
          </div>

          {/* Heading */}
          <h1 className="mt-7 text-balance text-4xl font-serif italic font-light leading-[1.1] tracking-tight text-white sm:text-6xl animate-fade-up">
            Your money deserves{' '}
            <span className="block gold-gradient-text font-serif font-normal">a real plan.</span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mt-6 max-w-xl text-balance text-sm leading-relaxed text-zinc-300 sm:text-base animate-fade-up">
            FinAnchor asks one question, understands who you are, and tells you exactly where every rupee should go — across real estate, gold, and the share market. Backed by a real AI assistant. No jargon, no hype, no time wasted.
          </p>

          {/* Action CTAs */}
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-up">
            <Button
              onClick={() => scrollTo('advisor')}
              size="lg"
              className="w-full sm:w-auto"
            >
              <Compass className="h-4 w-4" /> Build my plan
            </Button>
            <Button
              onClick={() => scrollTo('ai-chat')}
              size="lg"
              variant="outline"
              className="w-full sm:w-auto"
            >
              <Bot className="h-4 w-4 text-[#d4af37]" /> Ask the AI
            </Button>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="group relative overflow-hidden rounded-2xl border border-[#222222] bg-[#0c0c0c] p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#d4af37]/40 hover:bg-[#121212] cursor-pointer"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d4af37]/15 text-[#d4af37] transition group-hover:bg-[#d4af37]/25">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-serif italic text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#d4af37] opacity-0 transition group-hover:opacity-100">
                Explore <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
