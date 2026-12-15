import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  ClipboardList,
  LogOut,
  Menu,
  Search,
  UserRound,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'FV';

export function AdminTopbar({
  title = 'Dashboard',
  searchValue = '',
  onSearchChange,
  unreadCount = 0,
  notifications = [],
  onNotificationSelect,
  adminName = 'Store Admin',
  adminEmail = '',
  onProfileClick,
  onLogout,
  onMenuClick,
}) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : 0.16;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-xl dark:border-stone-800 dark:bg-[#11100F]/95">
      <div className="flex min-h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:border-tomato-200 hover:text-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 md:hidden dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-tomato-700 sm:block dark:text-tomato-500">
            Forno Vivo · Operations
          </p>
          <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-stone-950 sm:mt-0.5 sm:text-xl dark:text-stone-50">
            {title}
          </h1>
        </div>

        <label className="relative hidden w-full max-w-[320px] lg:block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Search order number..."
            aria-label="Search admin dashboard"
            className="h-10 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-tomato-400 focus:ring-4 focus:ring-tomato-600/10 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          />
        </label>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((open) => !open)}
            aria-haspopup="dialog"
            aria-expanded={notificationsOpen}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} active alerts` : ''}`}
            className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:border-tomato-200 hover:text-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-tomato-600 px-1 text-[9px] font-extrabold leading-none text-white dark:border-[#11100F]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>
            {notificationsOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration }}
                role="dialog"
                aria-label="Active dashboard alerts"
                className="absolute right-0 top-[calc(100%+0.65rem)] z-40 w-[min(90vw,360px)] overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-stone-950/10 dark:border-stone-700 dark:bg-stone-900"
              >
                <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3 dark:border-stone-800">
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">Active alerts</p>
                  <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    {notifications.length} total
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-stone-500 dark:text-stone-400">
                    All caught up. No order or stock alerts.
                  </p>
                ) : (
                  <ul className="max-h-80 divide-y divide-stone-100 overflow-y-auto dark:divide-stone-800">
                    {notifications.map((notification) => (
                      <li key={notification.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            onNotificationSelect?.(notification.section);
                          }}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tomato-600 dark:hover:bg-stone-800/70"
                        >
                          <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            notification.type === 'stock'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-orange-100 text-tomato-700 dark:bg-orange-950/60 dark:text-orange-300'
                          }`}>
                            {notification.type === 'stock' ? (
                              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ClipboardList className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-stone-900 dark:text-stone-100">
                              {notification.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                              {notification.description}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-transparent py-1 pl-1 pr-1.5 text-left transition hover:border-stone-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 sm:gap-2.5 sm:pr-2 dark:hover:border-stone-700 dark:hover:bg-stone-900"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tomato-100 font-display text-xs font-extrabold text-tomato-700 dark:bg-tomato-950/50 dark:text-tomato-300">
              {getInitials(adminName)}
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-32 truncate text-xs font-bold text-stone-900 dark:text-stone-100">
                {adminName}
              </span>
              {adminEmail && (
                <span className="mt-0.5 block max-w-32 truncate text-[10px] text-stone-500 dark:text-stone-400">
                  {adminEmail}
                </span>
              )}
            </span>
            <ChevronDown
              className={`hidden h-4 w-4 text-stone-400 transition-transform sm:block ${
                accountOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {accountOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration }}
                role="menu"
                aria-label="Admin account"
                className="absolute right-0 top-[calc(100%+0.65rem)] z-40 w-52 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl shadow-stone-950/10 dark:border-stone-700 dark:bg-stone-900"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onProfileClick?.();
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-stone-700 transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  <UserRound className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  Profile
                </button>
                <div className="my-1 border-t border-stone-100 dark:border-stone-800" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onLogout?.();
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-300 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <label className="relative mx-4 mb-3 block sm:mx-6 lg:hidden">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange?.(event.target.value)}
          placeholder="Search order number..."
          aria-label="Search admin dashboard"
          className="h-10 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-tomato-400 focus:ring-4 focus:ring-tomato-600/10 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
        />
      </label>
    </header>
  );
}
