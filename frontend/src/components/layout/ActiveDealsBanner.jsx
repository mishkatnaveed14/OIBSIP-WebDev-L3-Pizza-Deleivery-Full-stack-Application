import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Tag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { dealsApi, parseApiError } from "../../lib/api";
import { formatINR } from "../../lib/format";

function ActiveDealsBanner() {
  const [deals, setDeals] = useState([]);
  const [error, setError] = useState("");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    const loadDeals = async () => {
      try {
        const activeDeals = await dealsApi.active();
        if (!active) return;
        setDeals(activeDeals);
        setError("");
      } catch (requestError) {
        if (!active) return;
        setDeals([]);
        setError(parseApiError(requestError).message);
      }
    };

    loadDeals();
    const intervalId = window.setInterval(loadDeals, 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  if (error) {
    return (
      <div
        role="status"
        className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
      >
        Current offers could not be loaded. Please try again shortly.
      </div>
    );
  }

  if (deals.length === 0) return null;

  return (
    <motion.section
      aria-label="Current offers"
      aria-live="polite"
      initial={reduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="border-b border-orange-200 bg-[#FFF1E8] text-stone-900 dark:border-orange-950 dark:bg-[#2B1710] dark:text-stone-100"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="hidden shrink-0 items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-tomato-700 sm:flex dark:text-orange-300">
          <Tag className="h-4 w-4" aria-hidden="true" />
          <span>Live offers</span>
        </div>
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {deals.map((deal) => (
            <article
              key={deal._id || deal.code}
              className="flex min-w-[min(100%,360px)] flex-1 items-center gap-3 rounded-xl border border-orange-200/80 bg-white/80 px-3 py-2 dark:border-orange-900 dark:bg-stone-950/40"
            >
              <span className="shrink-0 rounded-lg bg-tomato-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
                {deal.discountType === "percent"
                  ? `${deal.discountValue}% OFF`
                  : `${formatINR(deal.discountValue)} OFF`}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{deal.title}</p>
                <p className="truncate text-[11px] text-stone-600 dark:text-stone-300">
                  Use <code className="font-extrabold text-tomato-700 dark:text-orange-300">{deal.code}</code> at checkout
                </p>
              </div>
              <Link
                to="/menu"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-tomato-700 transition hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:text-orange-300 dark:hover:bg-orange-950/60"
              >
                Order <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </motion.section>
  );
}

export { ActiveDealsBanner };
