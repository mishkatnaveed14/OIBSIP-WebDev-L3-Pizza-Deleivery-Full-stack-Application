import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../../store/useCartStore";
import { formatINR } from "../../lib/format";
import { SafeImage } from "../ui/SafeImage";
function CartDrawer() {
  const navigate = useNavigate();
  const drawerOpen = useCartStore((s) => s.drawerOpen);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const getEstimatedPricing = useCartStore((s) => s.getEstimatedPricing);
  const pricing = getEstimatedPricing();
  const freeDeliveryThreshold = 500;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - pricing.subtotal);
  const deliveryProgress = Math.min(100, pricing.subtotal / freeDeliveryThreshold * 100);
  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate("/checkout");
  };
  return <AnimatePresence>
      {drawerOpen && <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    onClick={() => setDrawerOpen(false)}
    className="fixed inset-0 bg-stone-950/55 backdrop-blur-xs"
    aria-hidden="true"
  />

          <motion.aside
    role="dialog"
    aria-label="Your pizza bag"
    initial={{ x: "100%" }}
    animate={{ x: 0 }}
    exit={{ x: "100%" }}
    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] dark:bg-[#171513] border-l border-stone-200 dark:border-stone-800 shadow-2xl"
  >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-tomato-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                  Your Oven Bag
                </h2>
              </div>
              <button
    type="button"
    onClick={() => setDrawerOpen(false)}
    aria-label="Close bag"
    className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-200/60 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
  >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && <div className="border-b border-stone-200/80 dark:border-stone-800/80 bg-[#F2EEE8] dark:bg-[#1E1B18] px-6 py-3">
                <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                  {remainingForFreeDelivery > 0 ? `Add ${formatINR(remainingForFreeDelivery)} more to unlock free delivery` : "Free wood-fired delivery unlocked on this order"}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                  <div
    className="h-full rounded-full bg-basil-600 transition-all duration-300"
    style={{ width: `${deliveryProgress}%` }}
  />
                </div>
              </div>}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-200/70 dark:bg-stone-800 text-stone-500">
                    <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-stone-900 dark:text-stone-100">
                    Your bag is empty
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-stone-600 dark:text-stone-400">
                    Pick a wood-fired classic from the menu or sculpt your own 3D pie in the studio.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
    type="button"
    onClick={() => {
      setDrawerOpen(false);
      navigate("/menu");
    }}
    className="rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700 transition-colors"
  >
                      Browse Menu
                    </button>
                    <button
    type="button"
    onClick={() => {
      setDrawerOpen(false);
      navigate("/builder");
    }}
    className="rounded-xl border border-stone-300 dark:border-stone-700 px-5 py-2.5 text-sm font-semibold text-stone-800 dark:text-stone-200 hover:bg-stone-200/50 dark:hover:bg-stone-800 transition-colors"
  >
                      3D Builder
                    </button>
                  </div>
                </div> : items.map((item) => <div
    key={item.cartId}
    className="flex gap-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1E1C19] p-3.5"
  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                      {item.imageUrl ? <SafeImage
    src={item.imageUrl}
    alt={item.name}
    className="h-full w-full object-cover"
  /> : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-tomato-500/20 via-cheese-400/20 to-basil-500/20">
                          <span className="font-display text-xs font-bold text-tomato-700 dark:text-cheese-400">
                            3D Pie
                          </span>
                        </div>}
                    </div>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 capitalize">
                            {item.size} · {item.itemType === "custom" ? "Custom 3D" : "Signature"}
                          </p>
                          {item.customConfig && <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 line-clamp-2">
                              {item.customConfig.baseName}, {item.customConfig.sauceName},{" "}
                              {item.customConfig.cheeseName}
                              {item.customConfig.vegetableNames.length > 0 ? ` + ${item.customConfig.vegetableNames.join(", ")}` : ""}
                            </p>}
                        </div>
                        <button
    type="button"
    onClick={() => removeItem(item.cartId)}
    aria-label={`Remove ${item.name}`}
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-tomato-600 transition-colors"
  >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900">
                          <button
    type="button"
    onClick={() => updateQuantity(item.cartId, -1)}
    aria-label="Decrease quantity"
    className="flex h-8 w-8 items-center justify-center text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white"
  >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                            {item.quantity}
                          </span>
                          <button
    type="button"
    onClick={() => updateQuantity(item.cartId, 1)}
    aria-label="Increase quantity"
    className="flex h-8 w-8 items-center justify-center text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white"
  >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>)}
            </div>

            {items.length > 0 && <div className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1A1816] px-6 py-5 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-600 dark:text-stone-400">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatINR(pricing.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone-600 dark:text-stone-400">
                    <span>GST (5%)</span>
                    <span className="font-mono tabular-nums">{formatINR(pricing.tax)}</span>
                  </div>
                  <div className="flex justify-between text-stone-600 dark:text-stone-400">
                    <span>Delivery</span>
                    <span className="font-mono tabular-nums">
                      {pricing.deliveryFee === 0 ? "Free" : formatINR(pricing.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 dark:border-stone-800 pt-2 text-base font-bold text-stone-900 dark:text-stone-100">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">{formatINR(pricing.totalAmount)}</span>
                  </div>
                </div>

                <button
    type="button"
    onClick={handleCheckout}
    className="flex w-full items-center justify-center gap-2 rounded-xl bg-tomato-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 active:scale-[0.99] transition-all"
  >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>}
          </motion.aside>
        </div>}
    </AnimatePresence>;
}
export {
  CartDrawer
};
