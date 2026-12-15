import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { ordersApi, parseApiError } from "../lib/api";
import { formatINR } from "../lib/format";
import { useAuthStore } from "../store/useAuthStore";
import { useCartStore } from "../store/useCartStore";
function CheckoutPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const items = useCartStore((s) => s.items);
  const toOrderInputItems = useCartStore((s) => s.toOrderInputItems);
  const getEstimatedPricing = useCartStore((s) => s.getEstimatedPricing);
  const [pricing, setPricing] = useState(getEstimatedPricing());
  const [dealCode, setDealCode] = useState("");
  const [appliedDeal, setAppliedDeal] = useState(null);
  const [dealError, setDealError] = useState("");
  const [applyingDeal, setApplyingDeal] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [street, setStreet] = useState(user?.address?.street || "");
  const [city, setCity] = useState(user?.address?.city || "");
  const [state, setState] = useState(user?.address?.state || "");
  const [postalCode, setPostalCode] = useState(user?.address?.postalCode || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  useEffect(() => {
    setPricing(getEstimatedPricing());
    if (!token || items.length === 0) return;
    let active = true;
    ordersApi.preview(toOrderInputItems(), appliedDeal?.code).then((res) => {
      if (!active) return;
      setPricing(res.pricing);
      setPreviewError(null);
    }).catch((err) => {
      if (!active) return;
      const parsed = parseApiError(err);
      setPreviewError(parsed.errors?.join(", ") || parsed.message);
      if (appliedDeal) {
        setAppliedDeal(null);
        setDealCode("");
        setDealError("This deal is no longer available. Your order total was refreshed.");
      }
    });
    return () => {
      active = false;
    };
  }, [items, token, appliedDeal?.code]);
  const handleApplyDeal = async () => {
    const code = dealCode.trim().toUpperCase();
    if (!token) {
      setDealError("Sign in before applying a deal code.");
      return;
    }
    if (!code) {
      setDealError("Enter a deal code first.");
      return;
    }

    setApplyingDeal(true);
    setDealError("");
    try {
      const response = await ordersApi.preview(toOrderInputItems(), code);
      if (!response.deal) {
        setDealError("That deal code could not be applied.");
        return;
      }
      setPricing(response.pricing);
      setAppliedDeal(response.deal);
      setDealCode(response.deal.code);
      setPreviewError(null);
    } catch (err) {
      const parsed = parseApiError(err);
      setDealError(parsed.errors?.join(", ") || parsed.message);
    } finally {
      setApplyingDeal(false);
    }
  };
  const handleRemoveDeal = () => {
    setAppliedDeal(null);
    setDealCode("");
    setDealError("");
    setPreviewError(null);
    setPricing(getEstimatedPricing());
  };
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate("/login?redirect=/checkout");
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const origin = window.location.origin;
      const res = await ordersApi.create({
        items: toOrderInputItems(),
        ...(appliedDeal ? { dealCode: appliedDeal.code } : {}),
        deliveryAddress: {
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          phone: phone.trim(),
          notes: notes.trim()
        },
        paymentFlow: "checkout_session",
        successUrl: `${origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/order-cancelled`
      });
      if (res.checkoutUrl && /^https:\/\//i.test(res.checkoutUrl)) {
        window.location.assign(res.checkoutUrl);
      } else if (res.order?._id) {
        navigate(`/orders/${res.order._id}`);
      }
    } catch (err) {
      const parsed = parseApiError(err);
      setSubmitError(parsed.errors?.join(", ") || parsed.message);
    } finally {
      setSubmitting(false);
    }
  };
  if (items.length === 0) {
    return <Layout>
        <section className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Your bag is empty
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Add a wood-fired pie from our menu or build one in 3D before checking out.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
      to="/menu"
      className="rounded-xl bg-tomato-600 px-5 py-3 text-sm font-semibold text-white hover:bg-tomato-700"
    >
              Browse Menu
            </Link>
            <Link
      to="/builder"
      className="rounded-xl border border-stone-300 dark:border-stone-700 px-5 py-3 text-sm font-semibold"
    >
              3D Studio
            </Link>
          </div>
        </section>
      </Layout>;
  }
  return <Layout>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
    to="/menu"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white mb-6"
  >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Menu</span>
        </Link>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 mb-8">
          Delivery & Stripe Checkout
        </h1>

        {!token && <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-5">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900 dark:text-stone-100">
                Sign in required to place your order
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Your bag stays saved while you sign in or verify your email.
              </p>
            </div>
            <Link
    to="/login?redirect=/checkout"
    className="inline-flex items-center justify-center rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700 whitespace-nowrap shrink-0"
  >
              Sign In to Continue
            </Link>
          </div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {
    /* Delivery Form */
  }
          <form
    onSubmit={handleCheckoutSubmit}
    className="lg:col-span-7 space-y-5 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-6 sm:p-8"
  >
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Delivery Address
            </h2>

            <div className="rounded-2xl border border-orange-200 bg-[#FFF8F3] p-4 dark:border-orange-950 dark:bg-[#24150F]">
              <label
                htmlFor="checkout-deal-code"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300"
              >
                Promotion code
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="checkout-deal-code"
                  type="text"
                  value={dealCode}
                  onChange={(event) => {
                    setDealCode(event.target.value.toUpperCase());
                    setAppliedDeal(null);
                    setDealError("");
                  }}
                  maxLength={24}
                  autoComplete="off"
                  placeholder="e.g. PIZZA20"
                  aria-describedby="checkout-deal-help"
                  className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-600/10 dark:border-stone-700 dark:bg-stone-900"
                />
                {appliedDeal ? (
                  <button
                    type="button"
                    onClick={handleRemoveDeal}
                    className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyDeal}
                    disabled={applyingDeal || !dealCode.trim()}
                    className="rounded-xl bg-tomato-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-tomato-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {applyingDeal ? "Checking..." : "Apply"}
                  </button>
                )}
              </div>
              <p id="checkout-deal-help" className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                Active offers are shown above the menu and checked against the server.
              </p>
              {appliedDeal && (
                <p className="mt-2 text-xs font-semibold text-basil-700 dark:text-basil-400">
                  {appliedDeal.title} applied — you saved {formatINR(appliedDeal.discountAmount)}.
                </p>
              )}
              {dealError && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">
                  {dealError}
                </p>
              )}
            </div>

            {previewError && <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300">
                {previewError}
              </div>}

            {submitError && <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300">
                {submitError}
              </div>}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Street Address *
              </label>
              <input
    type="text"
    required
    minLength={3}
    maxLength={200}
    value={street}
    onChange={(e) => setStreet(e.target.value)}
    placeholder="42 Chapel Road, Bandra West"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  City *
                </label>
                <input
    type="text"
    required
    minLength={2}
    maxLength={80}
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="Mumbai"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  State
                </label>
                <input
    type="text"
    maxLength={80}
    value={state}
    onChange={(e) => setState(e.target.value)}
    placeholder="MH"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Postal Code *
                </label>
                <input
    type="text"
    required
    minLength={3}
    maxLength={20}
    value={postalCode}
    onChange={(e) => setPostalCode(e.target.value)}
    placeholder="400050"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Contact Phone *
              </label>
              <input
    type="tel"
    required
    minLength={7}
    maxLength={20}
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+91 98201 44510"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Kitchen or Rider Notes
              </label>
              <textarea
    rows={2}
    maxLength={300}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder="Ring bell twice, extra chili flakes..."
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
            </div>

            <button
    type="submit"
    disabled={submitting || applyingDeal || !token}
    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-tomato-600 px-6 py-4 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
  >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting ? "Initializing Stripe Checkout..." : `Pay ${formatINR(pricing.totalAmount)} via Stripe`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Encrypted Stripe Checkout · Inventory reserved upon payment verification</span>
            </div>
          </form>

          {
    /* Order Summary */
  }
          <aside className="lg:col-span-5 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              Order Summary
            </h2>

            <ul className="divide-y divide-stone-200 dark:divide-stone-800">
              {items.map((item) => <li key={item.cartId} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400 capitalize">
                      {item.size} · {item.itemType === "custom" ? "Custom 3D Build" : "Signature Pie"}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </li>)}
            </ul>

            <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(pricing.subtotal)}</span>
              </div>
              {pricing.discount > 0 && (
                <div className="flex justify-between font-semibold text-basil-700 dark:text-basil-400">
                  <span>Deal discount{appliedDeal ? ` (${appliedDeal.code})` : ""}</span>
                  <span className="font-mono tabular-nums">−{formatINR(pricing.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>GST (5%)</span>
                <span className="font-mono tabular-nums">{formatINR(pricing.tax)}</span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {pricing.deliveryFee === 0 ? "Free" : formatINR(pricing.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 dark:border-stone-800 pt-3 text-base font-bold text-stone-950 dark:text-white">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatINR(pricing.totalAmount)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F2EEE8] dark:bg-stone-900 p-3.5 text-xs text-stone-600 dark:text-stone-400">
              <ShieldCheck className="h-4 w-4 text-basil-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Totals are verified server-side via <code className="font-mono">/api/orders/preview</code> before charging.
              </span>
            </div>
          </aside>
        </div>
      </section>
    </Layout>;
}
export {
  CheckoutPage
};
