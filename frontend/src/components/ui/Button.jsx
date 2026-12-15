import { LoaderCircle } from "lucide-react";
const variantClasses = {
  primary: "bg-tomato-600 text-white shadow-sm hover:bg-tomato-700 active:bg-tomato-700",
  secondary: "bg-cheese-400 text-stone-950 shadow-sm hover:bg-cheese-500 active:bg-cheese-600",
  outline: "border border-stone-300 bg-transparent text-stone-800 hover:border-tomato-500 hover:bg-tomato-50 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-tomato-950/30",
  ghost: "bg-transparent text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800",
  danger: "bg-red-700 text-white shadow-sm hover:bg-red-800 active:bg-red-900"
};
const sizeClasses = {
  sm: "min-h-9 rounded-lg px-3 text-xs",
  md: "min-h-11 rounded-xl px-4 text-sm",
  lg: "min-h-12 rounded-xl px-5 text-sm"
};
function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  return <button
    {...props}
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || void 0}
    className={`inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-offset-[#11100F] ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? "w-full" : ""} ${className}`}
  >
      {loading && <LoaderCircle
    className="h-4 w-4 animate-spin motion-reduce:animate-none"
    aria-hidden="true"
  />}
      {children}
    </button>;
}
export {
  Button
};
