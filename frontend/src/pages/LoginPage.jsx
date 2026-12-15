import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
import { useAuthStore } from "../store/useAuthStore";
function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "/menu";
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.login({ email: email.trim(), password });
      setAuth(res.data.user, res.data.token);
      navigate(redirect);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-7 sm:p-8">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-500">
            Customer Account
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-stone-950 dark:text-stone-50">
            Sign in to Forno Vivo
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            Access checkout, saved custom orders, and live oven tracking.
          </p>

          {error && <div className="mt-5 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Email
              </label>
              <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="you@example.com"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Password
                </label>
                <Link
    to="/forgot-password"
    className="text-xs font-medium text-tomato-600 hover:underline"
  >
                  Forgot password?
                </Link>
              </div>
              <input
    type="password"
    required
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="••••••••"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm focus:border-tomato-600 focus:outline-none"
  />
            </div>

            <button
    type="submit"
    disabled={loading}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50 transition-colors"
  >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800 flex flex-col gap-2 text-xs text-stone-600 dark:text-stone-400">
            <p>
              New to Forno Vivo?{" "}
              <Link to="/register" className="font-semibold text-tomato-600 hover:underline">
                Create an account
              </Link>
            </p>
            <p>
              Kitchen staff?{" "}
              <Link to="/admin/login" className="font-semibold text-stone-900 dark:text-stone-200 hover:underline">
                Admin Portal
              </Link>
            </p>
          </div>
        </div>
      </section>
    </Layout>;
}
export {
  LoginPage
};
