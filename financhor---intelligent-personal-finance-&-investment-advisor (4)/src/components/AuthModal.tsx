import React, { useState } from 'react';
import {
  Shield,
  ShieldCheck,
  Lock,
  KeyRound,
  Fingerprint,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
  User,
  LogOut,
  Mail,
  ArrowRight,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Badge } from './ui';
import { formatINR } from '../lib/utils';

export const AuthModal: React.FC = () => {
  const {
    user,
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    verify2FA,
    loginWithPasskey,
    register,
    logout,
    quickDemoLogin,
    demoOtp,
    securityLogs,
    toggle2FA,
    togglePasskey,
  } = useAuth();

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpInput, setOtpInput] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await verify2FA(otpInput);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  const handlePasskey = async () => {
    setError(null);
    setLoading(true);
    const res = await loginWithPasskey();
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await register(regName, regEmail, regPass);
    setLoading(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const passStrength = getPasswordStrength(regPass);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#262626] bg-[#0c0c0c] shadow-2xl animate-scale-in">
        {/* Header subtle gold aura */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-[#d4af37]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-[#d4af37]/5 blur-3xl pointer-events-none" />

        {/* Modal Top Bar */}
        <div className="relative flex items-center justify-between border-b border-[#222222] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d4af37] text-black">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <div>
              <h3 className="text-base font-serif italic text-white">
                {authModalMode === 'login' && 'Legit User Sign In'}
                {authModalMode === 'register' && 'Create Verified Account'}
                {authModalMode === '2fa' && 'Two-Factor Verification'}
                {authModalMode === 'security' && 'Security Center & Audit'}
                {authModalMode === 'profile' && 'Investor Profile'}
              </h3>
              <p className="text-[10px] text-[#d4af37] font-mono tracking-widest uppercase">
                {authModalMode === '2fa' ? 'OTP Authentication Step' : '256-bit Encrypted Gatekeeper'}
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Error / Success Banners */}
        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertTriangle className="h-4 w-4 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mx-6 mt-4 flex items-center gap-2.5 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3 text-xs text-[#d4af37]">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[#d4af37]" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* MODE: LOGIN */}
        {authModalMode === 'login' && (
          <div className="p-6">
            <div className="mb-5 rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] p-3.5 text-xs text-zinc-300">
              <div className="flex items-center gap-1.5 font-semibold text-[#d4af37] mb-1">
                <Shield className="h-3.5 w-3.5" /> Only Authorized Users Can Access
              </div>
              Sign in with your verified credentials or use one-tap biometric / demo access below.
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="investor@financhor.secure"
                    className="w-full rounded-xl border border-[#2b2b2b] bg-black/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">Password</label>
                  <span className="text-[10px] font-mono text-zinc-500">Min 6 characters</span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#2b2b2b] bg-black/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/30"
                  />
                </div>
              </div>

              <Button type="submit" loading={loading} className="w-full mt-2" size="md">
                <KeyRound className="h-4 w-4" /> Sign In Securely
              </Button>
            </form>

            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#222222]" />
              </div>
              <span className="relative bg-[#0c0c0c] px-3 text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono">
                Hardware / Fast-Track Access
              </span>
            </div>

            {/* Passkey button */}
            <button
              onClick={handlePasskey}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#333333] bg-[#141414] py-2.5 px-4 text-xs uppercase tracking-wider font-semibold text-zinc-200 transition hover:bg-[#1c1c1c] hover:border-[#d4af37]/40 hover:text-[#d4af37] cursor-pointer"
            >
              <Fingerprint className="h-4 w-4 text-[#d4af37]" /> Authenticate via Biometric Passkey
            </button>

            {/* Demo 1-Click Login Presets */}
            <div className="mt-4 pt-3 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2">
                <span className="font-semibold uppercase tracking-wider text-zinc-500 text-[10px]">1-Click Legit Demo Users</span>
                <span className="text-[#d4af37] font-mono text-[10px]">Instant Clearance</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('investor')}
                  className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white truncate">Aarav (Investor)</div>
                  <div className="text-[10px] font-mono text-[#d4af37]">KYC Level 1</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('verified_trader')}
                  className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white truncate">Priya (Trader)</div>
                  <div className="text-[10px] font-mono text-[#e6ca65]">Tier 2 Verified</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin')}
                  className="rounded-xl border border-[#222222] bg-white/[0.02] p-2 text-center transition hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10 cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white truncate">Vikram (VIP)</div>
                  <div className="text-[10px] font-mono text-[#d4af37]">Wealth Club</div>
                </button>
              </div>
            </div>

            <div className="mt-5 text-center text-xs text-zinc-400">
              Don't have a verified identity?{' '}
              <button
                onClick={() => openAuthModal('register')}
                className="font-semibold text-[#d4af37] hover:underline cursor-pointer"
              >
                Register as Legit Investor
              </button>
            </div>
          </div>
        )}

        {/* MODE: 2FA */}
        {authModalMode === '2fa' && (
          <div className="p-6">
            <div className="text-center mb-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20 text-[#d4af37] ring-4 ring-[#d4af37]/10 mb-3">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h4 className="text-base font-serif italic text-white">Enter 6-Digit Security Token</h4>
              <p className="mt-1 text-xs text-zinc-400">
                To guarantee zero unauthorized visits, verify your one-time code.
              </p>
            </div>

            {/* Test Helper Pill */}
            <div className="mb-4 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3 text-center text-xs text-[#d4af37]">
              <span>Test OTP Code: </span>
              <span className="font-mono font-bold text-white text-sm bg-black/50 px-2 py-0.5 rounded-md ml-1">
                {demoOtp}
              </span>
            </div>

            <form onSubmit={handle2FASubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full text-center tracking-[0.6em] font-mono text-2xl py-3 rounded-xl border border-[#d4af37]/50 bg-black/60 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-[#d4af37]"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOtpInput(demoOtp)}
                  className="flex-1 border-[#d4af37]/40 text-[#d4af37]"
                  size="md"
                >
                  Fill Test Code
                </Button>
                <Button type="submit" loading={loading} className="flex-1" size="md">
                  Verify & Enter
                </Button>
              </div>
            </form>

            <div className="mt-4 text-center">
              <button
                onClick={() => openAuthModal('login')}
                className="text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                ← Back to Login
              </button>
            </div>
          </div>
        )}

        {/* MODE: REGISTER */}
        {authModalMode === 'register' && (
          <div className="p-6">
            <div className="mb-4 rounded-xl border border-[#222222] bg-white/[0.02] p-3 text-xs text-zinc-300">
              Registering creates an encrypted financial vault locked to your personal device.
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Rohan Varma"
                  className="w-full rounded-xl border border-[#2b2b2b] bg-black/40 py-2.5 px-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="rohan@example.com"
                  className="w-full rounded-xl border border-[#2b2b2b] bg-black/40 py-2.5 px-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">Master Passphrase</label>
                  <span className="text-[10px] font-mono text-zinc-400">Min 8 chars</span>
                </div>
                <input
                  type="password"
                  required
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#2b2b2b] bg-black/40 py-2.5 px-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4af37] focus:outline-none"
                />
                {/* Strength meter */}
                {regPass.length > 0 && (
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

              <div className="rounded-xl border border-[#d4af37]/20 bg-[#d4af37]/[0.05] p-3 text-xs text-zinc-300 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#d4af37] flex-shrink-0" />
                <span>Default 2FA & biometric passkey will be activated automatically.</span>
              </div>

              <Button type="submit" loading={loading} className="w-full mt-2" size="md">
                Complete Verification & Enter
              </Button>
            </form>

            <div className="mt-4 text-center text-xs text-zinc-400">
              Already verified?{' '}
              <button
                onClick={() => openAuthModal('login')}
                className="font-semibold text-[#d4af37] hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </div>
          </div>
        )}

        {/* MODE: PROFILE */}
        {authModalMode === 'profile' && user && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-[#222222] bg-white/[0.02] p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37] text-black font-serif italic font-bold text-lg">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-serif italic text-white truncate">{user.name}</h4>
                  <Badge className="bg-[#d4af37]/10 border-[#d4af37]/30 text-[#d4af37] py-0.5 text-[10px]">
                    Legit
                  </Badge>
                </div>
                <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                  <span>Role: {user.role}</span>
                  <span>•</span>
                  <span className="text-[#d4af37]">KYC: {user.kycStatus}</span>
                </div>
              </div>
            </div>

            {/* Saved Plan Widget */}
            {user.savedPlan ? (
              <div className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/[0.05] p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#d4af37] mb-1">
                  <span className="flex items-center gap-1.5 font-serif italic">
                    <Sparkles className="h-3.5 w-3.5" /> Saved Investment Blueprint
                  </span>
                  <span className="font-mono">{formatINR(user.savedPlan.budget)}/mo</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Persona: <strong className="text-white">{user.savedPlan.persona.label}</strong> (
                  {user.savedPlan.horizon} yr horizon · {user.savedPlan.experience})
                </p>
                <div className="mt-2.5 flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                  <span>SIP: {user.savedPlan.allocation.sip}%</span>
                  <span>•</span>
                  <span>Gold: {user.savedPlan.allocation.gold}%</span>
                  <span>•</span>
                  <span>RE: {user.savedPlan.allocation.realEstate}%</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#2b2b2b] p-4 text-center text-xs text-zinc-400">
                No active plan saved yet. Use the Personal Advisor to build and lock your plan.
              </div>
            )}

            {/* Security Quick Controls */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => openAuthModal('security')}
                className="w-full flex items-center justify-between rounded-xl border border-[#222222] bg-white/[0.02] p-3 text-xs text-zinc-200 hover:bg-white/[0.06] hover:text-[#d4af37] transition cursor-pointer"
              >
                <span className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="h-4 w-4 text-[#d4af37]" /> Security Center & Audit Logs
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-2.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> End Encrypted Session
              </button>
            </div>
          </div>
        )}

        {/* MODE: SECURITY CENTER */}
        {authModalMode === 'security' && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#222222] bg-white/[0.02] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">2FA Challenge</span>
                  <input
                    type="checkbox"
                    checked={user?.twoFactorEnabled ?? true}
                    onChange={toggle2FA}
                    className="accent-[#d4af37] cursor-pointer"
                  />
                </div>
                <p className="mt-1 text-[10px] text-zinc-400 leading-tight">Requires 6-digit OTP on each sign-in.</p>
              </div>

              <div className="rounded-xl border border-[#222222] bg-white/[0.02] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Passkey / Biometrics</span>
                  <input
                    type="checkbox"
                    checked={user?.passkeyEnabled ?? true}
                    onChange={togglePasskey}
                    className="accent-[#d4af37] cursor-pointer"
                  />
                </div>
                <p className="mt-1 text-[10px] text-zinc-400 leading-tight">Hardware device enclave security.</p>
              </div>
            </div>

            {/* Audit Log list */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 mb-2">
                <span className="flex items-center gap-1.5 font-serif italic">
                  <Zap className="h-3.5 w-3.5 text-[#d4af37]" /> Real-time Cryptographic Audit Trail
                </span>
                <span className="font-mono text-[10px] text-zinc-500">Live Telemetry</span>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 scrollbar-hide">
                {securityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-[#222222] bg-black/50 p-2.5 text-xs flex items-start gap-2.5"
                  >
                    <span
                      className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${
                        log.status === 'success'
                          ? 'bg-[#d4af37]'
                          : log.status === 'alert'
                          ? 'bg-amber-400'
                          : 'bg-red-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white truncate">{log.action}</span>
                        <span className="font-mono text-[10px] text-zinc-500">{log.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-400 leading-relaxed">{log.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => openAuthModal('profile')}
              className="w-full border-[#d4af37]/40 text-[#d4af37]"
            >
              Back to Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
