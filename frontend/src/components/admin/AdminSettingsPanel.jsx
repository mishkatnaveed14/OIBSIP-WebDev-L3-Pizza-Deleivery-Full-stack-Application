import { useState } from 'react';
import { KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import { authApi, parseApiError } from '../../lib/api';
import { formatTimestamp } from '../../lib/format';
import { Card } from '../ui/Card';

export function AdminSettingsPanel({ admin, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const response = await authApi.changeAdminPassword({ currentPassword, newPassword });
      onPasswordChanged?.(response.data.user, response.data.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice(response.message);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-700 dark:text-tomato-500">
          Account security
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-stone-950 dark:text-stone-50">
          Profile settings
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Review your admin account and keep its password secure.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-basil-600/30 bg-basil-500/10 p-3 text-sm text-basil-700 dark:text-basil-400">
          {notice}
        </div>
      )}

      <Card>
        <div className="flex items-center gap-3 border-b border-stone-100 pb-5 dark:border-stone-800">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tomato-50 text-tomato-700 dark:bg-tomato-950/40 dark:text-tomato-300">
            <UserRound className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-lg font-extrabold">{admin?.name || 'Admin'}</h3>
            <p className="text-xs text-stone-500">{admin?.email}</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-basil-500/10 px-2.5 py-1 text-[10px] font-bold text-basil-700 dark:text-basil-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Administrator
          </span>
        </div>
        <dl className="grid gap-4 pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Email status</dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800 dark:text-stone-200">
              {admin?.isVerified ? 'Verified' : 'Not verified'}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Account role</dt>
            <dd className="mt-1 text-sm font-semibold capitalize text-stone-800 dark:text-stone-200">
              {admin?.role || 'admin'}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Account created</dt>
            <dd className="mt-1 text-sm font-semibold text-stone-800 dark:text-stone-200">
              {admin?.createdAt ? formatTimestamp(admin.createdAt) : '—'}
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <div className="mb-5 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-tomato-600" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-extrabold">Change password</h3>
            <p className="mt-0.5 text-xs text-stone-500">
              Your current password is required. Other sessions will need to sign in again.
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300 sm:col-span-2">
            Current password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            New password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Confirm new password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 w-fit rounded-xl bg-tomato-600 px-5 text-sm font-bold text-white transition hover:bg-tomato-700 disabled:opacity-60 sm:col-span-2"
          >
            {saving ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </Card>
    </section>
  );
}
