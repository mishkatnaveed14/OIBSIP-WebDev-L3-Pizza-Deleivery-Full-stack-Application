import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flame, Menu, Moon, ShoppingBag, Sun, X } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useCartStore } from "../../store/useCartStore";
import { useThemeStore } from "../../store/useThemeStore";
function Navbar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const items = useCartStore((s) => s.items);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const setCartButtonRect = useCartStore((s) => s.setCartButtonRect);
  const flyParticles = useCartStore((s) => s.flyParticles);
  const bagButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeMenuButtonRef = useRef(null);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const reducedMotion = reduceMotion ?? false;
  useEffect(() => {
    const updateRect = () => {
      if (bagButtonRef.current) {
        const rect = bagButtonRef.current.getBoundingClientRect();
        setCartButtonRect({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        });
      }
    };
    updateRect();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, { passive: true });
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
    };
  }, [setCartButtonRect, location.pathname]);
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    closeMenuButtonRef.current?.focus();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);
  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/menu", label: "Menu" },
    { to: "/builder", label: "Build your pizza" },
    { to: "/orders", label: "Track order" }
  ];
  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };
  const linkIsActive = (path) => isActive(path);
  return <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-xl dark:border-stone-800/80 dark:bg-[#11100F]/95">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
    to="/"
    className="inline-flex shrink-0 items-center gap-2 font-display text-xl font-extrabold tracking-tight text-stone-950 transition-colors hover:text-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-tomato-600 dark:text-stone-100 dark:hover:text-tomato-500"
  >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tomato-600 text-white shadow-sm">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>Forno Vivo</span>
        </Link>

        <nav
    aria-label="Primary navigation"
    className="hidden items-center gap-1 rounded-full border border-stone-200/80 bg-white/70 p-1 text-sm font-medium text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-300 md:flex"
  >
          {navLinks.map((link) => {
    const active = linkIsActive(link.to);
    return <Link
      key={link.to}
      to={link.to}
      aria-current={active ? "page" : void 0}
      className={`max-w-[140px] truncate rounded-full px-3.5 py-2 transition-colors duration-150 ${active ? "bg-tomato-50 font-semibold text-tomato-700 dark:bg-tomato-950/50 dark:text-tomato-300" : "hover:bg-stone-100 hover:text-stone-950 dark:hover:bg-stone-800 dark:hover:text-white"}`}
    >
                {link.label}
              </Link>;
  })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <Link
              to={user.role === "admin" ? "/admin" : "/orders"}
              className="hidden min-h-9 items-center rounded-full border border-stone-300 px-3 text-xs font-bold text-stone-700 transition-colors hover:border-tomato-300 hover:bg-tomato-50 hover:text-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 sm:inline-flex dark:border-stone-700 dark:text-stone-200 dark:hover:border-tomato-700 dark:hover:bg-tomato-950/40"
            >
              {user.role === "admin" ? "Admin" : "My orders"}
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden min-h-9 items-center rounded-full border border-tomato-600 px-3 text-xs font-bold text-tomato-700 transition-colors hover:bg-tomato-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 sm:inline-flex dark:text-tomato-300"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={theme === "light" ? "Dark mode" : "Light mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition-colors hover:border-tomato-300 hover:text-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
    ref={bagButtonRef}
    type="button"
    onClick={() => setDrawerOpen(true)}
    aria-label={`Open bag with ${totalCount} items`}
    className={`relative inline-flex h-11 items-center justify-center gap-2 rounded-full bg-tomato-600 px-3.5 text-sm font-semibold text-white shadow-sm transition duration-150 hover:bg-tomato-700 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 sm:px-4 ${flyParticles.length > 0 ? "scale-105" : "scale-100"}`}
  >
            <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <motion.span
    key={totalCount}
    aria-hidden="true"
    initial={reducedMotion ? false : { scale: 0.7 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 500, damping: 22 }}
    className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-cheese-500 px-1 font-mono text-[10px] font-bold leading-none text-stone-950 dark:border-[#11100F]"
  >
              {totalCount > 99 ? "99+" : totalCount}
            </motion.span>
          </button>

          <button
    ref={menuButtonRef}
    type="button"
    onClick={() => setMobileMenuOpen((open) => !open)}
    aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
    aria-expanded={mobileMenuOpen}
    aria-controls="mobile-primary-navigation"
    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-800 transition-colors hover:border-tomato-300 hover:text-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:border-tomato-700 md:hidden"
  >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && <>
            <motion.button
    type="button"
    tabIndex={-1}
    aria-label="Close navigation menu"
    onClick={() => setMobileMenuOpen(false)}
    initial={reducedMotion ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: reducedMotion ? 0 : 0.18 }}
    className="fixed inset-0 z-40 cursor-default bg-stone-950/45 backdrop-blur-[2px] md:hidden"
  />
            <motion.aside
    id="mobile-primary-navigation"
    aria-label="Mobile navigation drawer"
    initial={reducedMotion ? false : { x: "100%" }}
    animate={{ x: 0 }}
    exit={reducedMotion ? { opacity: 0 } : { x: "100%" }}
    transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
    className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(88vw,24rem)] flex-col border-l border-stone-200 bg-[#FAF8F5] shadow-2xl dark:border-stone-800 dark:bg-[#11100F] md:hidden"
  >
              <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-stone-800">
                <Link
    to="/"
    onClick={() => setMobileMenuOpen(false)}
    className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-stone-950 dark:text-stone-100"
  >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-tomato-600 text-white">
                    <Flame className="h-4 w-4" aria-hidden="true" />
                  </span>
                  Forno Vivo
                </Link>
                <button
    ref={closeMenuButtonRef}
    type="button"
    onClick={() => setMobileMenuOpen(false)}
    aria-label="Close navigation menu"
    className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition-colors hover:border-tomato-300 hover:text-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
  >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
                  Explore
                </p>
                <nav aria-label="Mobile primary navigation" className="flex flex-col gap-1">
                  {navLinks.map((link) => {
    const active = linkIsActive(link.to);
    return <Link
      key={link.to}
      to={link.to}
      aria-current={active ? "page" : void 0}
      onClick={() => setMobileMenuOpen(false)}
      className={`flex min-h-12 items-center rounded-xl px-3 text-sm font-semibold transition-colors ${active ? "bg-tomato-50 text-tomato-700 dark:bg-tomato-950/50 dark:text-tomato-300" : "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-900"}`}
    >
                        {link.label}
                      </Link>;
  })}
                </nav>

                <section
    aria-labelledby="mobile-account-heading"
    className="mt-7 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900"
  >
                  <h2
    id="mobile-account-heading"
    className="font-display text-base font-bold text-stone-950 dark:text-stone-100"
  >
                    {user ? `Welcome, ${user.name.split(" ")[0]}` : "Your account"}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    {user ? "View your account and keep up with your pizza orders." : "Sign in to track orders, or create an account to get started."}
                  </p>
                  {user ? <Link
    to={user.role === "admin" ? "/admin" : "/orders"}
    onClick={() => setMobileMenuOpen(false)}
    className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-tomato-600 px-4 text-sm font-bold text-white transition-colors hover:bg-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600"
  >
                      {user.role === "admin" ? "Open admin dashboard" : "View my orders"}
                    </Link> : <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link
    to="/login"
    onClick={() => setMobileMenuOpen(false)}
    className="flex min-h-11 items-center justify-center rounded-xl border border-stone-300 px-3 text-sm font-bold text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-800"
  >
                        Log in
                      </Link>
                      <Link
    to="/register"
    onClick={() => setMobileMenuOpen(false)}
    className="flex min-h-11 items-center justify-center rounded-xl bg-tomato-600 px-3 text-sm font-bold text-white transition-colors hover:bg-tomato-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600"
  >
                        Sign up
                      </Link>
                    </div>}
                </section>
              </div>
            </motion.aside>
          </>}
      </AnimatePresence>
    </header>;
}
export {
  Navbar
};
