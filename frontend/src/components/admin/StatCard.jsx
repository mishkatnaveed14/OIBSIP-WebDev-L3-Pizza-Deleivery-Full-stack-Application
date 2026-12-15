import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { animate, useReducedMotion } from 'motion/react';
import { Card } from '../ui/Card';

const defaultFormat = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);

export function StatCard({
  label,
  value,
  formatValue = defaultFormat,
  icon: Icon,
  trend,
  trendLabel = 'vs. previous period',
  loading = false,
  className = '',
}) {
  const reduceMotion = useReducedMotion();
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    if (!numeric || reduceMotion) {
      setAnimatedValue(numeric ? value : 0);
      return undefined;
    }

    const controls = animate(0, value, {
      duration: 0.75,
      ease: 'easeOut',
      onUpdate: setAnimatedValue,
    });

    return () => controls.stop();
  }, [numeric, reduceMotion, value]);

  if (loading) {
    return (
      <Card className={`min-h-[150px] ${className}`}>
        <div className="animate-pulse motion-reduce:animate-none">
          <div className="h-3 w-28 rounded bg-stone-200 dark:bg-stone-700" />
          <div className="mt-5 h-8 w-36 rounded-lg bg-stone-200 dark:bg-stone-700" />
          <div className="mt-4 h-3 w-24 rounded bg-stone-100 dark:bg-stone-800" />
        </div>
      </Card>
    );
  }

  const trendDirection = trend?.direction === 'down' ? 'down' : 'up';
  const trendIsPositive = trend?.positive ?? trendDirection === 'up';
  const TrendIcon = trendDirection === 'down' ? ArrowDownRight : ArrowUpRight;

  return (
    <Card className={`min-h-[150px] ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-500 dark:text-stone-400">{label}</p>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-tight text-stone-950 tabular-nums dark:text-stone-50">
            {numeric ? formatValue(animatedValue) : value ?? '—'}
          </p>
        </div>
        {Icon && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-tomato-50 text-tomato-700 dark:bg-tomato-950/40 dark:text-tomato-300">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
      </div>
      {trend && (
        <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
          <span
            className={`inline-flex items-center gap-0.5 font-bold ${
              trendIsPositive ? 'text-basil-600 dark:text-basil-500' : 'text-red-600 dark:text-red-400'
            }`}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {trend.value}
          </span>
          <span className="text-stone-500 dark:text-stone-400">{trendLabel}</span>
        </div>
      )}
    </Card>
  );
}
