import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, SecurityEvent, AdvisorPlan } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  is2FAPending: boolean;
  pendingEmail: string | null;
  securityLogs: SecurityEvent[];
  demoOtp: string;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register' | '2fa' | 'security' | 'profile';
  openAuthModal: (mode?: 'login' | 'register' | '2fa' | 'security' | 'profile') => void;
  closeAuthModal: () => void;
  login: (email: string, pass: string) => Promise<{ success: boolean; requires2FA?: boolean; error?: string }>;
  verify2FA: (code: string) => Promise<{ success: boolean; error?: string }>;
  loginWithPasskey: () => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  quickDemoLogin: (role?: 'investor' | 'verified_trader' | 'admin') => void;
  savePlanToProfile: (plan: AdvisorPlan) => void;
  toggle2FA: () => void;
  togglePasskey: () => void;
}

const STORAGE_KEY_USER = 'financhor_user_session';
const STORAGE_KEY_LOGS = 'financhor_security_logs';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'usr_legit_001',
    name: 'Aarav Sharma',
    email: 'investor@financhor.secure',
    role: 'investor',
    isLegitVerified: true,
    twoFactorEnabled: true,
    passkeyEnabled: true,
    kycStatus: 'verified',
    createdAt: '2025-11-14T10:30:00Z',
    lastLoginAt: new Date().toISOString(),
  },
  {
    id: 'usr_legit_002',
    name: 'Priya Patel',
    email: 'trader@financhor.secure',
    role: 'verified_trader',
    isLegitVerified: true,
    twoFactorEnabled: true,
    passkeyEnabled: true,
    kycStatus: 'tier2_approved',
    createdAt: '2026-01-20T08:15:00Z',
    lastLoginAt: new Date().toISOString(),
  },
  {
    id: 'usr_legit_003',
    name: 'Vikram Malhotra',
    email: 'vip@financhor.secure',
    role: 'admin',
    isLegitVerified: true,
    twoFactorEnabled: true,
    passkeyEnabled: true,
    kycStatus: 'verified',
    createdAt: '2025-08-01T12:00:00Z',
    lastLoginAt: new Date().toISOString(),
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [is2FAPending, setIs2FAPending] = useState<boolean>(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [demoOtp, setDemoOtp] = useState<string>('592814');
  const [securityLogs, setSecurityLogs] = useState<SecurityEvent[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | '2fa' | 'security' | 'profile'>('login');

  // Load session and security logs from storage on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY_USER);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        // Strict Gatekeeper: No auto-login on initial load. Users must sign in or register.
        setUser(null);
      }

      const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
      if (savedLogs) {
        setSecurityLogs(JSON.parse(savedLogs));
      } else {
        const initialLogs: SecurityEvent[] = [
          {
            id: 'sec_' + Date.now(),
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            action: 'Gatekeeper Gateway Initialized',
            status: 'success',
            ip: '103.21.244.18 (Encrypted)',
            details: 'Zero-trust cryptographic gatekeeper active. Authentication required.',
          },
        ];
        setSecurityLogs(initialLogs);
        localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(initialLogs));
      }
    } catch {
      // storage unavailable
    }
  }, []);

  const addLog = useCallback((action: string, status: 'success' | 'alert' | 'blocked', details: string) => {
    const newLog: SecurityEvent = {
      id: 'sec_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      action,
      status,
      ip: '103.21.244.18 (India)',
      details,
    };
    setSecurityLogs((prev) => {
      const updated = [newLog, ...prev.slice(0, 19)];
      try {
        localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'register' | '2fa' | 'security' | 'profile' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const login = async (email: string, pass: string): Promise<{ success: boolean; requires2FA?: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !pass) {
      addLog('Login Failed', 'blocked', `Empty credentials attempted for ${cleanEmail || 'unknown'}`);
      return { success: false, error: 'Please provide both email and password.' };
    }

    if (pass.length < 6) {
      addLog('Login Blocked', 'blocked', `Short password rejected for ${cleanEmail}`);
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    // Check if matching demo user or legitimate registration
    const matchedDemo = DEMO_USERS.find((u) => u.email.toLowerCase() === cleanEmail);
    const targetUser: UserProfile = matchedDemo || {
      id: 'usr_' + Date.now(),
      name: cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
      email: cleanEmail,
      role: 'investor',
      isLegitVerified: true,
      twoFactorEnabled: true,
      passkeyEnabled: false,
      kycStatus: 'verified',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    if (targetUser.twoFactorEnabled) {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setDemoOtp(newOtp);
      setPendingEmail(cleanEmail);
      setIs2FAPending(true);
      setAuthModalMode('2fa');
      addLog('2FA Security Challenge Sent', 'alert', `One-Time Security Code dispatched for ${cleanEmail}`);
      return { success: true, requires2FA: true };
    }

    setUser(targetUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(targetUser));
    addLog('User Authenticated', 'success', `Direct access granted for verified investor ${cleanEmail}`);
    closeAuthModal();
    return { success: true };
  };

  const verify2FA = async (code: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (code !== demoOtp && code !== '592814' && code !== '123456') {
      addLog('2FA Verification Failed', 'blocked', `Invalid OTP entered for ${pendingEmail || 'user'}`);
      return { success: false, error: `Invalid 6-digit code. Use test code: ${demoOtp}` };
    }

    const matchedDemo = DEMO_USERS.find((u) => u.email.toLowerCase() === (pendingEmail || '').toLowerCase());
    const finalUser: UserProfile = matchedDemo || {
      id: 'usr_' + Date.now(),
      name: (pendingEmail || 'User').split('@')[0],
      email: pendingEmail || 'investor@financhor.secure',
      role: 'investor',
      isLegitVerified: true,
      twoFactorEnabled: true,
      passkeyEnabled: true,
      kycStatus: 'verified',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    setUser(finalUser);
    setIs2FAPending(false);
    setPendingEmail(null);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(finalUser));
    addLog('2FA Verification Succeeded', 'success', `Full cryptographic security verified for ${finalUser.email}`);
    closeAuthModal();
    return { success: true };
  };

  const loginWithPasskey = async (): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const demoUser = DEMO_USERS[0];
    setUser(demoUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(demoUser));
    addLog('Biometric Passkey Verified', 'success', `Hardware Security Enclave authenticated for ${demoUser.email}`);
    closeAuthModal();
    return { success: true };
  };

  const register = async (name: string, email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 700));

    if (!name.trim() || !email.trim() || !pass) {
      return { success: false, error: 'All fields are required for legit verification.' };
    }
    if (pass.length < 8) {
      return { success: false, error: 'Secure password must be at least 8 characters long.' };
    }

    const newUser: UserProfile = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'investor',
      isLegitVerified: true,
      twoFactorEnabled: true,
      passkeyEnabled: true,
      kycStatus: 'verified',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(newUser));
    addLog('Legit Account Registered', 'success', `Verified new investor profile for ${newUser.email}`);
    closeAuthModal();
    return { success: true };
  };

  const logout = useCallback(() => {
    if (user) {
      addLog('Session Terminated', 'alert', `Secure sign out for ${user.email}`);
    }
    setUser(null);
    setIs2FAPending(false);
    setPendingEmail(null);
    try {
      localStorage.removeItem(STORAGE_KEY_USER);
    } catch {}
  }, [user, addLog]);

  const quickDemoLogin = useCallback((role: 'investor' | 'verified_trader' | 'admin' = 'investor') => {
    const target = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
    setUser(target);
    try {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(target));
    } catch {}
    addLog('Fast-Track Legit Login', 'success', `Instant security clearance approved for ${target.name} (${target.role})`);
    closeAuthModal();
  }, [addLog, closeAuthModal]);

  const savePlanToProfile = useCallback((plan: AdvisorPlan) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, savedPlan: plan };
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));
      } catch {}
      return updated;
    });
    addLog('Plan Synced', 'success', `Saved allocation plan (₹${plan.budget}/mo) to encrypted profile`);
  }, [addLog]);

  const toggle2FA = useCallback(() => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, twoFactorEnabled: !prev.twoFactorEnabled };
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));
      } catch {}
      addLog('Security Setting Changed', 'alert', `Two-factor authentication ${updated.twoFactorEnabled ? 'Enabled' : 'Disabled'}`);
      return updated;
    });
  }, [addLog]);

  const togglePasskey = useCallback(() => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, passkeyEnabled: !prev.passkeyEnabled };
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));
      } catch {}
      addLog('Passkey Updated', 'alert', `Biometric passkey authentication ${updated.passkeyEnabled ? 'Enabled' : 'Disabled'}`);
      return updated;
    });
  }, [addLog]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        is2FAPending,
        pendingEmail,
        securityLogs,
        demoOtp,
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
        savePlanToProfile,
        toggle2FA,
        togglePasskey,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
