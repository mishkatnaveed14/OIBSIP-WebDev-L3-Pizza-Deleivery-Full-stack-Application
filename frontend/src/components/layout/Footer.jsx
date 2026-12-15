import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Facebook,
  Flame,
  Instagram,
  Mail,
  Moon,
  Phone,
  Sun,
  Youtube
} from "lucide-react";
import { useThemeStore } from "../../store/useThemeStore";
const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/fornovivoapp/",
    Icon: Instagram
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/fornovivoapp",
    Icon: Facebook
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@fornovivoapp",
    Icon: Youtube
  }
];
function Footer() {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const reduceMotion = useReducedMotion();
  const reducedMotion = reduceMotion ?? false;
  return <motion.footer
    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.08 }}
    transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
    className="relative overflow-hidden bg-[#211915] pb-24 text-stone-100 md:pb-10"
  >
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cheese-400">
              Your next pizza night
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Good dough. Great company.
            </h2>
          </div>
          <Link
    to="/menu"
    className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-xl bg-tomato-600 px-5 text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:bg-tomato-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cheese-400 active:scale-[0.98] md:self-auto"
  >
            Order from the menu
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:px-8 lg:py-12">
        <div className="space-y-5 md:col-span-2">
          <Link
    to="/"
    className="inline-flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cheese-400"
  >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tomato-600 text-white">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            Forno Vivo
          </Link>
          <p className="max-w-md text-sm leading-6 text-stone-300">
            48-hour naturally fermented sourdough, DOP San Marzano tomatoes, and 485°C oak-fired craft,
            made fresh and delivered hot.
          </p>

          <div className="space-y-2.5 text-sm">
            <a
    href="mailto:fornivoapp@gmail.com"
    className="flex w-fit items-center gap-2.5 text-stone-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cheese-400"
  >
              <Mail className="h-4 w-4 text-cheese-400" aria-hidden="true" />
              fornivoapp@gmail.com
            </a>
            <a
    href="tel:+923332244489"
    className="flex w-fit items-center gap-2.5 text-stone-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cheese-400"
  >
              <Phone className="h-4 w-4 text-cheese-400" aria-hidden="true" />
              0333 2244489
            </a>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {socialLinks.map(({ label, href, Icon }) => <a
    key={label}
    href={href}
    target="_blank"
    rel="noreferrer"
    aria-label={`${label} (demo link)`}
    title={`${label} demo link`}
    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-300 transition-colors hover:border-cheese-400/50 hover:bg-cheese-400/10 hover:text-cheese-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cheese-400"
  >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>)}
            <span className="ml-1 text-xs text-stone-500">Demo social links</span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-400">
            Explore
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-300">
            <li>
              <Link to="/menu" className="transition-colors hover:text-white focus-visible:text-white">
                Wood-fired menu
              </Link>
            </li>
            <li>
              <Link to="/builder" className="transition-colors hover:text-white focus-visible:text-white">
                Build your own pizza
              </Link>
            </li>
            <li>
              <Link to="/orders" className="transition-colors hover:text-white focus-visible:text-white">
                Track an order
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-400">
            Your account
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-300">
            <li>
              <Link to="/login" className="transition-colors hover:text-white focus-visible:text-white">
                Customer sign in
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition-colors hover:text-white focus-visible:text-white">
                Create an account
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="transition-colors hover:text-white focus-visible:text-white">
                Kitchen admin portal
              </Link>
            </li>
          </ul>
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-400">
              Kitchen hours
            </p>
            <p className="mt-2 text-sm text-stone-300">Open daily · 11:00 AM–11:30 PM IST</p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-white/10 px-4 py-5 text-xs text-stone-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p>© {(/* @__PURE__ */ new Date()).getFullYear()} Forno Vivo. All rights reserved.</p>
        <button
    type="button"
    onClick={toggleTheme}
    className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-white/15 px-3.5 text-xs font-semibold text-stone-200 transition-colors hover:border-white/30 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cheese-400"
  >
          {theme === "light" ? <>
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark mode</span>
            </> : <>
              <Sun className="h-3.5 w-3.5 text-cheese-400" aria-hidden="true" />
              <span>Light mode</span>
            </>}
        </button>
      </div>
    </motion.footer>;
}
export {
  Footer
};
