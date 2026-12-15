import { motion, useReducedMotion } from "motion/react";
const variantClasses = {
  surface: "border-stone-200 bg-white text-stone-900 shadow-sm dark:border-stone-800 dark:bg-[#191715] dark:text-stone-100",
  muted: "border-stone-200/80 bg-[#F2EEE8] text-stone-900 dark:border-stone-800 dark:bg-[#1B1815] dark:text-stone-100",
  outlined: "border-stone-300 bg-transparent text-stone-900 dark:border-stone-700 dark:text-stone-100"
};
const paddingClasses = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8"
};
function Card({
  variant = "surface",
  padding = "md",
  hoverable = false,
  className = "",
  children,
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const canLift = hoverable && !reduceMotion;
  return <motion.div
    {...props}
    whileHover={canLift ? { y: -4 } : void 0}
    transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
    className={`overflow-hidden rounded-3xl border ${variantClasses[variant]} ${paddingClasses[padding]} ${hoverable ? "transition-shadow hover:shadow-lg focus-within:ring-2 focus-within:ring-tomato-600/40" : ""} ${className}`}
  >
      {children}
    </motion.div>;
}
export {
  Card
};
