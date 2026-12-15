import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { authApi, ordersApi, parseApiError } from "../lib/api";
import { formatINR } from "../lib/format";
import { useAuthStore } from "../store/useAuthStore";
import { useCartStore } from "../store/useCartStore";
function OrderSuccessPage() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const orderIdParam = params.get("order_id") || "";
  const token = useAuthStore((s) => s.token);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearCart = useCartStore((s) => s.clearCart);
  const [verifying, setVerifying] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const verifyOrder = async () => {
    if (!sessionId) return;
    setVerifying(true);
    setError(null);
    try {
      const res = await ordersApi.verifyPayment({ sessionId });
      setOrder(res.data.order);
      clearCart();
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setVerifying(false);
    }
  };
  useEffect(() => {
    if (token && sessionId) {
      verifyOrder();
    }
  }, [token, sessionId]);
  const handleInlineLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setError(null);
    try {
      const res = await authApi.login({ email, password });
      setAuth(res.data.user, res.data.token);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setAuthLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-8">
          {!sessionId ? <div className="text-center space-y-4">
              <h1 className="font-display text-2xl font-bold">Missing Stripe Session</h1>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                No checkout session ID was provided in the return URL.
              </p>
              <Link
    to="/orders"
    className="inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-5 py-3 text-sm font-semibold text-white"
  >
                View My Orders
              </Link>
            </div> : !token ? <form onSubmit={handleInlineLogin} className="space-y-4">
              <div className="flex items-center gap-3 text-basil-600">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
                  Confirm Your Stripe Payment
                </h1>
              </div>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Sign in once after returning from Stripe so we can verify your payment and fire your order in the oven.
              </p>
              {error && <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>}
              <input
    type="email"
    required
    placeholder="Email address"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              <input
    type="password"
    required
    placeholder="Password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              <button
    type="submit"
    disabled={authLoading}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50"
  >
                {authLoading ? "Signing in & Verifying..." : "Sign In & Verify Order"}
              </button>
            </form> : verifying ? <div className="py-10 text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-tomato-600" aria-hidden="true" />
              <p className="font-display text-lg font-bold">Verifying payment with Stripe...</p>
            </div> : error ? <div className="space-y-4 text-center">
              <h1 className="font-display text-2xl font-bold text-red-600">Verification Issue</h1>
              <p className="text-sm text-stone-600 dark:text-stone-400">{error}</p>
              <button
    type="button"
    onClick={verifyOrder}
    className="rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white"
  >
                Retry Verification
              </button>
            </div> : <div className="space-y-6">
              <div className="flex items-center gap-3 text-basil-600">
                <CheckCircle2 className="h-8 w-8 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider">Payment Verified</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
                    Order #{order?.orderNumber || orderIdParam} Confirmed
                  </h1>
                </div>
              </div>

              {order && <div className="rounded-2xl bg-[#F2EEE8] dark:bg-stone-900 p-5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-stone-600 dark:text-stone-400">Status</span>
                    <span className="font-semibold">{order.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600 dark:text-stone-400">Total Paid</span>
                    <span className="font-mono font-bold tabular-nums">
                      {formatINR(order.pricing.totalAmount)}
                    </span>
                  </div>
                  {order.pricing.discount > 0 && (
                    <div className="flex justify-between font-semibold text-basil-700 dark:text-basil-400">
                      <span>Deal saved{order.dealCode ? ` (${order.dealCode})` : ""}</span>
                      <span className="font-mono tabular-nums">{formatINR(order.pricing.discount)}</span>
                    </div>
                  )}
                </div>}

              <Link
    to={order?._id || orderIdParam ? `/orders/${order?._id || orderIdParam}` : "/orders"}
    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700"
  >
                <span>Track Live Oven & Delivery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>}
        </div>
      </section>
    </Layout>;
}
export {
  OrderSuccessPage
};
