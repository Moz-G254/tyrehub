import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '@/admin/auth';
import { isSupabaseConfigured } from '@/supabase';
import { useRouter } from '@/router';

export function AdminLoginPage() {
  const { signIn, signUp } = useAdminAuth();
  const { navigate } = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfo(null);

    if (mode === 'signin') {
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        setError(signInError);
        setSubmitting(false);
      } else {
        navigate('/admin/orders');
      }
    } else {
      const { error: signUpError } = await signUp(email, password);
      if (signUpError) {
        if (signUpError.includes('Please sign in')) {
          setInfo(signUpError);
          setMode('signin');
        } else {
          setError(signUpError);
        }
      } else {
        navigate('/admin/orders');
      }
      setSubmitting(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-charcoal-950 p-4">
        <div className="max-w-md w-full rounded-xl bg-charcoal-900 border border-charcoal-800 p-8 text-center">
          <ShieldCheck className="h-12 w-12 mx-auto text-brand-500" />
          <h1 className="mt-4 font-display text-xl font-bold text-white">Database not configured</h1>
          <p className="mt-2 text-sm text-charcoal-400">
            The admin dashboard requires a connected database. Please check your project configuration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal-950 p-4">
      <div className="max-w-md w-full">
        <div className="flex flex-col items-center mb-6">
          <img src="/favicon.svg" alt="TyreHub" className="h-12 w-12 rounded-lg" />
          <h1 className="mt-3 font-display text-2xl font-extrabold text-white">
            TyreHub <span className="text-brand-500">Admin</span>
          </h1>
          <p className="mt-1 text-sm text-charcoal-400">Secure dashboard for staff</p>
        </div>

        <div className="rounded-xl bg-white shadow-2xl p-6 sm:p-8">
          <div className="flex gap-1 rounded-lg bg-charcoal-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(null); setInfo(null); }}
              className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${
                mode === 'signin' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); setInfo(null); }}
              className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors ${
                mode === 'signup' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-500'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@tyrehub.com.au"
                  className="w-full rounded-lg border border-charcoal-200 pl-9 pr-3 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-charcoal-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-lg border border-charcoal-200 pl-9 pr-9 py-2.5 text-sm text-charcoal-900 placeholder:text-charcoal-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-brand-50 border border-brand-200 px-3 py-2.5 text-sm text-brand-700">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-sm text-emerald-700">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign in to dashboard'
                  : 'Create admin account'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-charcoal-400">
            {mode === 'signin'
              ? 'Only authorised staff can access this dashboard.'
              : 'Create your admin credentials to start managing orders.'}
          </p>
        </div>
      </div>
    </div>
  );
}
