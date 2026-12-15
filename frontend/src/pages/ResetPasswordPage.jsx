import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [doneMessage, setDoneMessage] = useState(null);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.resetPassword({ token, password });
      setDoneMessage(res.message);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-8">
          <h1 className="font-display text-2xl font-extrabold">Choose New Password</h1>

          {doneMessage ? <div className="mt-4 space-y-4">
              <p className="rounded-xl border border-basil-600/40 bg-basil-500/10 p-3.5 text-sm text-basil-700 dark:text-basil-400">
                {doneMessage}
              </p>
              <Link
    to="/login"
    className="block w-full rounded-xl bg-tomato-600 py-3 text-center text-sm font-semibold text-white"
  >
                Sign In Now
              </Link>
            </div> : <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!token && <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
                  Missing reset token in URL. Open the link from your email.
                </p>}
              {error && <p className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>}
              <input
    type="password"
    required
    minLength={6}
    maxLength={128}
    placeholder="New password (min 6 chars)"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              <button
    type="submit"
    disabled={loading || !token}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50"
  >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </form>}
        </div>
      </section>
    </Layout>;
}
export {
  ResetPasswordPage
};
