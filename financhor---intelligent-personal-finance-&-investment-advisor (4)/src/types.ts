export type PersonaId =
  | 'student'
  | 'housewife'
  | 'dailywage'
  | 'smallworker'
  | 'salaried'
  | 'freelancer'
  | 'business'
  | 'retiree';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Persona {
  id: PersonaId;
  label: string;
  emoji: string;
  blurb: string;
  defaultBudget: number;
  defaultHorizon: number;
  defaultExperience: ExperienceLevel;
  baseWeights: {
    realEstate: number;
    gold: number;
    sip: number;
    trading: number;
  };
  advice: string;
  caution: string;
}

export interface PlanAllocation {
  realEstate: number;
  gold: number;
  sip: number;
  trading: number;
}

export interface PlanLine {
  bucket: string;
  amount: number;
  pct: number;
  color: string;
  what: string;
  why: string;
}

export interface AdvisorPlan {
  persona: Persona;
  budget: number;
  horizon: number;
  experience: ExperienceLevel;
  allocation: PlanAllocation;
  lines: PlanLine[];
  total: number;
  summary: string;
  warnings: string[];
}

export type VerdictType = 'green' | 'yellow' | 'red';

export interface HypeSignal {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

export interface CompanyMetric {
  symbol: string;
  name: string;
  price: number;
  pe: number;
  peSectorAvg: number;
  debtToEquity: number;
  roe: number;
  revGrowthYoy: number;
  volatility: 'low' | 'medium' | 'high';
  category: 'Stock' | 'Index' | 'Crypto' | 'Fund' | 'Gold';
  oneMonthReturn: number;
  oneYearReturn: number;
}

export interface HypeAnalysisResult {
  verdict: VerdictType;
  score: number;
  signals: HypeSignal[];
  company: string | null;
  summary: string;
  redFlags: string[];
  greenFlags: string[];
}

export interface RiskCalculation {
  equityPct: number;
  debtPct: number;
  expectedCagr: number;
  bestCaseCagr: number;
  worstCaseCagr: number;
  expectedValue: number;
  bestCaseValue: number;
  worstCaseLoss: number;
  worstCaseValue: number;
  volatilityLabel: 'Low' | 'Moderate' | 'High' | 'Very High';
  riskScore: number;
  note: string;
}

export type AssetClass =
  | 'Equity'
  | 'Mutual Fund'
  | 'Fixed Deposit'
  | 'Cash'
  | 'Crypto'
  | 'Gold'
  | 'Other';

export interface Holding {
  id: string;
  name: string;
  assetClass: AssetClass;
  amount: number;
  expectedReturn?: number;
}

export interface PortfolioSummary {
  total: number;
  byClass: {
    assetClass: AssetClass;
    amount: number;
    pct: number;
  }[];
  projectedAnnual: number;
  projectedValue: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'investor' | 'verified_trader' | 'admin';
  isLegitVerified: boolean;
  twoFactorEnabled: boolean;
  passkeyEnabled: boolean;
  kycStatus: 'verified' | 'pending' | 'tier2_approved';
  createdAt: string;
  lastLoginAt: string;
  savedPlan?: AdvisorPlan;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  action: string;
  status: 'success' | 'alert' | 'blocked';
  ip: string;
  details: string;
}
