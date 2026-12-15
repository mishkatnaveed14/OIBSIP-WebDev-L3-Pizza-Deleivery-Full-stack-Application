import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Users } from 'lucide-react';
import { adminApi, parseApiError } from '../../lib/api';
import { formatINR, formatTimestamp } from '../../lib/format';
import { Card } from '../ui/Card';

const PAGE_SIZE = 10;

export function AdminCustomersPanel() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi
      .customers({ page, limit: PAGE_SIZE, search })
      .then((response) => {
        if (!active) return;
        setCustomers(response.data.customers);
        setTotal(response.total);
        setPages(response.pages);
        setError('');
      })
      .catch((err) => {
        if (active) setError(parseApiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-700 dark:text-tomato-500">
            Customer directory
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-stone-950 dark:text-stone-50">
            Customers
          </h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Verified accounts and paid-order history.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-600 dark:border-stone-700 dark:bg-[#191715] dark:text-stone-300">
          <Users className="h-4 w-4 text-tomato-600" aria-hidden="true" />
          {loading ? 'Loading customers' : `${total} total customers`}
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-stone-100 p-4 dark:border-stone-800 sm:p-5">
          <label className="relative block w-full max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, or phone"
              aria-label="Search customers"
              className="h-10 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-3 text-sm text-stone-800 outline-none focus:border-tomato-400 focus:ring-4 focus:ring-tomato-600/10 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
            />
          </label>
        </div>
        {error ? (
          <div className="p-8 text-center text-sm text-red-700 dark:text-red-300" role="alert">
            {error}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-stone-50 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500 dark:bg-stone-900/70">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Lifetime spend</th>
                  <th className="px-5 py-3">Last order</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {loading
                  ? Array.from({ length: 5 }, (_, index) => (
                      <tr key={index} className="animate-pulse">
                        {Array.from({ length: 6 }, (_, cell) => (
                          <td key={cell} className="px-5 py-4">
                            <span className="block h-3 w-24 rounded bg-stone-100 dark:bg-stone-800" />
                          </td>
                        ))}
                      </tr>
                    ))
                  : customers.map((customer) => (
                      <tr key={customer._id} className="text-sm">
                        <td className="px-5 py-4">
                          <p className="font-bold text-stone-900 dark:text-stone-100">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                            {customer.email}
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                customer.isVerified
                                  ? 'bg-basil-500/10 text-basil-700 dark:text-basil-300'
                                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {customer.isVerified ? 'Verified' : 'Unverified'}
                            </span>
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-stone-600 dark:text-stone-300">
                          {customer.phone || '—'}
                        </td>
                        <td className="px-5 py-4 font-semibold tabular-nums">
                          {customer.orderCount}
                        </td>
                        <td className="px-5 py-4 font-semibold tabular-nums">
                          {formatINR(customer.totalSpent)}
                        </td>
                        <td className="px-5 py-4 text-xs text-stone-500">
                          {customer.lastOrderAt ? formatTimestamp(customer.lastOrderAt) : 'No orders'}
                        </td>
                        <td className="px-5 py-4 text-xs text-stone-500">
                          {formatTimestamp(customer.createdAt)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
            {!loading && customers.length === 0 && (
              <div className="px-6 py-14 text-center">
                <Users className="mx-auto h-8 w-8 text-stone-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-stone-800 dark:text-stone-200">
                  {search ? 'No matching customers' : 'No customers yet'}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {search ? 'Try another search.' : 'Customer accounts will appear here.'}
                </p>
              </div>
            )}
          </div>
        )}
        {!error && pages > 1 && (
          <div className="flex items-center justify-between border-t border-stone-100 px-5 py-3 text-xs dark:border-stone-800">
            <span className="text-stone-500">
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-stone-200 p-2 disabled:opacity-40 dark:border-stone-700"
                aria-label="Previous customer page"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={page >= pages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-stone-200 p-2 disabled:opacity-40 dark:border-stone-700"
                aria-label="Next customer page"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
