import React, { useState, useEffect } from 'react';
import {
  Anchor,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  Menu as MenuIcon,
  X as XIcon,
  Sparkles,
  Lock,
  ChevronDown,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';
import { cn } from '../lib/utils';

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'advisor', label: 'Advisor' },
  { id: 'ai-chat', label: 'AI Assistant' },
  { id: 'hype', label: 'Hype Checker' },
  { id: 'risk', label: 'Risk Translator' },
  { id: 'portfolio', label: 'Portfolio' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { user, isAuthenticated, openAuthModal, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled
          ? 'border-b border-white/[0.08] bg-[#0f1117]/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4af37] text-black shadow-gold transition group-hover:scale-105">
            <Anchor className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <div>
            <span className="text-lg font-serif italic tracking-wide text-white block leading-tight">
              FinAnchor
            </span>
            <span className="text-[9px] text-[#d4af37] font-mono tracking-[0.25em] uppercase">
              AUTHENTICATED
            </span>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="rounded-lg px-3.5 py-1.5 text-xs uppercase tracking-[0.15em] font-medium text-zinc-300 transition hover:bg-white/[0.04] hover:text-[#d4af37] cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* User Auth & Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1.5 text-xs text-zinc-200 transition hover:bg-[#d4af37]/20 cursor-pointer"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4af37] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d4af37]"></span>
                </span>
                <span className="font-medium text-white truncate max-w-[110px]">{user.name}</span>
                <span className="text-[9px] font-mono uppercase tracking-wider bg-[#d4af37]/20 text-[#e6ca65] px-1.5 py-0.5 rounded">
                  {user.role === 'admin' ? 'VIP' : 'LEGIT'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div
                  onMouseLeave={() => setUserDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#262626] bg-[#111111] p-2 shadow-2xl backdrop-blur-xl animate-scale-in z-50"
                >
                  <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                    <div className="text-xs font-bold text-white truncate font-serif italic">{user.name}</div>
                    <div className="text-[11px] text-zinc-400 truncate">{user.email}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#d4af37] font-mono">
                      <ShieldCheck className="h-3 w-3" /> Security Clearance: Active
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      openAuthModal('profile');
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-[#d4af37] transition cursor-pointer"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-[#d4af37]" /> My Investor Profile
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      openAuthModal('security');
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.06] hover:text-[#d4af37] transition cursor-pointer"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#d4af37]" /> Security & 2FA Logs
                  </button>

                  <div className="border-t border-white/[0.06] my-1" />

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button
              onClick={() => openAuthModal('login')}
              variant="outline"
              size="sm"
              className="border-[#d4af37]/40 text-[#d4af37] hover:bg-[#d4af37]/10"
            >
              <Lock className="h-3.5 w-3.5 text-[#d4af37]" /> Legit Sign In
            </Button>
          )}

          <Button onClick={() => scrollTo('advisor')} size="sm" variant="primary">
            Get my plan
          </Button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated && (
            <button
              onClick={() => openAuthModal('profile')}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 text-xs font-bold font-serif"
            >
              {user?.name.charAt(0).toUpperCase()}
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-white hover:bg-white/[0.06]"
          >
            {mobileMenuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#222222] bg-[#0c0c0c]/98 px-4 py-4 backdrop-blur-xl md:hidden animate-fade-down space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="block w-full rounded-xl px-3 py-2 text-left text-xs uppercase tracking-widest font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-[#d4af37]"
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 border-t border-white/[0.08] flex flex-col gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('profile');
                }}
                className="w-full flex items-center justify-between rounded-xl bg-white/[0.03] p-3 text-xs text-zinc-200"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#d4af37]" /> {user?.name} (Verified)
                </span>
                <span className="text-[#d4af37] font-mono">Profile →</span>
              </button>
            ) : (
              <Button onClick={() => openAuthModal('login')} variant="outline" size="sm" className="w-full border-[#d4af37]/40 text-[#d4af37]">
                Legit Sign In
              </Button>
            )}
            <Button onClick={() => scrollTo('advisor')} size="sm" className="w-full">
              Get my plan
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};
