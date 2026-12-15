import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  IndianRupee,
  Pizza,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../ui/Card';
import { SafeImage } from '../ui/SafeImage';
import { DataTable } from './DataTable';
import { StatCard } from './StatCard';
import { StatusBadge } from './StatusBadge';
import { formatINR, formatTimestamp, getPizzaImageUrl } from '../../lib/format';

const ORDER_STATUSES = [
  'Order Received',
  'In Kitchen',
  'Sent to Delivery',
  'Delivered',
  'Cancelled',
];

const STATUS_COLORS = ['#d9381e', '#eab308', '#3d8b63', '#78716c', '#b91c1c'];
const PENDING_STATUSES = new Set(['Order Received', 'In Kitchen', 'Sent to Delivery']);

const getDateKey = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
};

const getTrend = (current, previous, increaseIsPositive = true) => {
  const difference = current - previous;
  const direction = difference < 0 ? 'down' : 'up';
  const value =
    previous === 0
      ? current > 0
        ? 'New'
        : '0%'
      : `${difference > 0 ? '+' : difference < 0 ? '-' : ''}${Math.abs(
          (difference / previous) * 100,
        ).toFixed(1)}%`;

  return {
    value,
    direction,
    positive: difference === 0 || (difference > 0) === increaseIsPositive,
  };
};

const getCustomerKey = (order) => {
  const customer = order.user;
  if (customer && typeof customer === 'object') {
    return customer._id || customer.id || customer.email || '';
  }
  return customer || '';
};

function PanelTitle({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
      <div>
        <h2 className="font-display text-base font-extrabold text-stone-950 dark:text-stone-50">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function ChartLoadingState() {
  return (
    <div className="flex h-[260px] items-end gap-3 px-6 pb-6 pt-10" aria-label="Loading chart">
      {[38, 58, 45, 72, 53, 82, 64].map((height, index) => (
        <div
          key={index}
          className="flex-1 animate-pulse rounded-t-lg bg-stone-100 motion-reduce:animate-none dark:bg-stone-800"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

export function AdminDashboardOverview({
  orders = [],
  totalOrderCount = 0,
  totalCustomers = null,
  pizzas = [],
  loading = false,
  customerLoading = false,
  pizzaLoading = false,
  error = '',
  onRetry,
  searchQuery = '',
  adminName = '',
  onViewOrders,
  onViewMenu,
}) {
  const [chartRange, setChartRange] = useState(7);
  const reduceMotion = useReducedMotion();

  const metrics = useMemo(() => {
    const today = new Date();
    const todayKey = getDateKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getDateKey(yesterday);
    const todayOrders = orders.filter((order) => getDateKey(order.createdAt) === todayKey);
    const yesterdayOrders = orders.filter(
      (order) => getDateKey(order.createdAt) === yesterdayKey,
    );
    const revenueOf = (items) =>
      items.reduce((sum, order) => sum + Number(order.pricing?.totalAmount || 0), 0);
    const customersOf = (items) =>
      new Set(items.map(getCustomerKey).filter(Boolean)).size;
    const pendingOf = (items) =>
      items.filter((order) => PENDING_STATUSES.has(order.status)).length;

    return {
      todayOrderCount: todayOrders.length,
      todayRevenue: revenueOf(todayOrders),
      pendingCount: pendingOf(orders),
      todayCustomers: customersOf(todayOrders),
      yesterdayCustomers: customersOf(yesterdayOrders),
      yesterdayOrderCount: yesterdayOrders.length,
      yesterdayRevenue: revenueOf(yesterdayOrders),
      yesterdayPendingCount: pendingOf(yesterdayOrders),
    };
  }, [orders]);

  const salesData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyTotals = new Map();
    const days = [];

    for (let offset = chartRange - 1; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = getDateKey(date);
      dailyTotals.set(key, { date, revenue: 0, orders: 0 });
      days.push(key);
    }

    for (const order of orders) {
      const key = getDateKey(order.createdAt);
      const day = dailyTotals.get(key);
      if (day) {
        day.revenue += Number(order.pricing?.totalAmount || 0);
        day.orders += 1;
      }
    }

    return days.map((key) => {
      const item = dailyTotals.get(key);
      return {
        ...item,
        label:
          chartRange === 7
            ? item.date.toLocaleDateString('en-IN', { weekday: 'short' })
            : item.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      };
    });
  }, [chartRange, orders]);

  const statusData = useMemo(
    () =>
      ORDER_STATUSES.map((status, index) => ({
        name: status,
        value: orders.filter((order) => order.status === status).length,
        color: STATUS_COLORS[index],
      })).filter((item) => item.value > 0),
    [orders],
  );

  const statusChartData =
    statusData.length > 0
      ? statusData
      : [{ name: 'No orders', value: 1, color: '#e7e5e4' }];

  const topSellingPizzas = useMemo(() => {
    const pizzaMap = new Map();
    const catalogById = new Map(pizzas.map((pizza) => [String(pizza._id), pizza]));

    for (const order of orders) {
      for (const item of order.items || []) {
        const pizzaId =
          typeof item.pizza === 'object' && item.pizza
            ? item.pizza._id || item.pizza.id
            : item.pizza;
        const key = pizzaId ? String(pizzaId) : `custom:${String(item.name).toLowerCase()}`;
        const existing = pizzaMap.get(key) || {
          key,
          name: item.name || 'Custom pizza',
          units: 0,
          pizza: pizzaId ? catalogById.get(String(pizzaId)) : null,
        };
        existing.units += Number(item.quantity) || 0;
        pizzaMap.set(key, existing);
      }
    }

    return Array.from(pizzaMap.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 5)
      .map((item) => ({
        ...item,
        imageUrl: getPizzaImageUrl(
          item.pizza || {
            name: item.name,
            category: 'classic',
          },
        ),
      }));
  }, [orders, pizzas]);

  const menuPreview = useMemo(
    () =>
      pizzas.slice(0, 5).map((pizza) => ({
        key: String(pizza._id),
        name: pizza.name,
        units: null,
        pizza,
        imageUrl: getPizzaImageUrl(pizza),
      })),
    [pizzas],
  );
  const displayedPizzas = topSellingPizzas.length > 0 ? topSellingPizzas : menuPreview;

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return orders.slice(0, 8);

    return orders
      .filter((order) => {
        const searchable = [
          order.orderNumber,
          order.user?.name,
          order.user?.email,
          ...(order.items || []).map((item) => item.name),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchable.includes(query);
      })
      .slice(0, 8);
  }, [orders, searchQuery]);

  const orderColumns = [
    {
      key: 'orderNumber',
      label: 'Order',
      render: (value) => (
        <span className="font-bold text-stone-900 dark:text-stone-100">#{value || '—'}</span>
      ),
    },
    {
      key: 'user',
      label: 'Customer',
      render: (customer) => (
        <div className="max-w-36">
          <p className="truncate font-semibold text-stone-800 dark:text-stone-200">
            {customer?.name || 'Customer'}
          </p>
          <p className="truncate text-[11px] text-stone-500">{customer?.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      render: (items = []) => (
        <span className="block max-w-48 truncate text-xs">
          {items.map((item) => `${item.quantity}× ${item.name}`).join(', ') || '—'}
        </span>
      ),
    },
    {
      key: 'pricing',
      label: 'Total',
      render: (pricing) => (
        <span className="font-bold tabular-nums text-stone-900 dark:text-stone-100">
          {formatINR(pricing?.totalAmount || 0)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      key: 'createdAt',
      label: 'Time',
      render: (createdAt) => (
        <span className="text-xs text-stone-500">{formatTimestamp(createdAt)}</span>
      ),
    },
  ];

  const statCards = [
    {
      label: "Today's Orders",
      value: metrics.todayOrderCount,
      icon: ShoppingBag,
      trend: getTrend(metrics.todayOrderCount, metrics.yesterdayOrderCount),
    },
    {
      label: 'Revenue',
      value: metrics.todayRevenue,
      formatValue: formatINR,
      icon: IndianRupee,
      trend: getTrend(metrics.todayRevenue, metrics.yesterdayRevenue),
    },
    {
      label: 'Pending Orders',
      value: metrics.pendingCount,
      icon: Clock3,
      trend: getTrend(metrics.pendingCount, metrics.yesterdayPendingCount, false),
    },
    {
      label: 'Total Customers',
      value: totalCustomers === null ? '—' : totalCustomers,
      icon: Users,
      trend:
        totalCustomers === null
          ? undefined
          : getTrend(metrics.todayCustomers, metrics.yesterdayCustomers),
    },
  ];

  const heading = adminName ? `Welcome back, ${adminName.split(' ')[0]}` : 'Welcome back';

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
      className="space-y-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-700 dark:text-tomato-500">
            Store overview
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl dark:text-stone-50">
            {heading}
          </h2>
          <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
            Here&apos;s what&apos;s happening with your pizza business today.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 shadow-sm dark:border-stone-800 dark:bg-[#191715] dark:text-stone-300">
          <CalendarDays className="h-4 w-4 text-tomato-600" aria-hidden="true" />
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </div>
      </div>

      <p className="text-xs leading-5 text-stone-500 dark:text-stone-400">
        Analytics use the latest {orders.length} paid orders loaded from the existing admin API
        {totalOrderCount > orders.length ? ` (${totalOrderCount} total orders)` : ''}. Customer total
        is the full registered customer count.
      </p>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-9 w-fit items-center gap-2 rounded-lg bg-white px-3 text-xs font-bold text-red-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:bg-stone-900 dark:text-red-300"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <StatCard
            key={stat.label}
            {...stat}
            loading={loading || (stat.label === 'Total Customers' && customerLoading)}
            trendLabel="vs. yesterday"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
        <Card padding="none" className="min-w-0">
          <PanelTitle
            title="Sales performance"
            subtitle="Paid order revenue by day"
            action={
              <div className="flex shrink-0 rounded-xl bg-stone-100 p-1 dark:bg-stone-800">
                {[7, 30].map((range) => (
                  <button
                    key={range}
                    type="button"
                    aria-pressed={chartRange === range}
                    onClick={() => setChartRange(range)}
                    className={`min-h-8 rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 ${
                      chartRange === range
                        ? 'bg-white text-tomato-700 shadow-sm dark:bg-stone-700 dark:text-tomato-300'
                        : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100'
                    }`}
                  >
                    {range}D
                  </button>
                ))}
              </div>
            }
          />
          {loading ? (
            <ChartLoadingState />
          ) : (
            <div>
              {orders.length === 0 && (
                <p className="px-6 pt-3 text-xs text-stone-500 dark:text-stone-400">
                  No paid orders yet. Revenue stays at zero until the first payment clears.
                </p>
              )}
              <div className="h-[270px] px-3 pb-4 pt-5 sm:px-5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d9381e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#d9381e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e7e5e4" strokeDasharray="4 5" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716c', fontSize: 11 }}
                    minTickGap={16}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#78716c', fontSize: 10 }}
                    tickFormatter={(value) =>
                      value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`
                    }
                    width={48}
                  />
                  <Tooltip
                    formatter={(value) => [formatINR(Number(value) || 0), 'Revenue']}
                    labelStyle={{ color: '#292524', fontWeight: 700 }}
                    contentStyle={{
                      border: '1px solid #e7e5e4',
                      borderRadius: '12px',
                      boxShadow: '0 12px 30px rgba(28, 25, 23, 0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#d9381e"
                    strokeWidth={2.5}
                    fill="url(#adminSalesFill)"
                    activeDot={{ r: 5, strokeWidth: 0, fill: '#d9381e' }}
                    isAnimationActive={!reduceMotion}
                  />
                </AreaChart>
              </ResponsiveContainer>
              </div>
            </div>
          )}
        </Card>

        <Card padding="none" className="min-w-0">
          <PanelTitle title="Orders by status" subtitle="Current status of loaded paid orders" />
          {loading ? (
            <div className="flex h-[270px] items-center justify-center" aria-label="Loading chart">
              <div className="h-40 w-40 animate-pulse rounded-full border-[24px] border-stone-100 motion-reduce:animate-none dark:border-stone-800" />
            </div>
          ) : (
            <div className="px-5 pb-5 pt-2">
              <div className="relative mx-auto h-[205px] w-full max-w-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="66%"
                      outerRadius="88%"
                      paddingAngle={3}
                      stroke="none"
                      isAnimationActive={!reduceMotion}
                    >
                      {statusChartData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        border: '1px solid #e7e5e4',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-extrabold tabular-nums text-stone-950 dark:text-stone-50">
                    {orders.length}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                    {orders.length === 0 ? 'No data' : 'Orders'}
                  </span>
                </div>
              </div>
              <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
                {ORDER_STATUSES.map((status, index) => {
                  const count = statusData.find((item) => item.name === status)?.value || 0;
                  return (
                    <div key={status} className="flex min-w-0 items-center gap-2 text-xs">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[index] }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-stone-500 dark:text-stone-400">{status}</span>
                      <span className="ml-auto font-bold tabular-nums text-stone-800 dark:text-stone-200">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
        <Card padding="none" className="min-w-0">
          <PanelTitle
            title="Recent orders"
            subtitle="Latest paid orders from the admin order list"
            action={
              <button
                type="button"
                onClick={onViewOrders}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-tomato-700 transition hover:bg-tomato-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:text-tomato-400 dark:hover:bg-tomato-950/30"
              >
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            }
          />
          <div className="mt-4">
            <DataTable
              columns={orderColumns}
              rows={filteredOrders}
              loading={loading}
              error={error}
              onRetry={onRetry}
              emptyTitle={searchQuery ? 'No matching orders' : 'No orders yet'}
              emptyDescription={
                searchQuery
                  ? 'Try another order number, customer, or pizza name.'
                  : 'New paid orders will appear here.'
              }
              ariaLabel="Recent paid orders"
              className="rounded-none border-0 shadow-none"
            />
          </div>
        </Card>

        <Card padding="none" className="min-w-0">
          <PanelTitle
            title={topSellingPizzas.length > 0 ? 'Top-selling pizzas' : 'Menu products'}
            subtitle={
              topSellingPizzas.length > 0
                ? 'Units sold in the loaded order list'
                : 'Your current pizza catalog'
            }
            action={
              <button
                type="button"
                onClick={onViewMenu}
                aria-label="Open menu products"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            }
          />
          <div className="space-y-2 px-5 pb-5 pt-4 sm:px-6">
            {loading || pizzaLoading ? (
              Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-3 rounded-xl p-2 motion-reduce:animate-none"
                >
                  <div className="h-12 w-12 rounded-xl bg-stone-100 dark:bg-stone-800" />
                  <div className="flex-1">
                    <div className="h-3 w-28 rounded bg-stone-100 dark:bg-stone-800" />
                    <div className="mt-2 h-2.5 w-16 rounded bg-stone-100 dark:bg-stone-800" />
                  </div>
                </div>
              ))
            ) : displayedPizzas.length === 0 ? (
              <div className="flex min-h-44 flex-col items-center justify-center text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tomato-50 text-tomato-700 dark:bg-tomato-950/40 dark:text-tomato-300">
                  <Pizza className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold text-stone-800 dark:text-stone-200">
                  No pizzas in your menu yet
                </p>
                <p className="mt-1 text-xs text-stone-500">Add a pizza to get started.</p>
              </div>
            ) : (
              displayedPizzas.map((pizza, index) => (
                <div
                  key={pizza.key}
                  className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[#FAF8F5] dark:hover:bg-stone-900/60"
                >
                  <span className="w-5 shrink-0 text-center text-xs font-bold tabular-nums text-stone-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <SafeImage
                    src={pizza.imageUrl}
                    alt={pizza.name}
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-stone-900 dark:text-stone-100">
                      {pizza.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500">
                      {pizza.units === null ? (
                        <>
                          <span className="capitalize">{pizza.pizza?.category || 'pizza'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatINR(pizza.pizza?.prices?.medium || 0)}</span>
                        </>
                      ) : (
                        <>
                          <span>{pizza.units}</span>
                          <span>units sold</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
