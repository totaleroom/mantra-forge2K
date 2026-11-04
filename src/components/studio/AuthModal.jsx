import React, { useState } from 'react';
import { X, Lock, Mail, User, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { authClient } from '../../lib/auth-client';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authClient.signIn.email({
        email,
        password,
      });

      if (res.error) {
        setError(res.error.message || 'Invalid email or password.');
      } else {
        if (onAuthSuccess) onAuthSuccess(res.data?.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'An unexpected connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authClient.signUp.email({
        email,
        password,
        name: name || email.split('@')[0],
      });

      if (res.error) {
        setError(res.error.message || 'Failed to create account.');
      } else {
        if (onAuthSuccess) onAuthSuccess(res.data?.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'An error occurred during account creation.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await authClient.forgetPassword({
        email,
        redirectTo: window.location.origin + '/reset-password',
      });

      if (res.error) {
        setError(res.error.message || 'Failed to send recovery email.');
      } else {
        setSuccess('Password reset instructions generated.');
      }
    } catch (err) {
      setError('An error occurred during password recovery.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-surface border border-museum-gray rounded-2xl shadow-2xl overflow-hidden relative">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-secondary hover:text-on-background hover:bg-surface-container transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-museum-gray/60 bg-surface-container/30">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-code text-[11px] font-bold tracking-wider text-primary uppercase">
              Mantra / Auth Portal
            </span>
          </div>
          <h2 className="font-display-xl text-xl font-bold text-on-background">
            {mode === 'signin' && 'Sign in to Mantra Forge'}
            {mode === 'signup' && 'Create your SaaS Workspace'}
            {mode === 'forgot' && 'Reset Workspace Password'}
          </h2>
          <p className="font-body-sm text-xs text-secondary mt-1">
            {mode === 'signin' && 'Access multi-tenant projects, synced packs, and cloud persistence.'}
            {mode === 'signup' && 'Join Mantra Forge to build and deploy autonomous full-stack applications.'}
            {mode === 'forgot' && 'Enter your workspace email to receive recovery instructions.'}
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 pt-5">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-mono-code text-secondary mb-1 font-medium">Workspace Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="user@example.com"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-mono-code text-secondary font-medium">Password</label>
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                    className="text-[11px] font-mono-code text-primary hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-accent text-white text-xs font-mono-code font-bold transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-secondary">New to Mantra Forge? </span>
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); }}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </div>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="block text-xs font-mono-code text-secondary mb-1 font-medium">Your Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="John Doe"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code text-secondary mb-1 font-medium">Work Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="john@company.com"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-code text-secondary mb-1 font-medium">Password (Min 8 characters)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder="••••••••"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-accent text-white text-xs font-mono-code font-bold transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{loading ? 'Creating Account...' : 'Get Started'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-secondary">Already have an account? </span>
                <button
                  type="button"
                  onClick={() => { setMode('signin'); setError(''); }}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-mono-code text-secondary mb-1 font-medium">Registered Workspace Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-secondary/60 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="user@example.com"
                    className="w-full bg-surface-container-lowest border border-museum-gray focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-xl pl-9 pr-3 py-2 text-xs font-mono-code text-on-background outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-accent text-white text-xs font-mono-code font-bold transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{loading ? 'Sending...' : 'Send Recovery Link'}</span>
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setMode('signin'); setError(''); }}
                  className="text-xs font-semibold text-secondary hover:text-on-background cursor-pointer"
                >
                  ← Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
