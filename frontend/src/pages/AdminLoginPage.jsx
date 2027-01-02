import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import zeninLogo from '../assets/zenin-logo.jpg';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ErrorState } from '../components/ui/StateFeedback.jsx';
import { useAuthStore } from '../store/useAuthStore.js';
import { useToastStore } from '../store/useToastStore.js';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { adminLogin } = useAuthStore();
  const toast = useToastStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await adminLogin({ email, password });
      toast.success('Welcome back', 'Signed in to Zenin Admin Console.');
      navigate('/admin');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to sign in. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paleblue-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-paleblue-200 bg-white p-7 shadow-sm">
        <div className="text-center">
          <img
            src={zeninLogo}
            alt="Zenin Pharmaceuticals"
            className="mx-auto h-12 w-auto object-contain"
          />
          <div className="mt-4">
            <Badge tone="navy">Staff &amp; Admin Portal</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-navy-950">Admin Sign In</h1>
          <p className="mt-1 text-xs text-slate-500">
            Authorized Zenin Pharmaceuticals personnel only.
          </p>
        </div>

        {errorMsg && (
          <div className="mt-5">
            <ErrorState title="Authentication Error" message={errorMsg} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            id="admin-email"
            type="email"
            label="Staff Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@zeninpharma.com"
          />
          <div className="relative">
            <Input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-8 right-3 rounded-lg p-1 text-slate-400 transition-colors hover:text-navy-900 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
            <Lock className="h-4 w-4" aria-hidden="true" />
            Sign In to Console
          </Button>
        </form>
      </div>
    </div>
  );
}
