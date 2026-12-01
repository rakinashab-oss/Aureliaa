import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { loginAdmin, sendAdminPasswordReset } from '../../services/authService';

function getFriendlyAuthError(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes before trying again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Authentication Console.';
    case 'auth/unauthorized-admin':
      return 'This account does not have administrator access.';
    default:
      return err?.message || 'Unable to sign in. Please try again.';
  }
}

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetMessage('');

    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginAdmin(email, password);
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setResetMessage('');

    if (!email.trim()) {
      setError('Enter your admin email address first to receive a password reset link.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendAdminPasswordReset(email);
      setResetMessage('Password reset email sent. Please check your inbox (and spam folder).');
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-md space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-[#F3ECE4] border border-[#E2DAD0] rounded-full flex items-center justify-center text-[#9E6D65]">
            <Lock size={20} strokeWidth={1.75} />
          </div>
          <p className="text-[11px] uppercase tracking-widest text-[#9E6D65] font-medium">
            Aureliaa Concierge
          </p>
          <h1 className="font-serif text-3xl text-[#1E1D1B] font-normal">
            Merchant Portal Sign In
          </h1>
          <p className="text-xs text-[#6B635A] font-light">
            Sign in with your authorized administrator credentials to manage orders and inventory.
          </p>
        </div>

        <div className="bg-[#FCFAF7] border border-[#EAE3D9] p-6 sm:p-8 rounded-[2px] shadow-xs">
          {error && (
            <div className="mb-5 p-3.5 bg-[#FDF2F2] border border-[#E8A5A5] rounded-[2px] text-xs text-[#9E2A2B] flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetMessage && (
            <div className="mb-5 p-3.5 bg-[#F2F8F3] border border-[#A8D5B0] rounded-[2px] text-xs text-[#2D6A4F] flex items-start gap-2">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              <span>{resetMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-[11px] uppercase tracking-wider text-[#5C554E] font-medium mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C847A]" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aureliaa.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] placeholder-[#A89B8D] focus:outline-none focus:border-[#9E6D65]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-password" className="block text-[11px] uppercase tracking-wider text-[#5C554E] font-medium">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isSubmitting}
                  className="text-[11px] text-[#9E6D65] hover:text-[#7D514A] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C847A]" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 bg-[#FAF8F5] border border-[#D5CCC0] rounded-[2px] text-xs text-[#1E1D1B] placeholder-[#A89B8D] focus:outline-none focus:border-[#9E6D65]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C847A] hover:text-[#1E1D1B] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 bg-[#1E1D1B] hover:bg-[#9E6D65] disabled:opacity-60 text-[#FAF8F5] text-xs uppercase tracking-widest font-medium py-3 rounded-[2px] transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#EAE3D9] flex items-center justify-center gap-1.5 text-[11px] text-[#7A736B]">
            <ShieldCheck size={13} className="text-[#9E6D65]" />
            <span>Protected by Firebase Authentication</span>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#5C554E] hover:text-[#1E1D1B] transition-colors"
          >
            <ArrowLeft size={13} /> Return to Storefront
          </Link>
        </div>

      </div>
    </div>
  );
}
