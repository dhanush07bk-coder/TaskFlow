import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

function formatAuthError(err: any): string {
  const msg = err?.message || '';
  if (msg === 'Failed to fetch' || err?.name === 'AuthRetryableFetchError') {
    return 'Network error reaching Supabase ("Failed to fetch"). Check your internet connection, DNS/VPN settings, or Supabase project configuration.';
  }
  if (msg.toLowerCase().includes('email not confirmed')) {
    return 'Email not confirmed yet. Please open the confirmation link in your inbox or resend the confirmation email below.';
  }
  if (msg.toLowerCase().includes('invalid login credentials')) {
    return 'Invalid email or password. If this email already exists, verify your password, check email confirmation, or use "Forgot password?".';
  }
  return msg || 'Authentication failed. Please check your credentials.';
}

export function Login() {
  const {
    signIn,
    signUp,
    resetPassword,
    updatePassword,
    resendConfirmation,
    passwordRecovery,
    clearPasswordRecovery,
    darkMode,
    toggleDarkMode,
  } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'recovery'>(
    passwordRecovery ? 'recovery' : 'signin'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showResendConfirmation, setShowResendConfirmation] = useState(false);

  useEffect(() => {
    if (passwordRecovery) {
      setMode('recovery');
      setError(null);
      setSuccessMessage('Enter a new password for your TaskFlow Café account.');
    }
  }, [passwordRecovery]);

  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isRecovery = mode === 'recovery';

  const switchMode = (nextMode: 'signin' | 'signup' | 'forgot' | 'recovery') => {
    setMode(nextMode);
    setError(null);
    setSuccessMessage(null);
    setShowResendConfirmation(false);
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: resendError } = await resendConfirmation(email.trim());
      if (resendError) throw resendError;
      setSuccessMessage('Confirmation email resent! Please check your inbox and spam folder.');
      setShowResendConfirmation(false);
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setShowResendConfirmation(false);

    if (isForgot) {
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      setLoading(true);
      try {
        const { error: resetError } = await resetPassword(email.trim());
        if (resetError) throw resetError;
        setSuccessMessage('Password reset link sent! Check your email inbox.');
      } catch (err: any) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (isRecovery) {
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setLoading(true);
      try {
        const { error: updateError } = await updatePassword(password);
        if (updateError) throw updateError;
        setSuccessMessage('Password updated successfully! You can now sign in.');
        setPassword('');
        setConfirmPassword('');
        setMode('signin');
      } catch (err: any) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (isSignup) {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignup) {
        const { data, error: signUpError } = await signUp(email.trim(), password, fullName.trim());
        if (signUpError) {
          throw signUpError;
        }
        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError('An account with this email already exists. Please sign in or use "Forgot password?".');
          setMode('signin');
          return;
        }
        if (data?.session) {
          setSuccessMessage('Account created and signed in!');
        } else {
          setSuccessMessage('Registration successful! Please check your email and click the confirmation link before signing in.');
          setShowResendConfirmation(true);
          setMode('signin');
        }
      } else {
        const { error: signInError } = await signIn(email.trim(), password);
        if (signInError) {
          if (signInError.message?.toLowerCase().includes('email not confirmed')) {
            setShowResendConfirmation(true);
          }
          throw signInError;
        }
      }
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-gutter-md sm:p-gutter-lg bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased transition-colors">
      <div className="w-full max-w-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-lg p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-11 h-11 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">local_cafe</span>
          </div>
          <div>
            <h1 className="font-display text-display-md text-light-on-surface dark:text-dark-on-surface">
              TaskFlow
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              A little café for your busy mind.
            </p>
          </div>
        </div>

        {!isSupabaseConfigured() && (
          <div className="p-3 rounded-[8px] border border-warning bg-warning-container text-on-warning-container text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Supabase publishable key is missing. Set <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment.
            </span>
          </div>
        )}

        {/* Mode Tabs (Sign In / Create Account) */}
        {!isForgot && !isRecovery && (
          <div className="grid grid-cols-2 p-1 rounded-[8px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2 rounded-[6px] font-label text-label-md transition-colors ${!isSignup
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2 rounded-[6px] font-label text-label-md transition-colors ${isSignup
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-[8px] border border-error bg-error-container text-on-error-container text-body-sm space-y-2" role="alert">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {showResendConfirmation && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading}
                className="font-label text-label-md underline hover:opacity-80"
              >
                Resend confirmation email
              </button>
            )}
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-[8px] border border-success bg-success-container text-on-success-container text-body-sm space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
            {showResendConfirmation && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading}
                className="font-label text-label-md underline hover:opacity-80"
              >
                Resend confirmation email
              </button>
            )}
          </div>
        )}

        {/* Sign In / Sign Up / Recovery Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {isSignup && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Maya Lin"
                required={isSignup}
                className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-caramel dark:focus:border-dark-primary focus:ring-1 focus:ring-caramel dark:focus:ring-dark-primary focus:outline-none"
              />
            </label>
          )}

          {!isRecovery && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@taskflow.cafe"
                required
                className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-caramel dark:focus:border-dark-primary focus:ring-1 focus:ring-caramel dark:focus:ring-dark-primary focus:outline-none"
              />
            </label>
          )}

          {!isForgot && (
            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {isRecovery ? 'New password' : 'Password'}
                </span>
                {!isSignup && !isRecovery && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface pl-3 pr-10 py-2.5 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel dark:focus:border-dark-primary focus:ring-1 focus:ring-caramel dark:focus:ring-dark-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>
          )}

          {(isSignup || isRecovery) && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Confirm password</span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full rounded-[8px] border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-caramel dark:focus:border-dark-primary focus:ring-1 focus:ring-caramel dark:focus:ring-dark-primary focus:outline-none"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-gutter-md rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg text-center hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading
              ? 'Brewing...'
              : isForgot
                ? 'Send Reset Link'
                : isRecovery
                  ? 'Update Password'
                  : isSignup
                    ? 'Create Account'
                    : 'Sign In to Workspace'}
          </button>

          {(isForgot || isRecovery) && (
            <button
              type="button"
              onClick={() => {
                clearPasswordRecovery();
                switchMode('signin');
              }}
              className="w-full text-center font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </form>

        <div className="pt-gutter-md border-t border-light-outline dark:border-dark-outline flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>{darkMode ? 'Prefer daylight?' : 'Prefer cozy dark?'}</span>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
          >
            {darkMode ? 'Switch to Warm Cream' : 'Switch to Dark Coffee'}
          </button>
        </div>
      </div>
    </main>
  );
}
