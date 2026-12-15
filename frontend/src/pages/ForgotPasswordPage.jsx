import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState(null);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSentMessage(res.message);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-8">
          <h1 className="font-display text-2xl font-extrabold">Reset Password</h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Enter your account email and we will send a 15-minute password reset link.
          </p>

          {sentMessage && <div className="mt-4 rounded-xl border border-basil-600/40 bg-basil-500/10 p-3.5 text-sm text-basil-700 dark:text-basil-400">
              {sentMessage}
            </div>}
          {error && <div className="mt-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
    type="email"
    required
    placeholder="you@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
            <button
    type="submit"
    disabled={loading}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50"
  >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="mt-5 text-xs text-stone-500">
            <Link to="/login" className="text-tomato-600 font-semibold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </section>
    </Layout>;
}
export {
  ForgotPasswordPage
};
