import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Card } from '../ui/Card';

function TableMessage({ icon: Icon, title, description, action }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-base font-bold text-stone-900 dark:text-stone-100">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-stone-500 dark:text-stone-400">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function DataTable({
  columns = [],
  rows = [],
  getRowKey = (row, index) => row.id ?? row._id ?? index,
  loading = false,
  error = '',
  onRetry,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'There are no records to show right now.',
  ariaLabel = 'Data table',
  className = '',
}) {
  return (
    <Card padding="none" className={`overflow-hidden ${className}`}>
      {loading ? (
        <div className="space-y-4 p-5" aria-label="Loading table" aria-busy="true">
          {Array.from({ length: 5 }, (_, row) => (
            <div
              key={row}
              className="grid grid-cols-3 gap-4 border-b border-stone-100 pb-4 last:border-0 dark:border-stone-800 sm:grid-cols-5"
            >
              {Array.from({ length: columns.length || 5 }, (_, column) => (
                <span
                  key={column}
                  className="h-4 animate-pulse rounded bg-stone-100 motion-reduce:animate-none dark:bg-stone-800"
                />
              ))}
            </div>
          ))}
        </div>
      ) : error ? (
        <TableMessage
          icon={AlertCircle}
          title="Couldn't load this data"
          description={error}
          action={
            onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-tomato-600 px-4 text-sm font-bold text-white transition hover:bg-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 focus-visible:ring-offset-2"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try again
              </button>
            )
          }
        />
      ) : rows.length === 0 ? (
        <TableMessage
          icon={Inbox}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left" aria-label={ariaLabel}>
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/80 dark:border-stone-800 dark:bg-stone-900/70">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`whitespace-nowrap px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400 ${
                      column.headerClassName || ''
                    }`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {rows.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row, rowIndex)}
                  className="transition-colors hover:bg-[#FAF8F5] dark:hover:bg-stone-900/60"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`whitespace-nowrap px-5 py-4 text-sm text-stone-700 dark:text-stone-300 ${
                        column.className || ''
                      }`}
                    >
                      {column.render
                        ? column.render(row[column.key], row, rowIndex)
                        : row[column.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
