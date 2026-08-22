import { Persona, PersonaId, ExperienceLevel, AdvisorPlan, PlanLine } from '../types';

export const PERSONAS: Persona[] = [
  {
    id: 'student',
    label: 'Student',
    emoji: '🎓',
    blurb: 'Small stipend, high time horizon, learning the ropes.',
    defaultBudget: 2000,
    defaultHorizon: 7,
    defaultExperience: 'beginner',
    baseWeights: { realEstate: 0, gold: 10, sip: 80, trading: 10 },
    advice:
      'Your biggest asset is time. Start a tiny SIP in a Nifty 50 index fund — even ₹500/month builds the habit and compounds for decades. Avoid trading until you understand markets.',
    caution:
      'Do not put money you need for fees or rent into the market. Only invest what you can leave alone for 3+ years.',
  },
  {
    id: 'housewife',
    label: 'Homemaker',
    emoji: '🏡',
    blurb: 'Manages household savings, values security and gold.',
    defaultBudget: 3000,
    defaultHorizon: 5,
    defaultExperience: 'beginner',
    baseWeights: { realEstate: 5, gold: 35, sip: 55, trading: 5 },
    advice:
      'Gold has been a trusted store of value for Indian households. Keep a meaningful gold allocation (Sovereign Gold Bonds or digital gold) alongside a conservative SIP in balanced funds.',
    caution:
      'Stay away from intraday trading and "tip" groups. Your priority is preserving family savings, not chasing quick wins.',
  },
  {
    id: 'dailywage',
    label: 'Daily-wage earner',
    emoji: '🛠️',
    blurb: 'Irregular income, cannot afford to lose capital.',
    defaultBudget: 500,
    defaultHorizon: 3,
    defaultExperience: 'beginner',
    baseWeights: { realEstate: 0, gold: 15, sip: 80, trading: 5 },
    advice:
      'First build a small emergency fund in a savings account or recurring deposit. Then start a micro-SIP (₹100–₹500/month) in a liquid or balanced fund. Gold in tiny digital amounts can be a safety net.',
    caution:
      'Never invest tomorrow\'s wages. Build a ₹5,000–₹10,000 cash cushion before touching markets.',
  },
  {
    id: 'smallworker',
    label: 'Small-scale worker',
    emoji: '👷',
    blurb: 'Modest steady income, needs low-risk growth.',
    defaultBudget: 1500,
    defaultHorizon: 5,
    defaultExperience: 'beginner',
    baseWeights: { realEstate: 5, gold: 20, sip: 70, trading: 5 },
    advice:
      'Split your monthly investable surplus between a recurring deposit/SIP in a balanced fund and digital gold. Keep it simple — one SIP, one gold allocation.',
    caution:
      'Avoid lump-sum bets on single stocks. Consistency matters more than timing.',
  },
  {
    id: 'salaried',
    label: 'Salaried professional',
    emoji: '💼',
    blurb: 'Steady income, can plan long-term goals.',
    defaultBudget: 8000,
    defaultHorizon: 10,
    defaultExperience: 'intermediate',
    baseWeights: { realEstate: 15, gold: 15, sip: 60, trading: 10 },
    advice:
      'Maximize SIPs in diversified equity funds first. Add a gold allocation for inflation hedge. Real estate can be a long-term goal — start a dedicated fund for the down payment.',
    caution:
      'Do not over-leverage for real estate. Keep EMI under 30% of in-hand salary.',
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    emoji: '💻',
    blurb: 'Variable income, needs flexible investing.',
    defaultBudget: 5000,
    defaultHorizon: 7,
    defaultExperience: 'intermediate',
    baseWeights: { realEstate: 10, gold: 20, sip: 60, trading: 10 },
    advice:
      'Build a 3-month expense buffer first. Then use step-up SIPs — invest more in good months, pause in lean ones. Gold adds stability against income swings.',
    caution:
      'Your income is already volatile. Do not add trading volatility on top until your emergency fund is solid.',
  },
  {
    id: 'business',
    label: 'Business owner',
    emoji: '🏢',
    blurb: 'Higher risk appetite, capital to deploy.',
    defaultBudget: 15000,
    defaultHorizon: 8,
    defaultExperience: 'advanced',
    baseWeights: { realEstate: 25, gold: 15, sip: 45, trading: 15 },
    advice:
      'Diversify away from your own business risk. Allocate to real estate (REITs or a rental property) and a broad SIP. If you trade, limit it to a fixed small percentage of surplus.',
    caution:
      'Never mix business cash flow with investment capital. Keep a clear firewall.',
  },
  {
    id: 'retiree',
    label: 'Retiree / Senior',
    emoji: '🧓',
    blurb: 'Preserving capital, needs steady income.',
    defaultBudget: 10000,
    defaultHorizon: 5,
    defaultExperience: 'intermediate',
    baseWeights: { realEstate: 20, gold: 25, sip: 50, trading: 5 },
    advice:
      'Prioritize capital safety — Senior Citizens Savings Scheme, POMIS, and debt funds. Keep a small equity SIP for inflation-beating growth. Gold provides liquidity in emergencies.',
    caution:
      'Avoid equity exposure beyond 30%. A market crash just before you need the money is the biggest risk.',
  },
];

export const BUCKET_COLORS = {
  realEstate: '#6366f1',
  gold: '#fbbf24',
  sip: '#16b083',
  trading: '#f87171',
};

const EXP_MULTIPLIERS: Record<ExperienceLevel, number> = {
  beginner: 0.4,
  intermediate: 1.0,
  advanced: 1.4,
};

const HORIZON_RE_BOOST = 0.5;

export function calculateAdvisorPlan(
  personaId: PersonaId,
  budget: number,
  horizon: number,
  experience: ExperienceLevel
): AdvisorPlan {
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];
  const w = { ...persona.baseWeights };

  // Adjust trading based on experience
  w.trading = Math.round(w.trading * EXP_MULTIPLIERS[experience]);

  // Adjust real estate for long horizons (>5 years)
  const horizonBoost = Math.max(0, horizon - 5) * HORIZON_RE_BOOST;
  w.realEstate = Math.round(w.realEstate + horizonBoost * (w.realEstate > 0 ? 1 : 0));

  // If beginner, move spare trading points into SIP
  if (experience === 'beginner') {
    w.sip += persona.baseWeights.trading - w.trading;
  }

  // If short horizon (<3 years), increase gold for stability and reduce equity
  if (horizon < 3) {
    const shift = Math.round(w.sip * 0.3);
    w.sip -= shift;
    w.gold += shift;
  }

  // Normalize to 100%
  const totalWeight = w.realEstate + w.gold + w.sip + w.trading;
  const allocation = {
    realEstate: Math.round((w.realEstate / totalWeight) * 100),
    gold: Math.round((w.gold / totalWeight) * 100),
    sip: Math.round((w.sip / totalWeight) * 100),
    trading: 0,
  };
  allocation.trading = 100 - allocation.realEstate - allocation.gold - allocation.sip;
  if (allocation.trading < 0) {
    allocation.sip += allocation.trading;
    allocation.trading = 0;
  }

  const lines: PlanLine[] = [
    {
      bucket: 'SIP (Share Market)',
      amount: Math.round((budget * allocation.sip) / 100),
      pct: allocation.sip,
      color: BUCKET_COLORS.sip,
      what: 'Monthly SIP in a diversified equity mutual fund (e.g. Nifty 50 index fund or flexi-cap fund).',
      why:
        allocation.sip >= 50
          ? 'Your core growth engine. Rupee-cost averaging smooths market volatility over time.'
          : 'A steady growth component that benefits from long-term compounding.',
    },
    {
      bucket: 'Gold',
      amount: Math.round((budget * allocation.gold) / 100),
      pct: allocation.gold,
      color: BUCKET_COLORS.gold,
      what: 'Sovereign Gold Bonds or digital gold (avoid physical gold — making charges eat returns).',
      why: 'Gold is a crisis hedge and inflation shield — it tends to rise when equity falls.',
    },
    {
      bucket: 'Real Estate',
      amount: Math.round((budget * allocation.realEstate) / 100),
      pct: allocation.realEstate,
      color: BUCKET_COLORS.realEstate,
      what:
        allocation.realEstate > 0
          ? 'Start a dedicated down-payment fund (arbitrage or liquid fund) OR explore REITs for fractional exposure.'
          : 'Skip for now — real estate needs large lump sums. Build the habit first with SIPs and gold.',
      why:
        allocation.realEstate > 0
          ? 'Real estate is a long-horizon, capital-intensive asset. Start small and patient.'
          : 'At your current budget, real estate is not practical. Focus on liquid, low-ticket assets.',
    },
    {
      bucket: 'Trading (Share Market)',
      amount: Math.round((budget * allocation.trading) / 100),
      pct: allocation.trading,
      color: BUCKET_COLORS.trading,
      what:
        allocation.trading > 0
          ? 'Direct stock trading — only with a strict stop-loss and a fixed small capital you can afford to lose.'
          : 'No direct trading yet. Build knowledge first — paper-trade for 3 months before risking real money.',
      why:
        allocation.trading > 0
          ? 'A small, controlled slice for active bets. Keep it capped — trading is high-risk.'
          : 'Trading without experience is gambling. Protect your capital first.',
    },
  ];

  const warnings: string[] = [];
  if (experience === 'beginner' && allocation.trading > 0) {
    warnings.push('You marked yourself a beginner — even this small trading slice is risky. Consider paper-trading first.');
  }
  if (horizon < 3 && allocation.sip > 40) {
    warnings.push('Your horizon is short. Equity can fall in the near term — keep an emergency fund separate from this.');
  }
  if (budget < 1000) {
    warnings.push('With a small budget, the habit matters more than the amount. Consistency over years is what builds wealth.');
  }
  if (persona.id === 'dailywage' || persona.id === 'smallworker') {
    warnings.push('Build a ₹5,000–₹10,000 emergency cash cushion before investing. Irregular income needs a buffer.');
  }
  if (persona.id === 'retiree' && allocation.sip + allocation.trading > 35) {
    warnings.push('As a retiree, keep equity exposure conservative. A market crash before you need funds is the key risk.');
  }

  const summary = `Based on your profile as a ${persona.label.toLowerCase()} with ₹${budget.toLocaleString(
    'en-IN'
  )}/month, a ${horizon}-year horizon, and ${experience} experience, here is where every rupee should go.`;

  return {
    persona,
    budget,
    horizon,
    experience,
    allocation,
    lines,
    total: budget,
    summary,
    warnings,
  };
}

export function calculateCompounding(annualInvestment: number, rate: number, years: number): number {
  return Math.round(annualInvestment * (((Math.pow(1 + rate, years) - 1) / rate) * (1 + rate)));
}
