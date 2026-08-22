import { CompanyMetric, HypeAnalysisResult, HypeSignal } from '../types';

export const COMPANY_METRICS: CompanyMetric[] = [
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors',
    price: 945.2,
    pe: 11.4,
    peSectorAvg: 18.2,
    debtToEquity: 1.1,
    roe: 18.6,
    revGrowthYoy: 11.2,
    volatility: 'high',
    category: 'Stock',
    oneMonthReturn: 6.4,
    oneYearReturn: 42.1,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank',
    price: 1680.5,
    pe: 19.2,
    peSectorAvg: 17.8,
    debtToEquity: 0,
    roe: 17.1,
    revGrowthYoy: 18.4,
    volatility: 'low',
    category: 'Stock',
    oneMonthReturn: 1.2,
    oneYearReturn: 12.8,
  },
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries',
    price: 2890.1,
    pe: 24.6,
    peSectorAvg: 22.1,
    debtToEquity: 0.42,
    roe: 9.1,
    revGrowthYoy: 8.9,
    volatility: 'medium',
    category: 'Stock',
    oneMonthReturn: -1.8,
    oneYearReturn: 7.4,
  },
  {
    symbol: 'ZOMATO',
    name: 'Zomato',
    price: 198.4,
    pe: 240.5,
    peSectorAvg: 35.0,
    debtToEquity: 0.02,
    roe: 1.2,
    revGrowthYoy: 52.8,
    volatility: 'high',
    category: 'Stock',
    oneMonthReturn: 14.5,
    oneYearReturn: 128.4,
  },
  {
    symbol: 'NIFTY50',
    name: 'Nifty 50 Index',
    price: 24180.0,
    pe: 22.1,
    peSectorAvg: 22.1,
    debtToEquity: 0,
    roe: 14.0,
    revGrowthYoy: 9.5,
    volatility: 'medium',
    category: 'Index',
    oneMonthReturn: 2.1,
    oneYearReturn: 22.0,
  },
  {
    symbol: 'BITCOIN',
    name: 'Bitcoin',
    price: 6120000.0,
    pe: 0,
    peSectorAvg: 0,
    debtToEquity: 0,
    roe: 0,
    revGrowthYoy: 0,
    volatility: 'high',
    category: 'Crypto',
    oneMonthReturn: -8.2,
    oneYearReturn: 96.0,
  },
  {
    symbol: 'SAFEMUTUAL',
    name: 'Nifty 50 Index Fund',
    price: 142.3,
    pe: 22.1,
    peSectorAvg: 22.1,
    debtToEquity: 0,
    roe: 14.0,
    revGrowthYoy: 9.5,
    volatility: 'low',
    category: 'Fund',
    oneMonthReturn: 2.0,
    oneYearReturn: 21.4,
  },
  {
    symbol: 'SGB_GOLD',
    name: 'Sovereign Gold Bond',
    price: 7250.0,
    pe: 0,
    peSectorAvg: 0,
    debtToEquity: 0,
    roe: 2.5,
    revGrowthYoy: 0,
    volatility: 'low',
    category: 'Gold',
    oneMonthReturn: 3.1,
    oneYearReturn: 18.5,
  },
];

export const RED_FLAG_RULES = [
  {
    phrase: /guaranteed\s+(return|profit|returns)/i,
    label: 'Guaranteed returns claim',
    detail: 'No market-linked investment is guaranteed. This phrase is a classic fraud signal in Indian finance.',
  },
  {
    phrase: /double your (money|investment)/i,
    label: 'Double-your-money promise',
    detail: 'Promises of doubling money in a short period almost always indicate a high-risk scam or Ponzi structure.',
  },
  {
    phrase: /(100%|10x|100x)\s+(return|profit|gain)/i,
    label: 'Outrageous return claim',
    detail: 'Claims of 10x–100x returns are speculative and disconnected from sustainable market economics.',
  },
  {
    phrase: /(risk[- ]?free|zero risk|no risk)/i,
    label: 'Risk-free claim',
    detail: 'All equity and market investments carry risk. "Risk-free" is misleading at best, fraudulent at worst.',
  },
  {
    phrase: /(limited time|act now|last chance|hurry)/i,
    label: 'Urgency / FOMO pressure',
    detail: 'Pressure to act immediately prevents you from verifying company balance sheets and disclosures.',
  },
  {
    phrase: /(insider|secret|whale|tip\b)/i,
    label: 'Insider/secret tip claim',
    detail: 'Acting on insider tips is illegal, and "secret tips" from social media or WhatsApp are almost always pump-and-dump.',
  },
  {
    phrase: /(to the moon|moon\b|rocket)/i,
    label: 'Meme speculation language',
    detail: '"To the moon" is social media hype designed to trigger emotional greed, not financial analysis.',
  },
  {
    phrase: /(crypto|bitcoin|btc|doge|shiba|solana)/i,
    label: 'Cryptocurrency mention',
    detail: 'Crypto is unregulated in India and highly volatile — expect rapid swings and zero investor grievance recourse.',
  },
  {
    phrase: /(penny stock|otc\b|small[- ]?cap tip)/i,
    label: 'Penny / speculative stock',
    detail: 'Penny stocks have thin liquidity and are frequently manipulated by unauthorized operators.',
  },
  {
    phrase: /(only \$?\d+\s?(left|remaining))/i,
    label: 'Artificial scarcity',
    detail: 'Fake scarcity is a social-engineering psychological trigger, not real investment rationale.',
  },
  {
    phrase: /(signal|whatsapp group|telegram channel)/i,
    label: 'Tip group / signal channel',
    detail: 'Paid signal channels profit from your subscription fees or broker commissions, not your success.',
  },
];

export const GREEN_FLAG_RULES = [
  {
    phrase: /(sip|systematic investment)/i,
    label: 'SIP approach',
    detail: 'SIPs spread investment over time, averaging costs and dramatically reducing market timing risk.',
  },
  {
    phrase: /(diversif|asset allocation|index fund)/i,
    label: 'Diversification / indexing',
    detail: 'Spreading money across multiple asset classes cushions downside shocks.',
  },
  {
    phrase: /(emergency fund|6 months expense)/i,
    label: 'Emergency fund mention',
    detail: 'Prioritising a liquid safety reserve before market investing is textbook sound practice.',
  },
  {
    phrase: /(long[- ]?term|compounding|patience)/i,
    label: 'Long-term / compounding',
    detail: 'Long-term patience is mathematically the most proven wealth generator.',
  },
  {
    phrase: /(risk tolerance|time horizon|goal based)/i,
    label: 'Risk-aware framing',
    detail: 'Matching risk and horizon to actual goals prevents panic-selling at market bottoms.',
  },
];

export const SAMPLE_TIPS = [
  'Buy ZOMATO now! 100x returns guaranteed, only a few days left!!',
  'Start a SIP in a Nifty 50 index fund and stay invested for the long term',
  'Double your money in Bitcoin in 30 days — risk free, to the moon!',
  'HDFC Bank is fairly valued, consider adding on dips for a 5-year horizon',
  'Join our VIP Telegram group for guaranteed 50% intraday stock options tips!',
];

export function extractCompanyFromText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const c of COMPANY_METRICS) {
    const names = [c.symbol.toLowerCase(), c.name.toLowerCase().split(' ')[0]];
    for (const name of names) {
      if (name.length >= 4 && lower.includes(name)) {
        return c.symbol;
      }
    }
  }
  const match = text.match(/\b([A-Z]{3,8})\b/);
  if (match) {
    const found = COMPANY_METRICS.find((c) => c.symbol === match[1]);
    if (found) return found.symbol;
  }
  return null;
}

export function analyzeTip(text: string): HypeAnalysisResult {
  const trimmed = text.trim();
  const signals: HypeSignal[] = [];
  const redFlags: string[] = [];
  const greenFlags: string[] = [];

  if (!trimmed) {
    return {
      verdict: 'yellow',
      score: 50,
      signals: [],
      company: null,
      summary: 'Paste a tip to see a verdict.',
      redFlags: [],
      greenFlags: [],
    };
  }

  let score = 60;

  for (const rule of RED_FLAG_RULES) {
    if (rule.phrase.test(trimmed)) {
      signals.push({
        id: rule.label,
        label: rule.label,
        detail: rule.detail,
        weight: -15,
      });
      redFlags.push(rule.label);
      score -= 15;
    }
  }

  for (const rule of GREEN_FLAG_RULES) {
    if (rule.phrase.test(trimmed)) {
      signals.push({
        id: rule.label,
        label: rule.label,
        detail: rule.detail,
        weight: 10,
      });
      greenFlags.push(rule.label);
      score += 10;
    }
  }

  const companySymbol = extractCompanyFromText(trimmed);
  const company = companySymbol ? COMPANY_METRICS.find((c) => c.symbol === companySymbol) : null;

  if (company) {
    if (company.pe > company.peSectorAvg * 1.6 && company.peSectorAvg > 0) {
      signals.push({
        id: 'high-pe',
        label: 'Overvalued vs sector',
        detail: `${company.name} trades at P/E ${company.pe} vs sector avg of ${company.peSectorAvg} — priced for high perfection.`,
        weight: -12,
      });
      redFlags.push('Overvalued vs sector');
      score -= 12;
    } else if (company.pe > 0 && company.pe < company.peSectorAvg * 0.85) {
      signals.push({
        id: 'fair-pe',
        label: 'Reasonably valued',
        detail: `${company.name}'s P/E of ${company.pe} is below sector average (${company.peSectorAvg}).`,
        weight: 6,
      });
      greenFlags.push('Reasonably valued');
      score += 6;
    }

    if (company.volatility === 'high') {
      signals.push({
        id: 'high-vol',
        label: 'High volatility asset',
        detail: `${company.name} experiences rapid price swings — capital drawdowns are common.`,
        weight: -8,
      });
      redFlags.push('High volatility');
      score -= 8;
    }

    if (company.category === 'Crypto') {
      signals.push({
        id: 'unregulated',
        label: 'Unregulated asset class',
        detail: 'Crypto assets carry no regulatory insurance or investor protection in India.',
        weight: -10,
      });
      redFlags.push('Unregulated asset');
      score -= 10;
    }

    if (company.oneYearReturn > 80 && company.category === 'Stock') {
      signals.push({
        id: 'overheated',
        label: 'Overheated run-up',
        detail: `Stock is up +${company.oneYearReturn}% in the past year; entering after huge run-ups elevates correction risk.`,
        weight: -7,
      });
      redFlags.push('Overheated run-up');
      score -= 7;
    }

    if (company.debtToEquity > 1) {
      signals.push({
        id: 'high-debt',
        label: 'High corporate debt',
        detail: `Debt-to-equity of ${company.debtToEquity}x means significant interest burdens during rate hikes.`,
        weight: -6,
      });
      redFlags.push('High debt');
      score -= 6;
    }
  }

  // Check exclamation punctuation overload
  const exclamations = (trimmed.match(/!/g) || []).length;
  if (exclamations >= 3) {
    signals.push({
      id: 'hype-tone',
      label: 'Exaggerated exclamation tone',
      detail: 'Multiple exclamation marks are a psychological hype tactic used to induce urgent buying.',
      weight: -5,
    });
    redFlags.push('Hyped tone');
    score -= 5;
  }

  // Check all-caps shouting
  const lettersOnly = trimmed.replace(/[^A-Za-z]/g, '');
  const caps = (lettersOnly.match(/[A-Z]/g) || []).length;
  if (lettersOnly.length > 15 && caps / lettersOnly.length > 0.5) {
    signals.push({
      id: 'caps',
      label: 'All-caps shouting',
      detail: 'Shouting in caps is designed to manufacture artificial hype and panic-buying.',
      weight: -5,
    });
    redFlags.push('All-caps shouting');
    score -= 5;
  }

  score = Math.max(5, Math.min(95, Math.round(score)));

  const verdict: 'green' | 'yellow' | 'red' = score >= 65 ? 'green' : score >= 40 ? 'yellow' : 'red';

  const summary =
    verdict === 'green'
      ? `This tip aligns with sound financial principles${company ? ` for ${company.name}` : ''}. Still review your personal asset allocation.`
      : verdict === 'yellow'
      ? `Mixed signals${company ? ` regarding ${company.name}` : ''}. Some valid points exist, but beware of assumptions and verify fundamentals.`
      : `High-risk financial hype${company ? ` concerning ${company.name}` : ''}. Multiple red flags suggest promotional tactics rather than sound investing.`;

  return {
    verdict,
    score,
    signals,
    company: companySymbol,
    summary,
    redFlags,
    greenFlags,
  };
}
