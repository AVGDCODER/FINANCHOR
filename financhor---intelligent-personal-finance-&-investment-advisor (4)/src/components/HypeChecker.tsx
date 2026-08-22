import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Search,
  Sparkles,
  Flame,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Zap,
  Info,
  Lightbulb,
} from 'lucide-react';
import {
  COMPANY_METRICS,
  SAMPLE_TIPS,
  analyzeTip,
} from '../data/marketData';
import { CompanyMetric, HypeAnalysisResult, VerdictType } from '../types';
import { Card, Button, Badge } from './ui';
import { formatINR } from '../lib/utils';

const VERDICT_CONFIG: Record<
  VerdictType,
  {
    label: string;
    color: string;
    ring: string;
    bg: string;
    border: string;
    Icon: React.ElementType;
  }
> = {
  green: {
    label: 'Trustworthy & Sound',
    color: 'text-emerald-400',
    ring: 'ring-emerald-500/30',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    Icon: ShieldCheck,
  },
  yellow: {
    label: 'Caution Advised',
    color: 'text-amber-400',
    ring: 'ring-amber-500/30',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    Icon: ShieldAlert,
  },
  red: {
    label: 'High-Risk Hype / Warning',
    color: 'text-red-400',
    ring: 'ring-red-500/30',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    Icon: ShieldX,
  },
};

interface AIHypeResponse {
  verdict: VerdictType;
  score: number;
  summary: string;
  redFlags: string[];
  greenFlags: string[];
  realityCheck?: string;
  saferAlternatives?: string[];
  company?: string;
}

export const HypeChecker: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAiPowered, setIsAiPowered] = useState(false);
  const [result, setResult] = useState<HypeAnalysisResult | null>(null);
  const [aiExtras, setAiExtras] = useState<{
    realityCheck?: string;
    saferAlternatives?: string[];
  } | null>(null);

  const handleAnalyze = async (textToAnalyze = query) => {
    const text = textToAnalyze.trim();
    if (!text) return;

    setLoading(true);
    setIsAiPowered(false);
    setAiExtras(null);

    try {
      // Call real server-side Gemini 3.7 Flash AI endpoint
      const response = await fetch('/api/analyze-hype', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (response.ok) {
        const aiData: AIHypeResponse = await response.json();
        if (aiData && aiData.verdict) {
          const validatedVerdict: VerdictType =
            aiData.verdict === 'green' || aiData.verdict === 'yellow' || aiData.verdict === 'red'
              ? aiData.verdict
              : 'yellow';

          setResult({
            score: Math.min(100, Math.max(0, aiData.score || 50)),
            verdict: validatedVerdict,
            summary: aiData.summary || 'AI forensic scan completed.',
            redFlags: aiData.redFlags || [],
            greenFlags: aiData.greenFlags || [],
            company: aiData.company || undefined,
            signals: (aiData.redFlags || [])
              .map((flag, i) => ({
                id: `rf_${i}`,
                label: 'Red Flag',
                detail: flag,
                weight: -20,
              }))
              .concat(
                (aiData.greenFlags || []).map((flag, i) => ({
                  id: `gf_${i}`,
                  label: 'Positive Principle',
                  detail: flag,
                  weight: 15,
                }))
              ),
          });

          setAiExtras({
            realityCheck: aiData.realityCheck,
            saferAlternatives: aiData.saferAlternatives,
          });
          setIsAiPowered(true);
          setLoading(false);
          return;
        }
      }
      throw new Error('AI service fallback');
    } catch {
      // Graceful rule-based fallback if API is unreachable
      setResult(analyzeTip(text));
      setIsAiPowered(false);
    } finally {
      setLoading(false);
    }
  };

  const matchedCompany: CompanyMetric | null = useMemo(() => {
    if (!result?.company) return null;
    const cleanSym = result.company.toUpperCase().trim();
    return (
      COMPANY_METRICS.find(
        (c) => c.symbol.toUpperCase() === cleanSym || c.name.toUpperCase().includes(cleanSym)
      ) ?? null
    );
  }, [result]);

  return (
    <section id="hype" className="scroll-mt-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-3">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
            <Flame className="h-3.5 w-3.5 text-[#d4af37]" /> AI FORENSIC HYPE CHECKER
          </Badge>
          <h2 className="text-2xl font-serif italic font-light tracking-tight text-white sm:text-3xl">
            Paste the tip. Uncover the truth.
          </h2>
          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-zinc-400">
            Encountered a "guaranteed 100x" reel, telegram stock tip, or WhatsApp forward? Paste it here.
            Our real AI forensic engine scans the claim against valuation models, SEBI safeguards, and market fundamentals.
          </p>
        </div>

        {/* Search / Input Box */}
        <Card className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                placeholder='e.g. "Buy ZOMATO now! 100x returns guaranteed, only a few days left before breakout!!"'
                className="w-full rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] py-3.5 pl-11 pr-4 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
              />
            </div>
            <Button
              onClick={() => handleAnalyze()}
              loading={loading}
              size="lg"
              className="sm:px-7"
            >
              <Sparkles className="h-4 w-4" /> Run AI Audit
            </Button>
          </div>

          {/* Preset Sample Tips */}
          <div className="mt-3.5 flex flex-wrap gap-2">
            {SAMPLE_TIPS.map((tip, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQuery(tip);
                  handleAnalyze(tip);
                }}
                className="rounded-xl border border-[#262626] bg-[#0d0d0d] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#d4af37]/50 hover:text-[#d4af37] cursor-pointer"
              >
                {tip.length > 44 ? tip.slice(0, 44) + '…' : tip}
              </button>
            ))}
          </div>
        </Card>

        {/* Results Section */}
        {result && (
          <div className="mt-5 grid gap-5 lg:grid-cols-5 animate-fade-up">
            {/* Verdict Gauge Column */}
            <Card className="lg:col-span-2">
              {(() => {
                const conf = VERDICT_CONFIG[result.verdict];
                const Icon = conf.Icon;
                return (
                  <div
                    className={`flex flex-col items-center text-center rounded-2xl border p-6 ${conf.border} ${conf.bg}`}
                  >
                    <div
                      className={`relative flex h-20 w-20 items-center justify-center rounded-2xl ring-4 ${conf.ring} ${conf.bg}`}
                    >
                      <Icon className={`h-9 w-9 ${conf.color}`} />
                      {result.verdict === 'red' && (
                        <span className="absolute inset-0 rounded-2xl animate-pulse-ring bg-red-500/20" />
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-1.5">
                      {isAiPowered && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 inline-flex items-center gap-1">
                          <Zap className="h-2.5 w-2.5" /> GEMINI AI VERIFIED
                        </span>
                      )}
                    </div>

                    <div className={`mt-2 text-xl font-serif italic ${conf.color}`}>{conf.label}</div>
                    <div className="mt-1 text-[11px] uppercase tracking-wider font-mono text-zinc-400">
                      Safety Score
                    </div>
                    <div className="mt-1 font-mono text-3xl font-bold text-white">
                      {result.score}
                      <span className="text-base text-zinc-500">/100</span>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm leading-relaxed text-zinc-300">
                      {result.summary}
                    </p>
                  </div>
                );
              })()}

              {/* Red Flags List */}
              {result.redFlags.length > 0 && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-400 font-mono">
                    <Flame className="h-3.5 w-3.5" /> Identified Red Flags
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.redFlags.map((flag, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-red-500/10 border border-red-500/20 px-2.5 py-1 text-xs text-red-300"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Green Flags List */}
              {result.greenFlags.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d4af37] font-mono">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Sound Signals
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.greenFlags.map((flag, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20 px-2.5 py-1 text-xs text-[#d4af37]"
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Analysis Detail & Company Column */}
            <Card className="lg:col-span-3 space-y-4">
              {/* AI Reality Check Card */}
              {aiExtras?.realityCheck && (
                <div className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/[0.05] p-4">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4af37] font-semibold">
                    <Info className="h-4 w-4" /> Market Reality Check
                  </div>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-200">
                    {aiExtras.realityCheck}
                  </p>
                </div>
              )}

              {/* Safer Alternatives from AI */}
              {aiExtras?.saferAlternatives && aiExtras.saferAlternatives.length > 0 && (
                <div className="rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] p-4">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-300 font-semibold">
                    <Lightbulb className="h-4 w-4 text-[#d4af37]" /> Disciplined Alternatives
                  </div>
                  <ul className="mt-2.5 space-y-1.5">
                    {aiExtras.saferAlternatives.map((alt, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                        <span className="text-[#d4af37] font-mono">▸</span>
                        <span>{alt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {matchedCompany && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                    <ArrowRight className="h-3.5 w-3.5 text-[#d4af37]" /> Matched Market Metrics
                  </div>

                  {/* Company Card */}
                  <div className="mt-2.5 rounded-xl border border-[#262626] bg-gradient-to-br from-white/[0.03] to-transparent p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-serif italic text-white">
                            {matchedCompany.name}
                          </span>
                          <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
                            {matchedCompany.category}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-zinc-400">
                          {matchedCompany.symbol}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-lg font-semibold text-white">
                          {formatINR(matchedCompany.price)}
                        </div>
                        <div
                          className={`mt-0.5 inline-flex items-center gap-1 text-xs font-semibold ${
                            matchedCompany.oneMonthReturn >= 0
                              ? 'text-emerald-400'
                              : 'text-red-400'
                          }`}
                        >
                          {matchedCompany.oneMonthReturn >= 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {matchedCompany.oneMonthReturn >= 0 ? '+' : ''}
                          {matchedCompany.oneMonthReturn}% / 1m
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <MetricItem
                        label="P/E Ratio"
                        value={matchedCompany.pe > 0 ? String(matchedCompany.pe) : '—'}
                        tone={
                          matchedCompany.peSectorAvg > 0 &&
                          matchedCompany.pe > matchedCompany.peSectorAvg * 1.6
                            ? 'bad'
                            : matchedCompany.peSectorAvg > 0 &&
                              matchedCompany.pe < matchedCompany.peSectorAvg * 0.85
                            ? 'good'
                            : 'neutral'
                        }
                      />
                      <MetricItem
                        label="Sector P/E"
                        value={
                          matchedCompany.peSectorAvg > 0
                            ? String(matchedCompany.peSectorAvg)
                            : '—'
                        }
                        tone="neutral"
                      />
                      <MetricItem
                        label="Debt / Equity"
                        value={String(matchedCompany.debtToEquity)}
                        tone={matchedCompany.debtToEquity > 1 ? 'bad' : 'good'}
                      />
                      <MetricItem
                        label="1-Year Return"
                        value={`${matchedCompany.oneYearReturn >= 0 ? '+' : ''}${
                          matchedCompany.oneYearReturn
                        }%`}
                        tone={matchedCompany.oneYearReturn >= 0 ? 'good' : 'bad'}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Signals breakdown */}
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 font-mono">
                  <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" /> Signal Breakdown
                </div>

                {result.signals.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    No specific red or green flags detected. Tip appears neutral.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {result.signals.map((sig) => {
                      const isPositive = sig.weight > 0;
                      const Icon = isPositive ? CheckCircle2 : AlertTriangle;
                      return (
                        <div
                          key={sig.id}
                          className={`flex gap-3 rounded-xl border p-3 ${
                            isPositive
                              ? 'border-[#d4af37]/30 bg-[#d4af37]/[0.05]'
                              : 'border-red-500/20 bg-red-500/[0.06]'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-4 w-4 flex-shrink-0 ${
                              isPositive ? 'text-[#d4af37]' : 'text-red-400'
                            }`}
                          />
                          <div>
                            <div className="text-xs font-serif italic text-white">{sig.label}</div>
                            <div className="mt-0.5 text-xs leading-relaxed text-zinc-300">
                              {sig.detail}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
};

function MetricItem({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'good' | 'bad' | 'neutral';
}) {
  const toneClass =
    tone === 'good'
      ? 'text-emerald-400'
      : tone === 'bad'
      ? 'text-red-400'
      : 'text-zinc-200';

  return (
    <div className="rounded-xl border border-[#222222] bg-[#0c0c0c] px-3.5 py-2.5">
      <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
        {label}
      </div>
      <div className={`mt-1 font-mono text-sm sm:text-base font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}
