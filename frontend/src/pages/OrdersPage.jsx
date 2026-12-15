import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, XCircle } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { SAMPLE_DEMO_ORDER } from "../data/previewCatalog";
import { ordersApi, parseApiError } from "../lib/api";
import { formatINR, formatTimestamp } from "../lib/format";
import { useAuthStore } from "../store/useAuthStore";
function OrdersPage() {
  const token = useAuthStore((s) => s.token);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [cancelNotice, setCancelNotice] = useState("");
  const [cancelingId, setCancelingId] = useState("");
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    ordersApi.myOrders().then((list) => {
      setOrders(list);
      setError(null);
    }).catch((err) => {
      const parsed = parseApiError(err);
      setError(parsed.message);
    }).finally(() => setLoading(false));
  }, [token]);
  const handleCancelOrder = async (order) => {
    const checkingRefund = order.cancellation?.status === "processing";
    if (
      !checkingRefund &&
      !window.confirm(
        `Cancel order #${order.orderNumber}? A full refund will be requested from Stripe.`
      )
    ) {
      return;
    }

    setCancelingId(order._id);
    setCancelError("");
    setCancelNotice("");
    try {
      const response = await ordersApi.cancel(order._id);
      setOrders((current) =>
        current.map((item) => item._id === order._id ? response.data.order : item)
      );
      setCancelNotice(response.message);
    } catch (requestError) {
      setCancelError(parseApiError(requestError).message);
    } finally {
      setCancelingId("");
    }
  };
  return <Layout>
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-500">
              Live Order Feed
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50">
              Your Orders & Tracking
            </h1>
          </div>
          {!token && <Link
    to="/login?redirect=/orders"
    className="inline-flex items-center justify-center rounded-xl bg-tomato-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-tomato-700"
  >
              Sign In to View History
            </Link>}
        </div>

        {
    /* Always-accessible Live Tracking Demo Showcase */
  }
        <div className="mb-8 rounded-3xl border border-stone-200 dark:border-stone-800 bg-[#F2EEE8] dark:bg-[#191715] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-basil-600 dark:text-basil-500">
                Interactive Route Simulator · Live SSE Map
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                Preview Live Oven-to-Door Tracking ({SAMPLE_DEMO_ORDER.orderNumber})
              </h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                Inspect our animated neighborhood courier map and real-time stage progression.
              </p>
            </div>
            <Link
    to={`/orders/${SAMPLE_DEMO_ORDER._id}`}
    className="inline-flex items-center gap-2 rounded-xl bg-stone-950 dark:bg-white px-5 py-3 text-xs font-semibold text-white dark:text-stone-950 hover:bg-tomato-600 dark:hover:bg-tomato-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
  >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Open Live Tracker</span>
            </Link>
          </div>
        </div>

        {token && <>
            {cancelNotice && <div role="status" className="mb-4 rounded-xl border border-basil-600/30 bg-basil-500/10 p-3 text-sm text-basil-700 dark:text-basil-400">
                {cancelNotice}
              </div>}
            {cancelError && <div role="alert" className="mb-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
                {cancelError}
              </div>}
            {loading ? <div className="space-y-4">
                {[1, 2].map((n) => <div
    key={n}
    className="h-32 animate-pulse rounded-3xl border border-stone-200 dark:border-stone-800 bg-stone-200/50 dark:bg-stone-800/40"
  />)}
              </div> : error ? <div className="rounded-2xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-5 text-sm text-red-700 dark:text-red-300">
                {error}
              </div> : orders.length === 0 ? <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-10 text-center">
                <h3 className="font-display text-lg font-bold">No orders yet</h3>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                  Place your first wood-fired order to track it live from our brick oven.
                </p>
                <Link
    to="/menu"
    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white"
  >
                  Explore Menu
                </Link>
              </div> : <div className="space-y-4">
                {orders.map((order) => <div
    key={order._id}
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-6"
  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500 dark:text-stone-400">
                        <span className="font-semibold text-stone-900 dark:text-stone-100">
                          #{order.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimestamp(order.createdAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-tomato-600 dark:text-tomato-400 font-semibold">
                          {order.status}
                        </span>
                      </div>
                      <p className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {order.deliveryAddress.street}, {order.deliveryAddress.city}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
                      <span className="font-mono text-lg font-bold tabular-nums">
                        {formatINR(order.pricing.totalAmount)}
                      </span>
                      {order.cancellation?.status === "processing" && (
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                          Refund processing
                        </span>
                      )}
                      {order.payment?.status === "paid" &&
                        ["Order Received", "In Kitchen"].includes(order.status) && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order)}
                            disabled={cancelingId === order._id}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            {cancelingId === order._id
                              ? "Checking..."
                              : order.cancellation?.status === "processing"
                                ? "Check refund"
                                : "Cancel order"}
                          </button>
                        )}
                      <Link
    to={`/orders/${order._id}`}
    className="inline-flex items-center gap-1.5 rounded-xl bg-tomato-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-tomato-700 whitespace-nowrap"
  >
                        <span>Track</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>)}
              </div>}
          </>}
      </section>
    </Layout>;
}
export {
  OrdersPage
};
