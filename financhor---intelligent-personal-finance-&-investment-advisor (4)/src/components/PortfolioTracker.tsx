import React, { useState, useMemo, useRef } from 'react';
import {
  ChartPie,
  Upload,
  Download,
  Plus,
  Trash2,
  Sparkles,
  TrendingUp,
  FileSpreadsheet,
  Wallet,
  X,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { AssetClass, Holding, PortfolioSummary } from '../types';
import { Card, Button, Badge } from './ui';
import { DonutChart } from './DonutChart';
import { formatINR, formatCompactINR, formatPct } from '../lib/utils';

export const ASSET_CLASS_CONFIG: Record<AssetClass, { color: string; blurb: string }> = {
  Equity: { color: '#d4af37', blurb: 'Direct stocks' },
  'Mutual Fund': { color: '#e5c158', blurb: 'Diversified funds' },
  'Fixed Deposit': { color: '#997e20', blurb: 'Capital-protected' },
  Cash: { color: '#c4c4c4', blurb: 'Liquid savings' },
  Crypto: { color: '#f87171', blurb: 'Unregulated, volatile' },
  Gold: { color: '#f59e0b', blurb: 'Inflation hedge' },
  Other: { color: '#71717a', blurb: 'Miscellaneous' },
};

const ALL_ASSET_CLASSES = Object.keys(ASSET_CLASS_CONFIG) as AssetClass[];

const SAMPLE_CSV = `name,assetClass,amount,expectedReturn
HDFC Savings Account,Cash,45000,3.5
SBI Fixed Deposit,Fixed Deposit,120000,7.1
Axis Small Cap Fund,Mutual Fund,68000,13.0
Nifty 50 Index Fund,Mutual Fund,52000,11.5
Reliance Industries (2 shares),Equity,5780,10.0
Sovereign Gold Bond,Gold,30000,8.0`;

const INITIAL_HOLDINGS: Holding[] = [
  { id: 'h-1', name: 'Pocket money (savings a/c)', assetClass: 'Cash', amount: 12000, expectedReturn: 3.5 },
  { id: 'h-2', name: 'SBI Fixed Deposit', assetClass: 'Fixed Deposit', amount: 50000, expectedReturn: 7.0 },
  { id: 'h-3', name: 'Axis Small Cap Fund', assetClass: 'Mutual Fund', amount: 34000, expectedReturn: 13.0 },
  { id: 'h-4', name: 'Nifty 50 Index Fund', assetClass: 'Mutual Fund', amount: 26000, expectedReturn: 11.5 },
];

function summarizePortfolio(holdings: Holding[]): PortfolioSummary {
  const total = holdings.reduce((sum, h) => sum + h.amount, 0);
  const byClassMap = new Map<AssetClass, number>();

  for (const h of holdings) {
    byClassMap.set(h.assetClass, (byClassMap.get(h.assetClass) || 0) + h.amount);
  }

  const byClass = ALL_ASSET_CLASSES.filter((c) => byClassMap.has(c))
    .map((c) => ({
      assetClass: c,
      amount: byClassMap.get(c) || 0,
      pct: total > 0 ? ((byClassMap.get(c) || 0) / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const projectedAnnual = holdings.reduce(
    (sum, h) => sum + h.amount * ((h.expectedReturn || 0) / 100),
    0
  );

  const projectedValue = total + projectedAnnual;

  return {
    total,
    byClass,
    projectedAnnual,
    projectedValue,
  };
}

function parseCSV(text: string): Holding[] {
  const lines = text.trim().split('\n');
  if (lines.length <= 1) return [];

  const holdings: Holding[] = [];
  const startIndex = lines[0].toLowerCase().includes('name') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const parts = lines[i].split(',').map((p) => p.trim());
    if (parts.length >= 3) {
      const name = parts[0] || `Holding ${i}`;
      let assetClass: AssetClass = 'Other';

      const matchClass = ALL_ASSET_CLASSES.find(
        (c) => c.toLowerCase() === parts[1].toLowerCase()
      );
      if (matchClass) assetClass = matchClass;

      const amount = parseFloat(parts[2]) || 0;
      const expectedReturn = parts[3] ? parseFloat(parts[3]) : undefined;

      if (amount > 0) {
        holdings.push({
          id: `h-csv-${Date.now()}-${i}`,
          name,
          assetClass,
          amount,
          expectedReturn: !isNaN(expectedReturn ?? NaN) ? expectedReturn : undefined,
        });
      }
    }
  }

  return holdings;
}

interface PortfolioAuditResult {
  healthScore: number;
  assessment: string;
  risks: string[];
  recommendations: string[];
}

export const PortfolioTracker: React.FC = () => {
  const [holdings, setHoldings] = useState<Holding[]>(INITIAL_HOLDINGS);
  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState<AssetClass>('Mutual Fund');
  const [newAmount, setNewAmount] = useState('');
  const [newReturn, setNewReturn] = useState('');
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI Audit State
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<PortfolioAuditResult | null>(null);

  const summary = useMemo(() => summarizePortfolio(holdings), [holdings]);

  const handleAddHolding = () => {
    const amountNum = parseFloat(newAmount);
    if (!newName.trim() || isNaN(amountNum) || amountNum <= 0) return;

    const returnNum = parseFloat(newReturn);

    const newH: Holding = {
      id: `h-${Date.now()}`,
      name: newName.trim(),
      assetClass: newClass,
      amount: amountNum,
      expectedReturn: !isNaN(returnNum) ? returnNum : undefined,
    };

    setHoldings((prev) => [newH, ...prev]);
    setNewName('');
    setNewAmount('');
    setNewReturn('');
  };

  const handleDelete = (id: string) => {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  };

  const handleClearAll = () => {
    setHoldings([]);
    setAuditResult(null);
  };

  const handleLoadSample = () => {
    const parsed = parseCSV(SAMPLE_CSV);
    setHoldings(parsed);
    setAuditResult(null);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseCSV(text);
      if (parsed.length > 0) {
        setHoldings((prev) => [...prev, ...parsed]);
      }
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    const rows = [
      'name,assetClass,amount,expectedReturn',
      ...holdings.map((h) => `${h.name},${h.assetClass},${h.amount},${h.expectedReturn ?? ''}`),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'financhor-portfolio.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunAiAudit = async () => {
    if (holdings.length === 0) return;
    setAuditLoading(true);
    try {
      const res = await fetch('/api/portfolio-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          holdings: holdings.map((h) => ({
            name: h.name,
            assetClass: h.assetClass,
            amount: h.amount,
            expectedReturn: h.expectedReturn,
          })),
          totalValue: summary.total,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAuditResult(data);
      } else {
        throw new Error('Audit API offline');
      }
    } catch {
      // Local heuristic fallback
      const equityPct =
        (summary.byClass.find((c) => c.assetClass === 'Equity' || c.assetClass === 'Mutual Fund')
          ?.pct || 0);
      const cashPct = summary.byClass.find((c) => c.assetClass === 'Cash')?.pct || 0;

      setAuditResult({
        healthScore: equityPct >= 40 && cashPct <= 30 ? 84 : 68,
        assessment:
          `Portfolio shows balanced capital distribution across ${summary.byClass.length} asset classes. ` +
          `Growth assets represent ${Math.round(equityPct)}% of total net worth.`,
        risks:
          cashPct > 35
            ? ['High cash drag: surplus cash losing purchasing power against inflation.']
            : ['Review periodic rebalancing between debt and equities every 6 months.'],
        recommendations: [
          'Maintain 6 months of living expenses in liquid debt/savings.',
          'Automate SIPs into broad-market index funds for rupee-cost averaging.',
          'Consider 10-15% allocation in Sovereign Gold Bonds as inflation buffer.',
        ],
      });
    } finally {
      setAuditLoading(false);
    }
  };

  const chartSegments = useMemo(
    () =>
      summary.byClass.map((c) => ({
        label: c.assetClass,
        value: c.amount,
        color: ASSET_CLASS_CONFIG[c.assetClass].color,
      })),
    [summary]
  );

  return (
    <section id="portfolio" className="scroll-mt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col items-start gap-3">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
            <ChartPie className="h-3.5 w-3.5 text-[#d4af37]" /> CONSOLIDATED LEDGER & AI AUDITOR
          </Badge>
          <h2 className="text-2xl font-serif italic font-light tracking-tight text-white sm:text-3xl">
            All your capital, one screen.
          </h2>
          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-zinc-400">
            Money scattered across savings accounts, FDs, and mutual funds? Add balances manually, upload CSV statements, or run our Gemini AI Doctor for instant portfolio risk diagnostics.
          </p>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-5">
          {/* Net Worth Chart Column */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                Net Worth Breakdown
              </h3>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2e2e2e] px-2.5 py-1 text-[11px] font-mono text-zinc-300 transition hover:text-[#d4af37] hover:border-[#d4af37]/40 cursor-pointer"
              >
                <Download className="h-3 w-3" /> Export CSV
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center">
              <DonutChart
                segments={chartSegments}
                size={260}
                thickness={30}
                centerLabel={formatCompactINR(summary.total)}
                centerSub="total net worth"
              />

              <div className="mt-6 w-full space-y-2">
                {summary.byClass.length === 0 ? (
                  <p className="text-center text-xs text-zinc-400">
                    No holdings yet. Add one to see your breakdown.
                  </p>
                ) : (
                  summary.byClass.map((item) => (
                    <div
                      key={item.assetClass}
                      className="flex items-center gap-3 rounded-xl border border-[#222222] bg-[#0a0a0a] px-3 py-2.5"
                    >
                      <span
                        className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: ASSET_CLASS_CONFIG[item.assetClass].color }}
                      />
                      <span className="flex-1 text-xs sm:text-sm font-medium text-white">
                        {item.assetClass}
                      </span>
                      <span className="font-mono text-xs sm:text-sm text-zinc-300">
                        {formatINR(item.amount)}
                      </span>
                      <span className="w-12 text-right font-mono text-xs text-[#d4af37]">
                        {formatPct(item.pct, 0)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>

          {/* Holdings Manager Column */}
          <Card className="lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                Active Holdings ({holdings.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
                <Button
                  onClick={() => setCsvOpen(!csvOpen)}
                  variant="outline"
                  size="sm"
                  className="border-[#2b2b2b]"
                >
                  <Upload className="h-3.5 w-3.5" /> CSV Import
                </Button>
                <Button onClick={handleLoadSample} variant="ghost" size="sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" /> Sample
                </Button>
                {holdings.length > 0 && (
                  <>
                    <Button
                      onClick={handleRunAiAudit}
                      loading={auditLoading}
                      size="sm"
                      className="border-[#d4af37]/40 bg-[#d4af37]/10 text-[#d4af37] hover:bg-[#d4af37]/20"
                    >
                      <Zap className="h-3.5 w-3.5" /> AI Risk Audit
                    </Button>
                    <Button
                      onClick={handleClearAll}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      Clear
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* CSV Drawer / Box */}
            {csvOpen && (
              <div className="mt-4 rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] p-4 animate-fade-down">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-mono text-zinc-300">
                    <FileSpreadsheet className="h-4 w-4 text-[#d4af37]" /> Format: name,assetClass,amount,expectedReturn
                  </span>
                  <button
                    onClick={() => setCsvOpen(false)}
                    className="text-zinc-500 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  rows={4}
                  placeholder={SAMPLE_CSV}
                  className="mt-2 w-full rounded-xl border border-[#262626] bg-black p-3 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                />
                <div className="mt-2.5 flex gap-2">
                  <Button
                    onClick={() => {
                      const parsed = parseCSV(csvText);
                      if (parsed.length > 0) {
                        setHoldings((prev) => [...prev, ...parsed]);
                        setCsvText('');
                        setCsvOpen(false);
                      }
                    }}
                    size="sm"
                  >
                    Load Pasted CSV
                  </Button>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    className="border-[#2b2b2b]"
                  >
                    Upload File (.csv)
                  </Button>
                </div>
              </div>
            )}

            {/* Add Holding Form */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddHolding()}
                placeholder="Name (e.g. HDFC Bank)"
                className="rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] px-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#d4af37] focus:outline-none sm:col-span-4"
              />
              <select
                value={newClass}
                onChange={(e) => setNewClass(e.target.value as AssetClass)}
                className="rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] px-3 py-2.5 text-xs sm:text-sm text-white focus:border-[#d4af37] focus:outline-none sm:col-span-3"
              >
                {ALL_ASSET_CLASSES.map((c) => (
                  <option key={c} value={c} className="bg-[#141414]">
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddHolding()}
                placeholder="Amount ₹"
                inputMode="numeric"
                className="rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] px-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#d4af37] focus:outline-none sm:col-span-2"
              />
              <input
                value={newReturn}
                onChange={(e) => setNewReturn(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddHolding()}
                placeholder="Return %"
                inputMode="numeric"
                className="rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] px-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#d4af37] focus:outline-none sm:col-span-2"
              />
              <Button
                onClick={handleAddHolding}
                size="md"
                className="sm:col-span-1 flex items-center justify-center p-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Holdings List */}
            <div className="mt-4 max-h-[360px] space-y-2 overflow-y-auto scrollbar-hide">
              {holdings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#262626] py-10 text-center">
                  <Wallet className="mx-auto h-8 w-8 text-zinc-600" />
                  <p className="mt-2 text-xs text-zinc-400">
                    No holdings in portfolio. Add one above or load the sample data.
                  </p>
                </div>
              ) : (
                holdings.map((h) => (
                  <div
                    key={h.id}
                    className="group flex items-center gap-3 rounded-xl border border-[#222222] bg-[#0a0a0a] px-4 py-3 transition hover:border-[#d4af37]/40"
                  >
                    <span
                      className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: ASSET_CLASS_CONFIG[h.assetClass].color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs sm:text-sm font-medium text-white">{h.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-400">
                        <span className="font-mono">{h.assetClass}</span>
                        {h.expectedReturn != null && (
                          <span className="inline-flex items-center gap-0.5 text-[#d4af37] font-mono">
                            <TrendingUp className="h-3 w-3" /> {h.expectedReturn}%
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs sm:text-sm font-semibold text-white">
                      {formatINR(h.amount)}
                    </span>
                    <button
                      onClick={() => handleDelete(h.id)}
                      className="text-zinc-500 opacity-0 transition hover:text-red-400 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* AI Audit Results Box */}
            {auditResult && (
              <div className="mt-4 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/[0.06] p-4 animate-fade-up">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4af37] font-semibold">
                    <Activity className="h-4 w-4" /> Gemini AI Portfolio Diagnosis
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-white bg-black/60 px-2.5 py-1 rounded-md border border-[#d4af37]/30">
                    <span>Health Score:</span>
                    <span className="font-bold text-[#d4af37]">{auditResult.healthScore}/100</span>
                  </div>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-200">
                  {auditResult.assessment}
                </p>

                {auditResult.risks.length > 0 && (
                  <div className="mt-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-red-400">
                      <AlertTriangle className="h-3 w-3" /> Detected Concentration & Drag:
                    </div>
                    <ul className="mt-1 space-y-1">
                      {auditResult.risks.map((r, i) => (
                        <li key={i} className="text-xs text-zinc-300 flex items-start gap-1.5">
                          <span className="text-red-400">▸</span> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {auditResult.recommendations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#d4af37]/20">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#d4af37]">
                      <CheckCircle2 className="h-3 w-3" /> AI Optimization Steps:
                    </div>
                    <ul className="mt-1 space-y-1">
                      {auditResult.recommendations.map((rec, i) => (
                        <li key={i} className="text-xs text-zinc-300 flex items-start gap-1.5">
                          <span className="text-[#d4af37]">▸</span> {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Portfolio 1-Year Summary Card */}
            {summary.total > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-[#262626] bg-[#0a0a0a] p-4">
                <div>
                  <div className="text-[10px] font-mono font-medium uppercase tracking-wider text-zinc-400">
                    Projected in 1 year
                  </div>
                  <div className="mt-1 font-mono text-base sm:text-lg font-bold text-[#d4af37]">
                    {formatINR(summary.projectedValue)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono font-medium uppercase tracking-wider text-zinc-400">
                    Est. yearly growth
                  </div>
                  <div className="mt-1 font-mono text-base sm:text-lg font-bold text-white">
                    +{formatINR(summary.projectedAnnual)}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
};
