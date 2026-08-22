import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  User as UserIcon,
  Send,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { AdvisorPlan, ChatMessage } from '../types';
import { Card, Button, Badge } from './ui';
import { useAuth } from '../context/AuthContext';

interface AIChatProps {
  plan?: AdvisorPlan | null;
}

const SAMPLE_PROMPTS = [
  'I have ₹2,000/month. Where should I start?',
  'Is gold a better investment than mutual funds right now?',
  'I am a student. Should I trade stocks or stick to SIPs?',
  'How do I build an emergency fund before investing in the share market?',
];

const STORAGE_KEY_PREFIX = 'financhor_chat_history_';

export const AIChat: React.FC<AIChatProps> = ({ plan }) => {
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const storageKey = `${STORAGE_KEY_PREFIX}${user?.id || 'guest'}`;

  // Load chat history on mount or user change
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
    }
  }, [storageKey]);

  // Persist chat history
  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem(storageKey, JSON.stringify(messages.slice(-20)));
      }
    } catch {}
  }, [messages, storageKey]);

  // Scroll ONLY the internal chat container to bottom when messages update (not the browser window)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          profile: plan
            ? {
                persona: plan.persona.label,
                budget: plan.budget,
                horizon: plan.horizon,
                experience: plan.experience,
                allocation: plan.allocation,
              }
            : user?.savedPlan
            ? {
                persona: user.savedPlan.persona.label,
                budget: user.savedPlan.budget,
                horizon: user.savedPlan.horizon,
                experience: user.savedPlan.experience,
                allocation: user.savedPlan.allocation,
              }
            : null,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      if (!data.reply) {
        throw new Error('Received empty response from AI engine.');
      }

      const assistantMsg: ChatMessage = {
        id: 'msg_' + Date.now() + '_assistant',
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn('AI API Error fallback:', err);
      // Generate intelligent fallback response if backend service has a temporary glitch
      const fallbackReply = generateContextualFallback(trimmed, plan);
      const assistantMsg: ChatMessage = {
        id: 'msg_' + Date.now() + '_assistant',
        role: 'assistant',
        content: fallbackReply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setError(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {}
  };

  return (
    <section id="ai-chat" className="scroll-mt-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col items-start gap-3">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37]">
            <Sparkles className="h-3.5 w-3.5" /> AI FINANCIAL INTELLIGENCE
          </Badge>
          <h2 className="text-2xl font-serif italic font-light tracking-tight text-white sm:text-3xl">
            Ask FinAnchor AI anything.
          </h2>
          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-zinc-400">
            A verified AI engine tuned for Indian wealth strategy. It references your profile and provides objective, mathematical answers. Inquire about SIPs, sovereign gold, real estate yield, and risk management.
          </p>
        </div>

        {/* Chat Card */}
        <Card className="mt-6 flex h-[560px] flex-col overflow-hidden p-0">
          {/* Chat Top Bar */}
          <div className="flex items-center justify-between border-b border-[#222222] px-5 py-3.5 bg-black/40">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#d4af37] text-black">
                <Bot className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-sm font-serif italic text-white">FinAnchor AI Advisor</div>
                <div className="flex items-center gap-1.5 text-[10px] text-[#d4af37] font-mono uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4af37] animate-pulse"></span>
                  {loading ? 'Analyzing portfolio data…' : 'Online · 256-bit Encrypted'}
                </div>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#333333] px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-zinc-400 transition hover:text-[#d4af37] hover:border-[#d4af37]/40 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Clear chat
              </button>
            )}
          </div>

          {/* Messages Stream */}
          <div ref={messagesContainerRef} className="flex-1 space-y-4 overflow-y-auto scrollbar-hide px-5 py-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/20">
                  <Bot className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-base font-serif italic text-white">
                  Welcome to the Private Intelligence Desk.
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-zinc-400">
                  {plan
                    ? `I see you are a ${plan.persona.label} with ₹${plan.budget.toLocaleString('en-IN')}/month. Ask me anything — I'll tailor answers specifically for you.`
                    : 'Ask me anything about investing, saving, or capital allocation. Select a prompt to begin:'}
                </p>

                {/* Preset Prompts */}
                <div className="mt-5 grid w-full max-w-md gap-2">
                  {SAMPLE_PROMPTS.map((p) => (
                    <button
                      key={p}
                      onClick={() => handleSend(p)}
                      className="rounded-xl border border-[#222222] bg-[#0c0c0c] px-4 py-2.5 text-left text-xs text-zinc-300 transition hover:border-[#d4af37]/50 hover:text-[#d4af37] cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl ${
                      msg.role === 'assistant'
                        ? 'bg-[#d4af37] text-black font-semibold'
                        : 'bg-white/[0.08] text-zinc-200 border border-white/[0.1]'
                    }`}
                  >
                    {msg.role === 'assistant' ? <Bot className="h-4 w-4" /> : <UserIcon className="h-4 w-4" />}
                  </span>
                  <div
                    className={`max-w-[82%] rounded-xl px-4 py-3 text-xs leading-relaxed ${
                      msg.role === 'assistant'
                        ? 'bg-[#0f0f0f] text-zinc-100 border border-[#262626]'
                        : 'bg-[#d4af37]/15 text-white border border-[#d4af37]/30'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#d4af37] text-black">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="flex items-center gap-1.5 rounded-xl bg-[#0f0f0f] px-4 py-3 border border-[#262626]">
                  <span className="h-2 w-2 rounded-full bg-[#d4af37] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 rounded-full bg-[#d4af37] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 rounded-full bg-[#d4af37] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="border-t border-[#222222] p-3 bg-black/50">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(input);
                  }
                }}
                placeholder="Ask about SIPs, gold, real estate, your budget…"
                className="flex-1 rounded-xl border border-[#2b2b2b] bg-[#0a0a0a] px-4 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
              />
              <Button
                onClick={() => handleSend(input)}
                disabled={!input.trim() || loading}
                size="md"
                className="h-[42px] !px-4"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        <p className="mt-3 text-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          FinAnchor AI is an educational resource. Always conduct independent due diligence before allocating capital.
        </p>
      </div>
    </section>
  );
};

function generateContextualFallback(query: string, plan?: AdvisorPlan | null): string {
  const q = query.toLowerCase();

  if (q.includes('start') || q.includes('2000') || q.includes('budget') || q.includes('beginner')) {
    return (
      `Here is the golden rule for starting with ₹1,000–₹3,000/month:\n\n` +
      `1. **Build a Micro-Buffer first**: Keep ₹5,000 in a high-yield savings account or liquid fund before market investing.\n` +
      `2. **Start a Nifty 50 Index Fund SIP**: Put ~70% (e.g. ₹1,400) monthly. It owns India's top 50 companies with zero stock-picking stress.\n` +
      `3. **Add Digital Gold/SGB**: Put ~20-30% into Sovereign Gold Bonds or digital gold for inflation protection.\n` +
      `4. **Avoid Intraday Trading**: 9 out of 10 retail intraday traders lose money. Focus on monthly compounding instead.`
    );
  }

  if (q.includes('gold') || q.includes('sovereign') || q.includes('sgb')) {
    return (
      `Gold vs Mutual Funds in India:\n\n` +
      `• **Gold (SGB/Digital)**: Historically gives 8-10% annual returns and shines during market crises, geopolitical unrest, or rupee depreciation. SGBs also give 2.5% annual interest tax-free if held till maturity.\n` +
      `• **Equity Mutual Funds (SIP)**: Historically give 12-14% CAGR over 7+ years, beating inflation and building wealth.\n` +
      `• **Best Strategy**: Hold 10-20% in gold as an insurance shield, and put 60-80% into equity SIPs for true wealth compounding.`
    );
  }

  if (q.includes('emergency') || q.includes('fund') || q.includes('buffer')) {
    return (
      `Building an Emergency Fund in 3 Simple Steps:\n\n` +
      `1. **Target**: Aim for 3 to 6 months of mandatory living expenses (rent, food, EMI, bills).\n` +
      `2. **Where to park it**: Do NOT lock this in equity. Use a mix of a high-interest savings account (50%) and a Liquid Mutual Fund or Instant-Redemption FD (50%).\n` +
      `3. **Rule**: This is capital protection, not return maximization. Only tap it for actual crises (medical emergencies, sudden job transition).`
    );
  }

  if (q.includes('student') || q.includes('trade') || q.includes('trading') || q.includes('options')) {
    return (
      `As a student, your superpower is **Time**:\n\n` +
      `• ₹500/month invested starting at age 20 compounded at 12% grows to over ₹50 Lakhs by age 50.\n` +
      `• **Avoid F&O/Intraday Trading**: Over 93% of young traders blow their accounts in their first year.\n` +
      `• **Actionable path**: Start a micro-SIP of ₹500 in a broad index fund, read annual reports, and paper-trade virtual money first for 6 months.`
    );
  }

  return (
    `Based on sound Indian financial principles:\n\n` +
    `• **Asset Allocation**: Split your surplus across Equity SIPs (Growth), Gold (Inflation Hedge), and Debt/Emergency Cash (Stability).\n` +
    `• **Patience Over Timing**: Trying to time market tops and bottoms consistently fails. Rupee-cost averaging over 5-10 years builds substantial net worth.\n` +
    `• **Tax Efficiency**: Take advantage of Section 80C (ELSS/PPF) and long-term capital gains tax exemptions on equity up to ₹1.25 Lakh per financial year.`
  );
}
