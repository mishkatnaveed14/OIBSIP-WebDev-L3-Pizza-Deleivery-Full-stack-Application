import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Tag, Trash2 } from 'lucide-react';
import { adminApi, parseApiError } from '../../lib/api';
import { formatINR } from '../../lib/format';
import { Card } from '../ui/Card';

const toLocalInput = (date) => {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 16);
};

const initialForm = () => {
  const startsAt = new Date();
  const endsAt = new Date(startsAt);
  endsAt.setDate(endsAt.getDate() + 30);
  return {
    title: '',
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: '10',
    startsAt: toLocalInput(startsAt),
    endsAt: toLocalInput(endsAt),
  };
};

const getDealState = (deal) => {
  const now = Date.now();
  if (!deal.isActive) return 'Paused';
  if (new Date(deal.startsAt).getTime() > now) return 'Scheduled';
  if (new Date(deal.endsAt).getTime() < now) return 'Expired';
  return 'Live';
};

export function AdminDealsPanel() {
  const [deals, setDeals] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadDeals = async () => {
    setLoading(true);
    try {
      setDeals(await adminApi.deals());
      setError('');
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await adminApi.createDeal({
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      setNotice(response.message);
      setForm(initialForm());
      await loadDeals();
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (deal) => {
    setError('');
    setNotice('');
    try {
      const response = await adminApi.updateDeal(deal._id, { isActive: !deal.isActive });
      setDeals((current) =>
        current.map((item) => (item._id === deal._id ? response.data.deal : item)),
      );
      setNotice(response.message);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  const handleDelete = async (deal) => {
    if (!window.confirm(`Delete the ${deal.code} deal? This cannot be undone.`)) return;
    setError('');
    setNotice('');
    try {
      const response = await adminApi.deleteDeal(deal._id);
      setDeals((current) => current.filter((item) => item._id !== deal._id));
      setNotice(response.message);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-700 dark:text-tomato-500">
          Promotions
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-stone-950 dark:text-stone-50">
          Deals
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Create, schedule, pause, and remove promotional deals for your store.
        </p>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Deal codes are managed here; applying them to Stripe checkout is not enabled yet.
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
        <div className="mb-5 flex items-center gap-2">
          <Plus className="h-4 w-4 text-tomato-600" aria-hidden="true" />
          <h3 className="font-display text-base font-extrabold">Create a deal</h3>
        </div>
        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Deal title
            <input
              required
              minLength={3}
              maxLength={100}
              value={form.title}
              onChange={updateForm('title')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
              placeholder="Weekend pizza special"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Deal code
            <input
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z0-9-]+"
              value={form.code}
              onChange={updateForm('code')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm uppercase dark:border-stone-700 dark:bg-stone-900"
              placeholder="WEEKEND10"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Discount type
            <select
              value={form.discountType}
              onChange={updateForm('discountType')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            >
              <option value="percent">Percent</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Discount value
            <input
              type="number"
              required
              min="0.01"
              max={form.discountType === 'percent' ? '100' : undefined}
              step="0.01"
              value={form.discountValue}
              onChange={updateForm('discountValue')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300 sm:col-span-2">
            Description
            <input
              required
              minLength={5}
              maxLength={300}
              value={form.description}
              onChange={updateForm('description')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
              placeholder="Tell customers what this offer is for"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Starts
            <input
              type="datetime-local"
              required
              value={form.startsAt}
              onChange={updateForm('startsAt')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <label className="text-xs font-semibold text-stone-600 dark:text-stone-300">
            Ends
            <input
              type="datetime-local"
              required
              value={form.endsAt}
              onChange={updateForm('endsAt')}
              className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-end rounded-xl bg-tomato-600 px-4 text-sm font-bold text-white transition hover:bg-tomato-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving…' : 'Add deal'}
          </button>
        </form>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {loading ? (
          Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-3xl bg-white dark:bg-stone-900" />
          ))
        ) : deals.length === 0 ? (
          <Card className="xl:col-span-2 py-12 text-center">
            <Tag className="mx-auto h-8 w-8 text-stone-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold">No deals created yet</p>
            <p className="mt-1 text-xs text-stone-500">Create a deal to start organizing promotions.</p>
          </Card>
        ) : (
          deals.map((deal) => {
            const state = getDealState(deal);
            return (
              <Card key={deal._id} className="flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cheese-400/20 text-tomato-700 dark:text-cheese-300">
                      <Tag className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-extrabold">{deal.title}</h3>
                      <p className="mt-1 text-xs text-stone-500">{deal.description}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    state === 'Live'
                      ? 'bg-basil-500/10 text-basil-700 dark:text-basil-300'
                      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'
                  }`}>
                    {state}
                  </span>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
                  <div>
                    <p className="font-mono text-lg font-bold text-tomato-700 dark:text-tomato-400">
                      {deal.code}
                      <span className="ml-2 text-sm text-stone-600 dark:text-stone-300">
                        {deal.discountType === 'percent'
                          ? `${deal.discountValue}% off`
                          : `${formatINR(deal.discountValue)} off`}
                      </span>
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-stone-500">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Date(deal.startsAt).toLocaleDateString()} – {new Date(deal.endsAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggle(deal)}
                      className="min-h-9 rounded-lg border border-stone-200 px-3 text-xs font-bold hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"
                    >
                      {deal.isActive ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(deal)}
                      aria-label={`Delete ${deal.code}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-red-600 hover:bg-red-50 dark:border-stone-700 dark:text-red-300 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </section>
  );
}
