import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Radio, XCircle } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { LiveTrackingMap } from "../components/tracking/LiveTrackingMap";
import { SAMPLE_DEMO_ORDER } from "../data/previewCatalog";
import { ordersApi, parseApiError } from "../lib/api";
import { formatINR, formatTimestamp } from "../lib/format";
import { useAuthStore } from "../store/useAuthStore";
const DEMO_STATUS_FLOW = [
  "Order Received",
  "In Kitchen",
  "Sent to Delivery",
  "Delivered"
];
function OrderTrackingPage() {
  const { id } = useParams();
  const token = useAuthStore((s) => s.token);
  const isDemo = id === SAMPLE_DEMO_ORDER._id;
  const [order, setOrder] = useState(isDemo ? SAMPLE_DEMO_ORDER : null);
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelNotice, setCancelNotice] = useState("");
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => {
    if (!id || isDemo) return;
    if (!token) {
      setLoading(false);
      setError("Sign in to track this order live.");
      return;
    }
    let mounted = true;
    setLoading(true);
    ordersApi.getById(id).then((data) => {
      if (!mounted) return;
      setOrder(data);
      setError(null);
    }).catch((err) => {
      if (!mounted) return;
      setError(parseApiError(err).message);
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    const streamUrl = ordersApi.getStreamUrl(id, token);
    const eventSource = new EventSource(streamUrl);
    eventSource.onopen = () => {
      if (mounted) setSseConnected(true);
    };
    eventSource.addEventListener("status", (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        setOrder(
          (prev) => prev ? {
            ...prev,
            status: payload.status,
            statusHistory: payload.statusHistory || prev.statusHistory,
            payment: {
              ...prev.payment,
              status: payload.paymentStatus || prev.payment?.status
            },
            cancellation: {
              ...prev.cancellation,
              status: payload.cancellationStatus || prev.cancellation?.status
            },
            updatedAt: payload.updatedAt
          } : prev
        );
      } catch {
      }
    });
    eventSource.onerror = () => {
      if (mounted) setSseConnected(false);
    };
    return () => {
      mounted = false;
      eventSource.close();
    };
  }, [id, token, isDemo]);
  const handleCancelOrder = async () => {
    const checkingRefund = order?.cancellation?.status === "processing";
    if (
      !checkingRefund &&
      !window.confirm(
        `Cancel order #${order.orderNumber}? A full refund will be requested from Stripe.`
      )
    ) {
      return;
    }

    setCancelling(true);
    setCancelError("");
    setCancelNotice("");
    try {
      const response = await ordersApi.cancel(order._id);
      setOrder(response.data.order);
      setCancelNotice(response.message);
    } catch (requestError) {
      setCancelError(parseApiError(requestError).message);
    } finally {
      setCancelling(false);
    }
  };
  const simulateDemoStage = (status) => {
    setOrder(
      (prev) => prev ? {
        ...prev,
        status,
        statusHistory: [
          ...prev.statusHistory.filter((h) => h.status !== status),
          { status, updatedAt: (/* @__PURE__ */ new Date()).toISOString(), note: `Stage switched to ${status}` }
        ]
      } : prev
    );
  };
  return <Layout>
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
    to="/orders"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white"
  >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Orders</span>
          </Link>

          {sseConnected && <span className="inline-flex items-center gap-1.5 text-xs font-mono text-basil-600 dark:text-basil-500">
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SSE Live Stream Connected</span>
            </span>}
        </div>

        {loading ? <div className="h-96 animate-pulse rounded-3xl border border-stone-200 dark:border-stone-800 bg-stone-200/50 dark:bg-stone-800/40" /> : error || !order ? <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-10 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold">Unable to load order</h1>
            <p className="text-sm text-stone-600 dark:text-stone-400">{error}</p>
            <Link
    to="/login"
    className="inline-flex rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white"
  >
              Sign In
            </Link>
          </div> : <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-stone-500 dark:text-stone-400">
                  Order #{order.orderNumber} · {formatTimestamp(order.createdAt)}
                </p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-stone-950 dark:text-stone-50">
                  {order.status}
                </h1>
              </div>

              {isDemo && <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EFEAE2] dark:bg-stone-900 p-1">
                  {DEMO_STATUS_FLOW.map((st) => <button
    key={st}
    type="button"
    onClick={() => simulateDemoStage(st)}
    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${order.status === st ? "bg-tomato-600 text-white" : "text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800"}`}
  >
                      {st}
                    </button>)}
                </div>}
            </div>

            {cancelNotice && (
              <div role="status" className="rounded-xl border border-basil-600/30 bg-basil-500/10 p-3 text-sm text-basil-700 dark:text-basil-400">
                {cancelNotice}
              </div>
            )}
            {cancelError && (
              <div role="alert" className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
                {cancelError}
              </div>
            )}
            {!isDemo &&
              order.payment?.status === "paid" &&
              ["Order Received", "In Kitchen"].includes(order.status) && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-orange-200 bg-[#FFF8F3] p-4 dark:border-orange-950 dark:bg-[#24150F]">
                  <p className="text-sm text-stone-700 dark:text-stone-300">
                    {order.cancellation?.status === "processing"
                      ? "Your Stripe refund is processing. Check again for an update."
                      : "You can cancel before the order is sent for delivery. A full Stripe refund will be requested."}
                  </p>
                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    {cancelling
                      ? "Checking..."
                      : order.cancellation?.status === "processing"
                        ? "Check refund"
                        : "Cancel order"}
                  </button>
                </div>
              )}

            <LiveTrackingMap
    status={order.status}
    city={order.deliveryAddress.city}
    street={order.deliveryAddress.street}
  />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {
    /* Items Breakdown */
  }
              <div className="lg:col-span-7 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">Order Items</h2>
                <ul className="divide-y divide-stone-200 dark:divide-stone-800">
                  {order.items.map((item, idx) => <li key={idx} className="py-3 flex justify-between gap-4">
                      <div>
                        <p className="font-display text-sm font-bold">
                          {item.quantity}x {item.name}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">
                          {item.size} · {item.itemType}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatINR(item.subtotal)}
                      </span>
                    </li>)}
                </ul>

                <div className="border-t border-stone-200 dark:border-stone-800 pt-3 flex justify-between text-base font-bold">
                  <span>{order.payment?.status === "refunded" ? "Refunded" : "Total Paid"}</span>
                  <span className="font-mono tabular-nums">{formatINR(order.pricing.totalAmount)}</span>
                </div>
                {order.pricing.discount > 0 && (
                  <div className="flex justify-between text-sm font-semibold text-basil-700 dark:text-basil-400">
                    <span>Deal saved{order.dealCode ? ` (${order.dealCode})` : ""}</span>
                    <span className="font-mono tabular-nums">{formatINR(order.pricing.discount)}</span>
                  </div>
                )}
              </div>

              {
    /* Status History Log */
  }
              <div className="lg:col-span-5 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">Kitchen Timeline</h2>
                <ol className="space-y-4">
                  {order.statusHistory.map((entry, idx) => <li key={idx} className="flex items-start justify-between gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100">
                          {entry.status}
                        </p>
                        {entry.note && <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                            {entry.note}
                          </p>}
                      </div>
                      <span className="font-mono text-[11px] text-stone-400 shrink-0">
                        {formatTimestamp(entry.updatedAt)}
                      </span>
                    </li>)}
                </ol>
              </div>
            </div>
          </div>}
      </section>
    </Layout>;
}
export {
  OrderTrackingPage
};
