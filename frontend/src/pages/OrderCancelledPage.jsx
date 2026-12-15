import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, XCircle } from "lucide-react";
import { Layout } from "../components/layout/Layout";
function OrderCancelledPage() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id");
  return <Layout>
      <section className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-8 text-center space-y-4">
          <XCircle className="h-10 w-10 text-amber-600 mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
            Checkout Was Cancelled
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            No charges were made{orderId ? ` for reference ${orderId}` : ""}. Your bag items remain ready whenever you want to try again.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link
    to="/checkout"
    className="inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-5 py-3 text-sm font-semibold text-white hover:bg-tomato-700"
  >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Checkout</span>
            </Link>
            <Link
    to="/menu"
    className="rounded-xl border border-stone-300 dark:border-stone-700 px-5 py-3 text-sm font-semibold"
  >
              Browse Menu
            </Link>
          </div>
        </div>
      </section>
    </Layout>;
}
export {
  OrderCancelledPage
};
