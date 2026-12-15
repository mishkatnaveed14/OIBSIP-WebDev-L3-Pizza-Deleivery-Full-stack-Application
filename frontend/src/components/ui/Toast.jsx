import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
const variantClasses = {
  success: "border-basil-600/30 text-basil-700 dark:border-basil-500/30 dark:text-basil-300",
  error: "border-tomato-600/30 text-tomato-700 dark:border-tomato-500/30 dark:text-tomato-300",
  info: "border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-200"
};
function Toast({
  open,
  message,
  title,
  variant = "info",
  onDismiss,
  className = ""
}) {
  const reduceMotion = useReducedMotion();
  const reducedMotion = reduceMotion ?? false;
  const Icon = variant === "success" ? CheckCircle2 : variant === "error" ? AlertCircle : Info;
  const iconClass = variant === "success" ? "text-basil-600 dark:text-basil-400" : variant === "error" ? "text-tomato-600 dark:text-tomato-400" : "text-stone-500 dark:text-stone-400";
  return <AnimatePresence>
      {open && <motion.div
    initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
    transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
    role={variant === "error" ? "alert" : "status"}
    aria-live={variant === "error" ? "assertive" : "polite"}
    aria-atomic="true"
    className={`fixed bottom-24 right-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl shadow-stone-950/10 dark:bg-[#1B1815] sm:right-6 md:bottom-6 ${variantClasses[variant]} ${className}`}
  >
          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {title && <p className="font-display text-sm font-bold text-stone-950 dark:text-stone-100">
                {title}
              </p>}
            <div className="text-sm leading-5">{message}</div>
          </div>
          {onDismiss && <button
    type="button"
    onClick={onDismiss}
    aria-label="Dismiss notification"
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tomato-600 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-white"
  >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>}
        </motion.div>}
    </AnimatePresence>;
}
export {
  Toast
};
