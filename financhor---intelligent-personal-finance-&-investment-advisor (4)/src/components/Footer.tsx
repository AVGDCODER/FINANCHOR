import React from 'react';
import { Anchor, Heart, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative mt-24 border-t border-[#222222] py-12 bg-black">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#d4af37] text-black">
              <Anchor className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <div>
              <div className="text-base font-serif italic tracking-wide text-white">FinAnchor</div>
              <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">Strategic Wealth & Capital Protocol</div>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
            <a href="#advisor" className="hover:text-[#d4af37] transition">
              Advisor
            </a>
            <a href="#ai-chat" className="hover:text-[#d4af37] transition">
              AI Intelligence
            </a>
            <a href="#hype" className="hover:text-[#d4af37] transition">
              Hype Checker
            </a>
            <a href="#risk" className="hover:text-[#d4af37] transition">
              Risk Engine
            </a>
            <a href="#portfolio" className="hover:text-[#d4af37] transition">
              Ledger
            </a>
          </div>

          {/* Security Badge */}
          <div className="flex items-center gap-2 text-[11px] text-[#d4af37] font-mono uppercase tracking-wider bg-[#d4af37]/10 border border-[#d4af37]/30 px-3 py-1.5 rounded-xl">
            <ShieldCheck className="h-3.5 w-3.5" /> Authenticated Protocol Active
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#1a1a1a] pt-6 text-[11px] font-mono text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FINANCHOR. EDUCATIONAL FINANCIAL ARCHITECTURE — NOT SEBI INVESTMENT ADVICE.</p>
          <p className="inline-flex items-center gap-1.5">
            Crafted with precision for modern investors
          </p>
        </div>
      </div>
    </footer>
  );
};
