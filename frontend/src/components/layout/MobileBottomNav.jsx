import { Link, useLocation } from "react-router-dom";
import { Flame, Compass, MapPin, Pizza, ShoppingBag } from "lucide-react";
import { useCartStore } from "../../store/useCartStore";
function MobileBottomNav() {
  const location = useLocation();
  const items = useCartStore((s) => s.items);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isActive = (path) => path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
  return <nav
    aria-label="Mobile bottom navigation"
    className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-[#FAF8F5]/95 dark:bg-[#11100F]/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800"
  >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        <Link
    to="/"
    className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-colors ${isActive("/") ? "text-tomato-600 dark:text-tomato-500" : "text-stone-500 dark:text-stone-400"}`}
  >
          <Flame className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">Story</span>
        </Link>

        <Link
    to="/menu"
    className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-colors ${isActive("/menu") ? "text-tomato-600 dark:text-tomato-500" : "text-stone-500 dark:text-stone-400"}`}
  >
          <Pizza className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">Menu</span>
        </Link>

        <Link
    to="/builder"
    className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-colors ${isActive("/builder") ? "text-tomato-600 dark:text-tomato-500" : "text-stone-500 dark:text-stone-400"}`}
  >
          <Compass className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">3D Studio</span>
        </Link>

        <Link
    to="/orders"
    className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-colors ${isActive("/orders") ? "text-tomato-600 dark:text-tomato-500" : "text-stone-500 dark:text-stone-400"}`}
  >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">Track</span>
        </Link>

        <button
    type="button"
    onClick={() => setDrawerOpen(true)}
    className="relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] text-stone-700 dark:text-stone-200"
  >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap tabular-nums">
            Bag ({totalCount})
          </span>
        </button>
      </div>
    </nav>;
}
export {
  MobileBottomNav
};
