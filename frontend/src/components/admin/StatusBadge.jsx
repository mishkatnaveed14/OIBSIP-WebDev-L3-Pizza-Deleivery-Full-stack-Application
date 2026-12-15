const statusStyles = {
  'order received': 'bg-tomato-50 text-tomato-700 ring-tomato-600/15 dark:bg-tomato-950/40 dark:text-tomato-300 dark:ring-tomato-400/20',
  pending: 'bg-cheese-400/20 text-stone-800 ring-cheese-600/20 dark:bg-cheese-400/10 dark:text-cheese-400 dark:ring-cheese-400/20',
  'in kitchen': 'bg-cheese-400/20 text-stone-800 ring-cheese-600/20 dark:bg-cheese-400/10 dark:text-cheese-400 dark:ring-cheese-400/20',
  preparing: 'bg-cheese-400/20 text-stone-800 ring-cheese-600/20 dark:bg-cheese-400/10 dark:text-cheese-400 dark:ring-cheese-400/20',
  'sent to delivery': 'bg-basil-500/10 text-basil-700 ring-basil-600/15 dark:bg-basil-500/10 dark:text-basil-500 dark:ring-basil-500/20',
  delivered: 'bg-basil-500/10 text-basil-700 ring-basil-600/15 dark:bg-basil-500/10 dark:text-basil-500 dark:ring-basil-500/20',
  paid: 'bg-basil-500/10 text-basil-700 ring-basil-600/15 dark:bg-basil-500/10 dark:text-basil-500 dark:ring-basil-500/20',
  cancelled: 'bg-stone-100 text-stone-600 ring-stone-500/15 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-600/30',
  failed: 'bg-red-50 text-red-700 ring-red-600/15 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-500/20',
  refunded: 'bg-stone-100 text-stone-600 ring-stone-500/15 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-600/30',
};

export function StatusBadge({ status = 'Unknown', className = '' }) {
  const normalized = String(status).trim().toLowerCase();
  const styles =
    statusStyles[normalized] ||
    'bg-stone-100 text-stone-600 ring-stone-500/15 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-600/30';
  const label = String(status)
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold leading-none ring-1 ring-inset ${styles} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      {label}
    </span>
  );
}
