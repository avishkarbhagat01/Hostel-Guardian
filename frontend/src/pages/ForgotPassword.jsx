import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Shield, Mail, ArrowLeft, Key, Copy, Check, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your email address.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');
    setResetToken('');

    try {
      const response = await api.post('/auth/forgot-password', { email });
      if (response.data.success) {
        setSuccess('Reset token generated. For testing convenience, the token is provided below.');
        if (response.data.resetToken) {
          setResetToken(response.data.resetToken);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process forgot password request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resetToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-6 relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl"></div>

      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-md fade-in relative z-10">
        {/* Back Link */}
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>

        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <Key className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-white">
            Reset Password
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter your email to obtain a security reset token
          </p>
        </div>

        {/* Success / Error Boxes */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-semibold text-red-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-6 flex flex-col gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-400">
            <p>{success}</p>
          </div>
        )}

        {/* Generated Token Showcase for Testing */}
        {resetToken && (
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3.5 fade-in">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Security Reset Token</p>
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg bg-slate-950 border border-white/5 p-2.5">
                <span className="font-mono text-xs text-white truncate max-w-[240px]">
                  {resetToken}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"
                  title="Copy Token"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Link
              to={`/reset-password/${resetToken}`}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-xs font-bold text-white shadow-md hover:bg-primary/95 transition-all"
            >
              Proceed to Password Reset →
            </Link>
          </div>
        )}

        {/* Form */}
        {!resetToken && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="john.doe@university.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all duration-200"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50"
            >
              {isSubmitting ? 'Requesting...' : 'Request Reset Token'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
