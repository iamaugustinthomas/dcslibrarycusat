import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { AuthStatusResponse } from '../types/library';

interface AdminLoginModalProps {
  open: boolean;
  authStatus: AuthStatusResponse | null;
  onClose: () => void;
  onSetupAdmin: (username: string, password: string) => Promise<void>;
  onLoginAdmin: (username: string, password: string) => Promise<void>;
}

export function AdminLoginModal({
  open,
  authStatus,
  onClose,
  onSetupAdmin,
  onLoginAdmin,
}: AdminLoginModalProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isFirstRunSetup = Boolean(authStatus?.needsSetup);

  useEffect(() => {
    if (open) {
      setError('');
      setPassword('');
      setConfirmPassword('');
      setUsername('admin');
    }
  }, [open, isFirstRunSetup]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError('Please enter both username and password.');
      return;
    }

    if (isFirstRunSetup) {
      if (password.length < 6) {
        setError('Choose a password with at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isFirstRunSetup) {
        await onSetupAdmin(cleanUser, password);
      } else {
        await onLoginAdmin(cleanUser, password);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF4FB] text-[#1E3A8A]">
              {isFirstRunSetup ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2
                id="admin-auth-title"
                className="font-serif text-xl font-semibold text-[#0F172A]"
              >
                {isFirstRunSetup ? 'Initialize Librarian Account' : 'DCS Library Librarian Login'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFirstRunSetup
                  ? 'One-time setup to claim librarian editing access'
                  : ' '}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isFirstRunSetup && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-slate-600">
            Create the primary librarian account to manage portals, images, notices, and library
            settings. You can update this password anytime under Site Settings.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-sm font-medium text-slate-700"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-slate-700"
            >
              {isFirstRunSetup ? 'Set Librarian Password' : 'Password'}
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isFirstRunSetup ? 'At least 6 characters' : 'Enter password'}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          {isFirstRunSetup && (
            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172554] disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : isFirstRunSetup
                  ? 'Activate Librarian & Sign In'
                  : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
