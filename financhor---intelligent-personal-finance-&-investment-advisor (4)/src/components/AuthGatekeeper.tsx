import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Fingerprint,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Mail,
  User,
  ArrowRight,
  Shield,
  Zap,
  HelpCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth, DEMO_USERS } from '../context/AuthContext';
import { Button, Card, Badge } from './ui';

export const AuthGatekeeper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    isAuthenticated,
    user,
    login,
    register,
    verify2FA,
    loginWithPasskey,
    quickDemoLogin,
    demoOtp,
    is2FAPending,
    pendingEmail,
  } = useAuth();

  // Tab mode for gatekeeper
  const [tab, setTab] = useState<'signin' | 'signup' | 'passkey' | 'demo'>('signin');

  // Sign In inputs
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPass, setSignInPass] = useState('');
  const [showSignInPass, setShowSignInPass] = useState(false);

  // Sign Up inputs
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPass, setSignUpPass] = useState('');
  const [showSignUpPass, setShowSignUpPass] = useState(false);

  // 2FA OTP state
  const [otpCode, setOtpCode] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // If already authenticated and verified, show the application
  if (isAuthenticated && user?.isLegitVerified) {
    return <>{children}</>;
  }

  // Handle Sign In Submit
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    const res = await login(signInEmail, signInPass);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  // Handle Sign Up Submit
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    const res = await register(signUpName, signUpEmail, signUpPass);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  // Handle 2FA Verification
  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await verify2FA(otpCode);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  // Handle Biometric Passkey
  const handlePasskey = async () => {
    setError(null);
    setLoading(true);
    const res = await loginWithPasskey();
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };
  const passStrength = getPasswordStrength(signUpPass);

  return (
    <div className="min-h-screen bg-[#080808] text-[#f4f4f5] flex flex-col justify-between p-4 sm:p-6 md:p-8 relative overflow-hidden editorial-grid-bg">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[600px] -translate-x-1/2 rounded-full bg-[#d4af37]/10 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 right-10 h-[400px] w-[400px] rounded-full bg-[#d4af37]/5 blur-[130px]" />

      {/* Top Bar / Branding */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between z-10 py-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4af37] text-black shadow-gold">
            <Lock className="h-4.5 w-4.5" strokeWidth={2.4} />
          </span>
          <div>
            <span className="text-lg font-serif italic text-white block leading-tight">FinAnchor</span>
            <span className="text-[9px] text-[#d4af37] font-mono tracking-[0.25em] uppercase">
              PORTAL ACCESS REQUIRED
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37] text-[10px] hidden sm:inline-flex">
            <ShieldCheck className="h-3 w-3" /> 256-BIT ENCRYPTED
          </Badge>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-lg mx-auto my-auto z-10 animate-fade-up pt-4 pb-8">
        <div className="text-center mb-6">
          <Badge className="border-[#d4af37]/30 bg-[#d4af37]/10 text-[#d4af37] mb-3">
            <ShieldAlert className="h-3.5 w-3.5" /> SECURE INVESTOR GATEWAY
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-serif italic font-light tracking-tight text-white mb-2">
            Authentication <span className="gold-gradient-text font-serif font-normal">Required</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed">
            FinAnchor is a gated intelligence platform. Sign in with your verified account or create one to proceed.
          </p>
        </div>

        <Card className="p-0 overflow-hidden bg-[#0c0c0c] border-[#222222] shadow-2xl">
          {/* If 2FA is currently pending */}
          {is2FAPending ? (
            <div className="p-6 sm:p-8">
              <div className="text-center mb-5">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d4af37]/20 text-[#d4af37] ring-4 ring-[#d4af37]/10 mb-3">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <h2 className="text-xl font-serif italic text-white">Two-Factor Authentication</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Security token dispatched for <strong className="text-white font-mono">{pendingEmail}</strong>
                </p>
              </div>

              {/* Helper Demo Banner */}
              <div className="mb-5 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3 text-center text-xs text-[#d4af37]">
                <span>One-Time Security Code: </span>
                <span className="font-mono font-bold text-white text-sm bg-black/60 px-2.5 py-0.5 rounded-md ml-1.5 border border-[#d4af37]/30">
                  {demoOtp}
                </span>
              </div>

              {error && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleVerify2FA} className="space-y-4">
                <div>
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="• • • • • •"
                    className="w-full text-center tracking-[0.5em] font-mono text-2xl py-3 rounded-xl border border-[#d4af37]/50 bg-black/60 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-[#d4af37]"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOtpCode(demoOtp)}
                    className="flex-1 border-[#d4af37]/40 text-[#d4af37]"
                    size="md"
                  >
                    Auto-Fill Code
                  </Button>
                  <Button type="submit" loading={loading} className="flex-1" size="md">
                    Verify & Enter
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <>
              {/* Header Navigation Tabs */}
              <div className="grid grid-cols-2 border-b border-[#222222] bg-black/40">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin');
                    setError(null);
                  }}
                  className={`py-3.5 text-xs font-mono uppercase tracking-wider font-semibold transition cursor-pointer border-b-2 ${
                    tab === 'signin'
                      ? 'border-[#d4af37] text-[#d4af37] bg-white/[0.03]'
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5" /> Sign In
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError(null);
                  }}
                  className={`py-3.5 text-xs font-mono uppercase tracking-wider font-semibold transition cursor-pointer border-b-2 ${
                    tab === 'signup'
                      ? 'border-[#d4af37] text-[#d4af37] bg-white/[0.03]'
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Create Account
                  </span>
                </button>
              </div>

              {/* Error & Success Messages */}
              {error && (
                <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* TAB 1: SIGN IN */}
              {tab === 'signin' && (
                <div className="p-6 sm:p-8">
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type="email"
                          required
                          value={signInEmail}
                          onChange={(e) => setSignInEmail(e.target.value)}
                          placeholder="investor@financhor.secure"
                          className="w-full rounded-xl border border-[#2b2b2b] bg-black/60 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Password
                        </label>
                        <span className="text-[10px] font-mono text-zinc-500">Min 6 characters</span>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type={showSignInPass ? 'text' : 'password'}
                          required
                          value={signInPass}
                          onChange={(e) => setSignInPass(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-[#2b2b2b] bg-black/60 py-2.5 pl-10 pr-10 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignInPass(!showSignInPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                        >
                          {showSignInPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
                      <KeyRound className="h-4 w-4" /> Sign In to FinAnchor
                    </Button>
                  </form>

                  {/* Alternative Methods Separator */}
                  <div className="relative my-5 text-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#222222]" />
                    </div>
                    <span className="relative bg-[#0c0c0c] px-3 text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono">
                      Fast-Track Clearance
                    </span>
                  </div>

                  {/* Biometric Passkey */}
                  <button
                    type="button"
                    onClick={handlePasskey}
                    disabled={loading}
                    className="w-full flex items-center justify-between rounded-xl border border-[#333333] bg-[#141414] py-3 px-4 text-xs font-mono uppercase tracking-wider font-semibold text-zinc-200 transition hover:bg-[#1c1c1c] hover:border-[#d4af37]/40 hover:text-[#d4af37] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Fingerprint className="h-4 w-4 text-[#d4af37]" /> Biometric Passkey
                    </span>
                    <span className="text-[10px] bg-[#d4af37]/20 text-[#d4af37] px-2 py-0.5 rounded-md">
                      Instant
                    </span>
                  </button>

                  {/* 1-Click Demo Accounts */}
                  <div className="mt-4 pt-3 border-t border-white/[0.06]">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2">
                      <span className="font-semibold uppercase tracking-wider text-zinc-500 text-[10px] font-mono">
                        1-Click Verified Demo Accounts
                      </span>
                      <span className="text-[#d4af37] font-mono text-[10px]">Pre-configured</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => quickDemoLogin('investor')}
                        className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-white truncate">Aarav</div>
                        <div className="text-[10px] font-mono text-[#d4af37]">Investor</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => quickDemoLogin('verified_trader')}
                        className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-white truncate">Priya</div>
                        <div className="text-[10px] font-mono text-[#e6ca65]">Trader</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => quickDemoLogin('admin')}
                        className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-white truncate">Vikram</div>
                        <div className="text-[10px] font-mono text-[#d4af37]">VIP</div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SIGN UP */}
              {tab === 'signup' && (
                <div className="p-6 sm:p-8">
                  <div className="mb-4 rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] p-3 text-xs text-zinc-300 flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#d4af37] flex-shrink-0 mt-0.5" />
                    <span>Create your verified investor account to store private portfolio blueprints securely.</span>
                  </div>

                  <form onSubmit={handleSignUp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                        Full Legal Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type="text"
                          required
                          value={signUpName}
                          onChange={(e) => setSignUpName(e.target.value)}
                          placeholder="Rohan Varma"
                          className="w-full rounded-xl border border-[#2b2b2b] bg-black/60 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type="email"
                          required
                          value={signUpEmail}
                          onChange={(e) => setSignUpEmail(e.target.value)}
                          placeholder="rohan@example.com"
                          className="w-full rounded-xl border border-[#2b2b2b] bg-black/60 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Password
                        </label>
                        <span className="text-[10px] font-mono text-zinc-500">Min 8 characters</span>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type={showSignUpPass ? 'text' : 'password'}
                          required
                          value={signUpPass}
                          onChange={(e) => setSignUpPass(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full rounded-xl border border-[#2b2b2b] bg-black/60 py-2.5 pl-10 pr-10 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignUpPass(!showSignUpPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                        >
                          {showSignUpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>

                      {/* Password strength visualizer */}
                      {signUpPass.length > 0 && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden flex gap-0.5">
                            <div className={`h-full flex-1 ${passStrength >= 1 ? 'bg-red-500' : 'bg-transparent'}`} />
                            <div className={`h-full flex-1 ${passStrength >= 2 ? 'bg-amber-500' : 'bg-transparent'}`} />
                            <div className={`h-full flex-1 ${passStrength >= 3 ? 'bg-[#d4af37]' : 'bg-transparent'}`} />
                            <div className={`h-full flex-1 ${passStrength >= 4 ? 'bg-[#e6ca65]' : 'bg-transparent'}`} />
                          </div>
                          <span className="text-[10px] font-mono text-zinc-400">
                            {passStrength < 2 ? 'Weak' : passStrength === 3 ? 'Good' : 'Strong'}
                          </span>
                        </div>
                      )}
                    </div>

                    <Button type="submit" loading={loading} size="lg" className="w-full mt-3">
                      Complete Registration & Enter
                    </Button>
                  </form>
                </div>
              )}
            </>
          )}

          {/* Footer Security Badges */}
          <div className="border-t border-[#1f1f1f] bg-black/60 px-6 py-3.5 grid grid-cols-3 gap-2 text-center text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            <div className="flex items-center justify-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-[#d4af37]" /> TLS 1.3
            </div>
            <div className="flex items-center justify-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-[#d4af37]" /> AES-256
            </div>
            <div className="flex items-center justify-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-[#d4af37]" /> KYC Shield
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Footer Note */}
      <div className="w-full max-w-md mx-auto text-center z-10">
        <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          FinAnchor Financial Protocol · Educational Tool · Not SEBI Advisory
        </p>
      </div>
    </div>
  );
};
