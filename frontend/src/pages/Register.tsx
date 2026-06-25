import React, { useState } from 'react';
import { Shield, Zap, LayoutGrid } from 'lucide-react';
import { api } from '../services/api';

interface RegisterProps {
  onRegisterSuccess: (token: string, user: any) => void;
  onNavigateToLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({
  onRegisterSuccess,
  onNavigateToLogin
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.auth.register({ 
        email, 
        password, 
        full_name: fullName 
      });
      onRegisterSuccess(res.token, res.user);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try a different email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-screen bg-[#f5f5f7]">
      {/* Left Pane - Command Center Banner */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-16 text-white relative overflow-hidden bg-gradient-to-b from-[#0b1528] to-[#050b14]">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center border border-brand-400/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight">OpsCenter Support</span>
        </div>

        <div className="my-auto z-10 max-w-lg">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white mb-6">
            Get started with OpsCenter support today.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed mb-12">
            Create an account to submit tickets, track existing inquiries, and communicate directly with our support technicians.
          </p>

          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wider uppercase text-slate-200">Fast Resolution</h3>
                <p className="text-slate-400 text-sm mt-0.5">Tickets are routed to specialized teams automatically.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wider uppercase text-slate-200">Track Anything</h3>
                <p className="text-slate-400 text-sm mt-0.5">Filter, search, and monitor status updates in real-time.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-slate-500 text-sm z-10">
          © 2026 OpsCenter Inc. All rights reserved.
        </div>
      </div>

      {/* Right Pane - Form Interface */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-[#f5f5f7]">
        <div className="w-full max-w-[440px] flex flex-col">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-[#1d1d1f] tracking-tight">Create an account</h2>
            <p className="text-[#86868b] text-sm mt-2">Join OpsCenter Support dashboard</p>
          </div>

          <div className="bg-white border border-[#e5e7eb] rounded-2xl p-8 shadow-apple">
            <h3 className="text-lg font-bold text-[#1d1d1f]">Registration</h3>
            <p className="text-[#86868b] text-xs mt-1 mb-6">Enter your details to register as a support user.</p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Full name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="apple-input"
                  placeholder="Rohit Sohla"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="apple-input"
                  placeholder="rohit@company.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="apple-input"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="apple-input"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="apple-btn-primary w-full mt-2 flex justify-center items-center"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  'Sign up'
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-6">
            <p className="text-sm text-[#86868b]">
              Already have an account?{' '}
              <button
                onClick={onNavigateToLogin}
                className="text-brand-500 hover:underline font-semibold focus:outline-none"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
