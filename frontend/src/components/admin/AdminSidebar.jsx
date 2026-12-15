import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Layers3,
  Boxes,
  Pizza,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const ADMIN_NAVIGATION = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'menu', label: 'Menu', icon: Pizza },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'categories', label: 'Categories', icon: Layers3 },
  { id: 'deals', label: 'Deals', icon: Tag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function SidebarContent({
  collapsed,
  activeItem,
  items,
  onNavigate,
  onClose,
  onToggleCollapse,
  reduceMotion,
  mobile = false,
}) {
  const duration = reduceMotion ? 0 : 0.2;

  return (
    <div className="flex h-full flex-col bg-stone-950 text-stone-100">
      <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tomato-600 text-white shadow-lg shadow-tomato-950/30">
            <Pizza className="h-5 w-5" aria-hidden="true" />
          </span>
          <AnimatePresence initial={false}>
            {(!collapsed || mobile) && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
                transition={{ duration }}
                className="min-w-0"
              >
                <p className="truncate font-display text-base font-extrabold tracking-tight">
                  Forno Vivo
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
                  Admin workspace
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {mobile ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-400"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="hidden rounded-lg p-2 text-stone-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-400 md:inline-flex"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-5">
        <p
          className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 ${
            collapsed && !mobile ? 'sr-only' : ''
          }`}
        >
          Workspace
        </p>
        {items.map(({ id, label, icon: Icon, disabled = false }) => {
          const active = activeItem === id;
          return (
            <button
              key={id}
              type="button"
              title={collapsed && !mobile ? `${label}${disabled ? ' (coming soon)' : ''}` : undefined}
              disabled={disabled}
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                if (disabled) return;
                onNavigate?.(id);
                if (mobile) onClose?.();
              }}
              className={`group relative flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-xl px-3 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-400 ${
                disabled
                  ? 'cursor-not-allowed text-stone-600'
                  : active
                  ? 'bg-tomato-600 text-white shadow-md shadow-tomato-950/20'
                  : 'text-stone-300 hover:bg-white/8 hover:text-white'
              } ${collapsed && !mobile ? 'justify-center' : ''}`}
            >
              {active && (
                <motion.span
                  layoutId="admin-active-navigation"
                  className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-cheese-400"
                  transition={{ duration }}
                  aria-hidden="true"
                />
              )}
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <AnimatePresence initial={false}>
                {(!collapsed || mobile) && (
                  <motion.span
                    initial={reduceMotion ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: -6 }}
                    transition={{ duration }}
                    className="truncate"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {disabled && (!collapsed || mobile) && (
                <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-stone-500">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className={`border-t border-white/10 p-3 ${collapsed && !mobile ? 'text-center' : ''}`}>
        <div
          className={`flex items-center gap-3 rounded-xl bg-white/5 p-3 ${
            collapsed && !mobile ? 'justify-center' : ''
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cheese-400/15 text-cheese-300">
            <CircleHelp className="h-4 w-4" aria-hidden="true" />
          </span>
          {(!collapsed || mobile) && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Need a hand?</p>
              <p className="mt-0.5 truncate text-[11px] text-stone-400">Kitchen support</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar({
  activeItem = 'dashboard',
  items = ADMIN_NAVIGATION,
  collapsed: collapsedProp,
  mobileOpen = false,
  onNavigate,
  onMobileClose,
  onToggleCollapse,
  className = '',
}) {
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const reduceMotion = useReducedMotion();
  const collapsed = collapsedProp ?? localCollapsed;
  const duration = reduceMotion ? 0 : 0.22;

  const toggleCollapse =
    onToggleCollapse || (() => setLocalCollapsed((current) => !current));

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 88 : 264 }}
        transition={{ duration, ease: 'easeInOut' }}
        className={`sticky top-0 hidden h-screen shrink-0 overflow-hidden rounded-r-3xl shadow-xl shadow-stone-950/10 md:block ${className}`}
      >
        <SidebarContent
          collapsed={collapsed}
          activeItem={activeItem}
          items={items}
          onNavigate={onNavigate}
          onToggleCollapse={toggleCollapse}
          reduceMotion={reduceMotion}
        />
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration }}
              onClick={onMobileClose}
              className="absolute inset-0 h-full w-full bg-stone-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={reduceMotion ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: '-100%' }}
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
              className="relative h-full w-[min(84vw,18rem)] overflow-hidden shadow-2xl"
            >
              <SidebarContent
                collapsed={false}
                activeItem={activeItem}
                items={items}
                onNavigate={onNavigate}
                onClose={onMobileClose}
                reduceMotion={reduceMotion}
                mobile
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
