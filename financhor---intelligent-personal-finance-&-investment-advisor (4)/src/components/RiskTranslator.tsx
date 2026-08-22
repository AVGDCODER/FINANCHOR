import React, { useState, useMemo } from 'react';
import {
  Gauge,
  Target,
  Calendar,
  Shield,
  TrendingUp,
  TrendingDown,
  Info,
} from 'lucide-react';
import { RiskCalculation } from '../types';
import { Card, Badge } from './ui';
import { formatINR, formatPct, formatCompactINR } from '../lib/utils';

const PRESET_GOALS = [
  { label: 'Smartphone', amount: 30000 },
  { label: 'Laptop', amount: 80000 },
  { label: 'Europe Trip', amount: 200000 },
  { label: 'Car down payment', amount: 500000 },
  { label: 'Wedding', amount: 1500000 },
  { label: 'Home down payment', amount: 3000000 },
];

const HISTORIC_EQUITY_EXPECTED = 12;
const HISTORIC_EQUITY_BEST = 22;
const HISTORIC_EQUITY_WORST = -25;
const HISTORIC_DEBT_EXPECTED = 6.5;
const HISTORIC_DEBT_WORST = 4;

function calculateRisk(equityPct: number, goalAmount: number, horizonYears: number): RiskCalculation {
  const eq = Math.max(0, Math.min(100, equityPct));
  const debt = 100 - eq;

  const expectedCagr = (eq * HISTORIC_EQUITY_EXPECTED + debt * HISTORIC_DEBT_EXPECTED) / 100;
  const bestCaseCagr = (eq * HISTORIC_EQUITY_BEST + debt * HISTORIC_DEBT_EXPECTED) / 100;
  const worstCaseCagr = (eq * HISTORIC_EQUITY_WORST + debt * HISTORIC_DEBT_WORST) / 100;

  const expectedValue = Math.round(goalAmount * Math.pow(1 + expectedCagr / 100, horizonYears));
  const bestCaseValue = Math.round(goalAmount * Math.pow(1 + bestCaseCagr / 100, horizonYears));

  const worstCaseValue = Math.round(goalAmount * (1 + worstCaseCagr / 100));
  const worstCaseLoss = Math.round(goalAmount - worstCaseValue);

  const volatilityLabel: 'Low' | 'Moderate' | 'High' | 'Very High' =
    eq >= 75 ? 'Very High' : eq >= 55 ? 'High' : eq >= 30 ? 'Moderate' : 'Low';

  const riskScore = Math.round(eq);

  const note =
    eq >= 75
      ? `A ${eq}% equity mix means most of your money swings with the market. Great in bull years, but requires high emotional endurance during corrections.`
      : eq >= 40
      ? 'A balanced mix. You retain strong wealth compounding while fixed income protects your essential downside.'
      : 'A conservative mix. Downside is minimal, but capital growth will be modest — inflation may quietly erode real purchasing power.';

  return {
    equityPct: eq,
    debtPct: debt,
    expectedCagr,
    bestCaseCagr,
    worstCaseCagr,
    expectedValue,
    bestCaseValue,
    worstCaseLoss,
    worstCaseValue,
    volatilityLabel,
    riskScore,
    note,
  };
}

export const RiskTranslator: React.FC = () => {
  const [equityPct, setEquityPct] = useState<number>(60);
  const [goalAmount, setGoalAmount] = useState<number>(80000);
  const [horizonYears, setHorizonYears] = useState<number>(3);
  const [goalLabel, setGoalLabel] = useState<string>('Laptop');

  const outcome = useMemo(
    () => calculateRisk(equityPct, goalAmount, horizonYears),
    [equityPct, goalAmount, horizonYears]
  );

  const sliderThumbColor = equityPct >= 70 ? '#f87171' : equityPct >= 45 ? '#fbbf24' : '#16b083';

  return (
    <section id="risk" className="scroll-mt-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col items-start gap-3">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
            <Gauge className="h-3.5 w-3.5 text-[#d4af37]" /> RISK & SCENARIO ENGINE
          </Badge>
          <h2 className="text-2xl font-serif italic font-light tracking-tight text-white sm:text-3xl">
            "70% equity" means what, exactly?
          </h2>
          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-zinc-400">
            Percentages are abstract. Rupees are real. Slide your goal and equity mix to see exactly how many rupees you could lose in a bad market year — and what you could gain in a good one.
          </p>
        </div>

        {/* Interactive Controls Card */}
        <Card className="mt-6">
          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            {PRESET_GOALS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setGoalLabel(preset.label);
                  setGoalAmount(preset.amount);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                  goalLabel === preset.label
                    ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#d4af37]'
                    : 'border-[#262626] bg-[#0c0c0c] text-zinc-400 hover:text-white hover:border-zinc-600'
                }`}
              >
                <Target className="h-3 w-3" /> {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-7 grid gap-7 lg:grid-cols-2">
            {/* Goal Amount Slider */}
            <div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <Target className="h-4 w-4 text-[#d4af37]" /> Goal budget
                </label>
                <span className="font-mono text-lg font-bold text-white">
                  {formatINR(goalAmount)}
                </span>
              </div>
              <input
                type="range"
                min={5000}
                max={3000000}
                step={1000}
                value={goalAmount}
                onChange={(e) => setGoalAmount(Number(e.target.value))}
                className="risk-slider mt-4"
                style={
                  {
                    '--thumb-color': '#d4af37',
                    '--track-fill': '#d4af37',
                    '--track-fill-end': '#e6ca65',
                  } as React.CSSProperties
                }
              />
              <div className="mt-1.5 flex justify-between text-[10px] font-mono text-zinc-500">
                <span>₹5K</span>
                <span className="text-[#d4af37]">{goalLabel}</span>
                <span>₹30L</span>
              </div>
            </div>

            {/* Time Horizon Slider */}
            <div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  <Calendar className="h-4 w-4 text-[#d4af37]" /> Time horizon
                </label>
                <span className="font-mono text-lg font-bold text-white">
                  {horizonYears} yr{horizonYears !== 1 ? 's' : ''}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                value={horizonYears}
                onChange={(e) => setHorizonYears(Number(e.target.value))}
                className="risk-slider mt-4"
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
                <span className="text-zinc-400">{horizonYears} years</span>
                <span>20 yr</span>
              </div>
            </div>
          </div>

          {/* Equity Split Slider */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                <Gauge className="h-4 w-4 text-[#d4af37]" /> Equity allocation
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-bold text-[#d4af37]">
                  {formatPct(equityPct, 0)}
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  equity · {formatPct(100 - equityPct, 0)} debt
                </span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={equityPct}
              onChange={(e) => setEquityPct(Number(e.target.value))}
              className="risk-slider mt-4"
              style={
                {
                  '--thumb-color': '#d4af37',
                  '--track-fill': '#d4af37',
                  '--track-fill-end': '#e6ca65',
                } as React.CSSProperties
              }
            />
            <div className="mt-1.5 flex justify-between text-[10px] font-mono text-zinc-500">
              <span>All debt (safe)</span>
              <span className="font-medium text-[#d4af37]">
                Risk Rating: {outcome.volatilityLabel}
              </span>
              <span>All equity (aggressive)</span>
            </div>

            {/* 10-bar Risk Meter */}
            <div className="mt-3">
              <RiskMeter score={outcome.riskScore} />
            </div>
          </div>
        </Card>

        {/* Outcomes Grid */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5 animate-fade-up">
          {/* Main Outcome Card */}
          <Card className="lg:col-span-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                Real-World Outcome on {formatINR(goalAmount)}
              </h3>
              <span
                className={`rounded-lg px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider ${
                  outcome.volatilityLabel === 'Low'
                    ? 'bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30'
                    : outcome.volatilityLabel === 'Moderate'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-red-500/15 text-red-300 border border-red-500/30'
                }`}
              >
                {outcome.volatilityLabel} risk
              </span>
            </div>

            {/* Bad Year Card */}
            <div className="mt-5 rounded-xl border border-red-500/20 bg-gradient-to-br from-red-500/10 to-transparent p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-400 font-mono">
                <TrendingDown className="h-4 w-4" /> If the market drops this year
              </div>
              <div className="mt-2 flex items-end gap-3">
                <span className="font-mono text-3xl sm:text-4xl font-bold text-red-400">
                  −{formatINR(outcome.worstCaseLoss)}
                </span>
                <span className="mb-1 text-xs text-zinc-400">you could lose</span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-zinc-300">
                Your {formatINR(goalAmount)} {goalLabel.toLowerCase()} fund could shrink to{' '}
                <span className="font-semibold text-white">
                  {formatINR(outcome.worstCaseValue)}
                </span>{' '}
                in a single bad market year.
              </p>
            </div>

            {/* Growth Year Card */}
            <div className="mt-4 rounded-xl border border-[#d4af37]/30 bg-gradient-to-br from-[#d4af37]/10 to-transparent p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#d4af37] font-mono">
                <TrendingUp className="h-4 w-4" /> If markets compound over {horizonYears} yrs
              </div>
              <div className="mt-2 flex items-end gap-3">
                <span className="font-mono text-3xl font-bold text-[#d4af37]">
                  {formatINR(outcome.expectedValue)}
                </span>
                <span className="mb-1 text-xs text-zinc-400 font-mono">
                  expected · {formatINR(outcome.bestCaseValue)} best case
                </span>
              </div>
            </div>

            {/* Visual Spectrum Bar */}
            <RangeSpectrum outcome={outcome} goalAmount={goalAmount} />
          </Card>

          {/* Breakdown Stats Column */}
          <Card className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
              The Breakdown
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={TrendingDown}
                label="Bad-year loss"
                value={`−${formatINR(outcome.worstCaseLoss)}`}
                tone="bad"
              />
              <StatCard
                icon={TrendingUp}
                label="Expected CAGR"
                value={formatPct(outcome.expectedCagr)}
                sub="blended p.a."
                tone="good"
              />
              <StatCard
                icon={Shield}
                label="Debt cushion"
                value={formatPct(outcome.debtPct, 0)}
                sub="capital-protected"
                tone="neutral"
              />
              <StatCard
                icon={Gauge}
                label="Equity engine"
                value={formatPct(outcome.equityPct, 0)}
                sub="growth driver"
                tone="neutral"
              />
            </div>

            {/* Educational note */}
            <div className="flex gap-3 rounded-xl border border-[#262626] bg-[#0c0c0c] p-4">
              <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#d4af37]" />
              <p className="text-xs leading-relaxed text-zinc-300">{outcome.note}</p>
            </div>

            <div className="text-[10px] font-mono leading-relaxed text-zinc-500 uppercase tracking-wider">
              Assumptions: Equity historical CAGR ~12% expected / −25% worst drawdowns; Debt ~6.5% expected / 4% worst.
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  tone: 'good' | 'bad' | 'neutral';
}) {
  const toneClass =
    tone === 'good'
      ? 'text-emerald-400'
      : tone === 'bad'
      ? 'text-red-400'
      : 'text-white';

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className={`mt-2 font-mono text-xl font-bold ${toneClass}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-zinc-400">{sub}</div>}
    </div>
  );
}

function RiskMeter({ score }: { score: number }) {
  const bars = 10;
  const activeCount = Math.round((score / 100) * bars);

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-2.5 flex-1 gap-1 overflow-hidden rounded-full bg-white/[0.05] p-0.5">
        {Array.from({ length: bars }).map((_, idx) => (
          <div
            key={idx}
            className={`h-full flex-1 rounded-full transition-colors ${
              idx < activeCount
                ? idx < 4
                  ? 'bg-emerald-500'
                  : idx < 7
                  ? 'bg-amber-500'
                  : 'bg-red-500'
                : 'bg-white/[0.04]'
            }`}
          />
        ))}
      </div>
      <span className="font-mono text-sm font-semibold text-white">{score}</span>
    </div>
  );
}

function RangeSpectrum({
  outcome,
  goalAmount,
}: {
  outcome: RiskCalculation;
  goalAmount: number;
}) {
  const minVal = Math.min(outcome.worstCaseValue, goalAmount * 0.7);
  const maxVal = Math.max(outcome.bestCaseValue, goalAmount * 1.3);
  const range = maxVal - minVal || 1;

  const goalPct = ((goalAmount - minVal) / range) * 100;
  const worstPct = ((outcome.worstCaseValue - minVal) / range) * 100;
  const expPct = ((outcome.expectedValue - minVal) / range) * 100;
  const bestPct = ((outcome.bestCaseValue - minVal) / range) * 100;

  return (
    <div className="mt-5">
      <div className="relative h-3 rounded-full bg-white/[0.05]">
        {/* Gradient fill */}
        <div
          className="absolute top-0 h-full rounded-full bg-gradient-to-r from-red-500/70 via-amber-500/70 to-emerald-500/70"
          style={{
            left: `${worstPct}%`,
            width: `${Math.max(0, bestPct - worstPct)}%`,
          }}
        />

        {/* Markers */}
        <MarkerDot pct={worstPct} color="#f87171" />
        <MarkerDot pct={expPct} color="#fbbf24" />
        <MarkerDot pct={bestPct} color="#34d399" />

        {/* Goal Indicator Line */}
        <div
          className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 bg-white shadow-[0_0_8px_#ffffff]"
          style={{ left: `${goalPct}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-[11px] text-zinc-400">
        <span className="text-red-400">Worst ₹{formatCompactINR(outcome.worstCaseValue)}</span>
        <span className="text-amber-400">Expected ₹{formatCompactINR(outcome.expectedValue)}</span>
        <span className="text-emerald-400">Best ₹{formatCompactINR(outcome.bestCaseValue)}</span>
      </div>

      <div className="mt-1 text-center text-[11px] text-zinc-500">
        White vertical marker = your goal target of {formatCompactINR(goalAmount)}
      </div>
    </div>
  );
}

function MarkerDot({ pct, color }: { pct: number; color: string }) {
  return (
    <div
      className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#151822]"
      style={{ left: `${pct}%`, backgroundColor: color }}
    />
  );
}
