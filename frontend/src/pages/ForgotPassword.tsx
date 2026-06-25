import React, { useState } from 'react';
import { api } from '../services/api';

interface ForgotPasswordProps {
  onNavigateToLogin: () => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({
  onNavigateToLogin
}) => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !newPassword || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await api.auth.forgotPassword({ email, newPassword });
      setMessage(res.message);
      // Clear fields
      setEmail('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'Password reset failed. Please verify the email is registered.');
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
            Recover your access key.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Enter your registered email address along with a new password. The system will update your password, allowing you to sign back into the command center immediately.
          </p>
        </div>

        <div className="text-slate-500 text-sm z-10">
          © 2026 OpsCenter Inc. All rights reserved.
        </div>
      </div>

      {/* Right Pane - Form Interface */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-[#f5f5f7]">
        <div className="w-full max-w-[440px] flex flex-col">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-[#1d1d1f] tracking-tight">Forgot Password</h2>
            <p className="text-[#86868b] text-sm mt-2">Reset your support credentials</p>
          </div>

          <div className="bg-white border border-[#e5e7eb] rounded-2xl p-8 shadow-apple">
            <h3 className="text-lg font-bold text-[#1d1d1f]">Password Recovery</h3>
            <p className="text-[#86868b] text-xs mt-1 mb-6">Enter your email and new password to restore access.</p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-4 p-3 bg-green-50 border border-green-100 text-green-700 text-xs rounded-xl font-medium">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="apple-input"
                  placeholder="agent@company.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="apple-input"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1d1d1f] mb-1.5 uppercase tracking-wider">
                  Confirm New Password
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
                  'Reset Password'
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-6">
            <button
              onClick={onNavigateToLogin}
              className="text-brand-500 hover:underline font-semibold text-sm focus:outline-none"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
