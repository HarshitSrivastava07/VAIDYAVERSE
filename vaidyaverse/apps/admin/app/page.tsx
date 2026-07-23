'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff, Lock, AlertTriangle } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const totpSchema = z.object({
  totp: z.string().length(6, 'TOTP code must be 6 digits').regex(/^\d+$/, 'Numbers only'),
});

type LoginForm = z.infer<typeof loginSchema>;
type TotpForm = z.infer<typeof totpSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'credentials' | 'totp'>('credentials');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionToken, setSessionToken] = useState('');

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const totpForm = useForm<TotpForm>({
    resolver: zodResolver(totpSchema),
  });

  const handleCredentials = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          toast.error('Too many failed attempts. Account locked for 30 minutes.');
        } else {
          toast.error(result.error?.message || 'Login failed');
        }
        return;
      }

      if (result.data.requiresTOTP === false) {
        toast.success('Welcome, Super Admin');
        router.push('/dashboard');
        return;
      }

      setSessionToken(result.data.sessionToken);
      setStep('totp');
      toast.success('Please enter your 2FA code');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTotp = async (data: TotpForm) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/auth/verify-totp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ totp: data.totp, sessionToken }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error?.message || 'Invalid 2FA code');
        return;
      }

      toast.success('Welcome, Super Admin');
      router.push('/dashboard');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050D1A] relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#0FFCBE] opacity-[0.04] blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-[#7C4DFF] opacity-[0.06] blur-[80px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md px-6">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
               style={{ background: 'linear-gradient(135deg, #0FFCBE22, #7C4DFF22)', border: '1px solid rgba(15,252,190,0.2)' }}>
            <Shield className="w-8 h-8" style={{ color: '#0FFCBE' }} />
          </div>
          <h1 className="text-2xl font-bold font-sora text-white">VaidyaVerse Admin</h1>
          <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>Super Admin Dashboard - Authorized Access Only</p>
        </div>

        {/* Warning Banner */}
        <div className="flex items-center gap-3 p-3 rounded-xl mb-6"
             style={{ background: 'rgba(255,179,0,0.08)', border: '1px solid rgba(255,179,0,0.2)' }}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#FFB300' }} />
          <p className="text-xs" style={{ color: '#FFB300' }}>
            All login attempts are logged. Unauthorized access is strictly prohibited.
          </p>
        </div>

        {/* Login Card */}
        <div className="glass rounded-2xl p-8">
          {step === 'credentials' ? (
            <form onSubmit={loginForm.handleSubmit(handleCredentials)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#94A3B8' }}>
                  Admin Email
                </label>
                <input
                  type="email"
                  {...loginForm.register('email')}
                  className="w-full px-4 py-3 rounded-xl text-white text-sm outline-none transition-all"
                  style={{
                    background: '#0A1628',
                    border: loginForm.formState.errors.email
                      ? '1px solid #FF5252'
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                  placeholder="admin@vaidyaverse.in"
                  autoComplete="email"
                />
                {loginForm.formState.errors.email && (
                  <p className="text-xs mt-1" style={{ color: '#FF5252' }}>
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#94A3B8' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...loginForm.register('password')}
                    className="w-full px-4 py-3 pr-12 rounded-xl text-white text-sm outline-none transition-all"
                    style={{
                      background: '#0A1628',
                      border: loginForm.formState.errors.password
                        ? '1px solid #FF5252'
                        : '1px solid rgba(255,255,255,0.1)',
                    }}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                    style={{ color: '#475569' }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-xs mt-1" style={{ color: '#FF5252' }}>
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #0FFCBE, #00E676)', color: '#050D1A' }}
              >
                {isLoading ? 'Verifying...' : 'Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={totpForm.handleSubmit(handleTotp)} className="space-y-5">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
                     style={{ background: 'rgba(15,252,190,0.1)', border: '1px solid rgba(15,252,190,0.2)' }}>
                  <Lock className="w-7 h-7" style={{ color: '#0FFCBE' }} />
                </div>
                <h3 className="font-semibold font-sora">Two-Factor Authentication</h3>
                <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                  Enter the 6-digit code from your authenticator app
                </p>
              </div>

              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  {...totpForm.register('totp')}
                  className="w-full px-4 py-4 rounded-xl text-center text-2xl font-bold tracking-widest text-white outline-none"
                  style={{
                    background: '#0A1628',
                    border: '1px solid rgba(15,252,190,0.3)',
                    letterSpacing: '0.5em',
                  }}
                  placeholder="000000"
                  autoComplete="one-time-code"
                  autoFocus
                />
                {totpForm.formState.errors.totp && (
                  <p className="text-xs mt-2 text-center" style={{ color: '#FF5252' }}>
                    {totpForm.formState.errors.totp.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #0FFCBE, #00E676)', color: '#050D1A' }}
              >
                {isLoading ? 'Verifying 2FA...' : 'Verify & Login'}
              </button>

              <button
                type="button"
                onClick={() => { setStep('credentials'); totpForm.reset(); }}
                className="w-full py-2 text-sm"
                style={{ color: '#94A3B8' }}
              >
                Back to credentials
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#475569' }}>
          VaidyaVerse Admin v1.0 - All sessions are monitored and logged
        </p>
      </div>
    </div>
  );
}
