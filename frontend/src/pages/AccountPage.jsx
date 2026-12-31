import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Truck,
  UserPlus,
} from 'lucide-react';
import zeninLogo from '../assets/zenin-logo.jpg';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import PageMeta from '../components/ui/PageMeta.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';
import api from '../services/api.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useGuestCartStore } from '../store/useGuestCartStore.js';
import { useToastStore } from '../store/useToastStore.js';

const CUSTOMER_BENEFITS = [
  {
    icon: Truck,
    title: 'Live Order Tracking',
    desc: 'Track dispatch status, AWB updates, and invoices from one dashboard.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Healthcare Care',
    desc: 'Manage saved delivery addresses and prescription verification records.',
  },
  {
    icon: CheckCircle2,
    title: 'Synced Cart & Wishlist',
    desc: 'Keep your saved formulations and repeat essentials ready anytime.',
  },
];

export default function AccountPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const { login, register } = useAuthStore();
  const guestItems = useGuestCartStore((s) => s.items);
  const clearGuestCart = useGuestCartStore((s) => s.clear);
  const toast = useToastStore();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (mode === 'forgot') {
        const res = await api.post('/auth/forgot-password', { email });
        const msg =
          res.data?.message ||
          'If an account exists for that email, a password reset link/token has been sent.';
        setInfoMsg(msg);
        toast.info('Reset Requested', msg);
        setMode('reset');
        return;
      }

      if (mode === 'reset') {
        await api.post('/auth/reset-password', {
          token: resetToken,
          password,
        });
        toast.success('Password updated', 'Please sign in with your new password.');
        setPassword('');
        setResetToken('');
        setMode('login');
        return;
      }

      if (mode === 'login') {
        await login({ email, password });
        toast.success('Welcome back', 'You are now signed in.');
      } else {
        await register({ fullName, phone: phone || undefined, email, password });
        toast.success('Account created', 'Welcome to Zenin Pharmaceuticals.');
      }

      if (guestItems.length > 0) {
        await api.post('/cart/merge', { items: guestItems });
        clearGuestCart();
        toast.info('Cart synced', 'Your guest items were merged into your account cart.');
      }
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to authenticate. Please verify your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageMeta
        title={mode === 'register' ? 'Create Account' : 'Customer Sign In'}
        description="Sign in or create your Zenin Pharmaceuticals customer account."
      />

      <div className="grid overflow-hidden rounded-3xl border border-paleblue-200 bg-white shadow-sm lg:grid-cols-12">
        {/* Left Brand & Benefits Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-pharma-700 p-8 text-white lg:col-span-5 lg:p-10">
          <div>
            <div className="inline-flex rounded-2xl bg-white px-4 py-2 shadow-xs">
              <img
                src={zeninLogo}
                alt="Zenin Pharmaceuticals"
                className="h-9 w-auto object-contain"
              />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold leading-tight sm:text-3xl">
              Your Health is our Priority...
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              Access your Zenin Pharmaceuticals customer portal for seamless ordering, verified
              formulations, and tracked doorstep delivery.
            </p>

            <div className="mt-8 space-y-4">
              {CUSTOMER_BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-mint-100">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">{item.title}</p>
                      <p className="text-xs leading-relaxed text-slate-200/90">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-8 border-t border-white/15 pt-4 text-[11px] text-slate-300">
            ISO 9001:2015 Certified • Protected with HTTP-only JWT &amp; CSRF security
          </p>
        </div>

        {/* Right Authentication Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="mint">Customer Portal</Badge>
            <Link
              to="/admin/login"
              className="text-xs font-semibold text-navy-700 hover:text-pharma-700 hover:underline"
            >
              Staff / Admin Sign In →
            </Link>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-navy-950 sm:text-3xl">
            {mode === 'login' && 'Sign In to Your Account'}
            {mode === 'register' && 'Create Customer Account'}
            {mode === 'forgot' && 'Reset Your Password'}
            {mode === 'reset' && 'Enter Reset Token'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'login' && 'Enter your email and password to continue.'}
            {mode === 'register' && 'Register once for faster checkout and live order tracking.'}
            {mode === 'forgot' && 'Enter your registered email to receive a reset token.'}
            {mode === 'reset' && 'Paste your reset token and choose a new password.'}
          </p>

          {(mode === 'login' || mode === 'register') && (
            <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-paleblue-50 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-navy-950 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-navy-950 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mt-5">
              <ErrorState title="Authentication Error" message={errorMsg} />
            </div>
          )}

          {infoMsg && (
            <div className="mt-5 rounded-2xl border border-mint-200 bg-mint-50 p-3.5 text-xs font-medium text-pharma-700">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="auth-name"
                  type="text"
                  label="Full Name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ravi Kumar"
                />
                <Input
                  id="auth-phone"
                  type="tel"
                  label="Mobile Number (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <Input
                id="auth-email"
                type="email"
                label="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            )}

            {mode === 'reset' && (
              <Input
                id="auth-token"
                type="text"
                label="Reset Token"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste reset token from email"
              />
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  label={mode === 'reset' ? 'New Password' : 'Password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  hint={
                    mode === 'register' || mode === 'reset'
                      ? 'Minimum 8 characters with at least one letter and one number.'
                      : undefined
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-8 right-3 rounded-lg p-1 text-slate-400 hover:text-navy-900 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Secure session cookie enabled</span>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="font-semibold text-pharma-700 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              {mode === 'login' && (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Sign In
                </>
              )}
              {mode === 'register' && (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Create Account
                </>
              )}
              {mode === 'forgot' && (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Send Reset Link
                </>
              )}
              {mode === 'reset' && (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Update Password
                </>
              )}
            </Button>

            {(mode === 'forgot' || mode === 'reset') && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full text-center text-xs font-semibold text-navy-700 hover:underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
            )}
          </form>

          {mode === 'register' && (
            <p className="mt-4 text-center text-[11px] text-slate-500">
              By creating an account, you agree to our{' '}
              <Link to="/terms-conditions" className="font-semibold text-navy-900 hover:underline">
                Terms
              </Link>{' '}
              and{' '}
              <Link to="/privacy-policy" className="font-semibold text-navy-900 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
