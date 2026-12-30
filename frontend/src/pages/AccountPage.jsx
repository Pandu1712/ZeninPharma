import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, UserPlus } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';
import { useAuthStore } from '../store/useAuthStore.js';
import { useGuestCartStore } from '../store/useGuestCartStore.js';
import { useToastStore } from '../store/useToastStore.js';
import api from '../services/api.js';

export default function AccountPage() {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login, register } = useAuthStore();
  const guestItems = useGuestCartStore((s) => s.items);
  const clearGuestCart = useGuestCartStore((s) => s.clear);
  const toast = useToastStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email, password });
        toast.success('Welcome back', 'You are now signed in.');
      } else {
        await register({ fullName, email, password });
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
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-paleblue-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="text-center">
          <Badge tone="mint">Customer Portal</Badge>
          <h1 className="mt-3 text-2xl font-extrabold text-navy-950">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {mode === 'login'
              ? 'Sign in to manage orders and saved addresses.'
              : 'Register for faster checkout and order tracking.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-paleblue-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Register
          </button>
        </div>

        {errorMsg && (
          <div className="mt-5">
            <ErrorState title="Authentication Error" message={errorMsg} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <Input
              id="auth-name"
              type="text"
              label="Full Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
            />
          )}

          <Input
            id="auth-email"
            type="email"
            label="Email Address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <Input
            id="auth-password"
            type="password"
            label="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            hint={
              mode === 'register'
                ? 'Minimum 8 characters with at least one letter and one number.'
                : undefined
            }
          />

          <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
            {mode === 'login' ? (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Sign In
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Create Account
              </>
            )}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Zenin Staff?{' '}
          <Link to="/admin/login" className="font-semibold text-navy-900 hover:underline">
            Admin Portal Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
