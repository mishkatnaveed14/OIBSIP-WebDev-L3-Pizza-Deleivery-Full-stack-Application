import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
import { useAuthStore } from "../store/useAuthStore";
function AdminLoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("Store Administrator");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupPasscode, setSetupPasscode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await authApi.adminLogin({ email: email.trim(), password });
        setAuth(res.data.user, res.data.token);
      } else {
        const res = await authApi.adminSetup({
          name: name.trim() || void 0,
          email: email.trim(),
          password,
          setupPasscode: setupPasscode.trim() || void 0
        });
        setAuth(res.data.user, res.data.token);
      }
      navigate("/admin");
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-7 sm:p-8">
          <div className="flex items-center gap-2.5 text-tomato-600 dark:text-tomato-500">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-mono uppercase tracking-[0.16em]">
              Isolated Kitchen Portal
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-stone-950 dark:text-stone-50">
            {mode === "login" ? "Admin Sign In" : "First-Run Admin Setup"}
          </h1>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#EFEAE2] dark:bg-stone-900 p-1">
            <button
    type="button"
    onClick={() => {
      setMode("login");
      setError(null);
    }}
    className={`rounded-lg py-2 text-xs font-semibold transition-colors ${mode === "login" ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs" : "text-stone-600 dark:text-stone-400"}`}
  >
              Admin Login
            </button>
            <button
    type="button"
    onClick={() => {
      setMode("setup");
      setError(null);
    }}
    className={`rounded-lg py-2 text-xs font-semibold transition-colors ${mode === "setup" ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs" : "text-stone-600 dark:text-stone-400"}`}
  >
              Initial Setup
            </button>
          </div>

          {error && <div className="mt-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "setup" && <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Admin Name
                </label>
                <input
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Admin Email *
              </label>
              <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="admin@pizzadelivery.com"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Password * {mode === "setup" ? "(min 8 chars)" : ""}
              </label>
              <input
    type="password"
    required
    minLength={mode === "setup" ? 8 : 1}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
            </div>

            {mode === "setup" && <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Setup Passcode (if ADMIN_PASSCODE set)
                </label>
                <input
    type="password"
    value={setupPasscode}
    onChange={(e) => setSetupPasscode(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>}

            <button
    type="submit"
    disabled={loading}
    className="w-full rounded-xl bg-stone-950 dark:bg-white py-3.5 text-sm font-semibold text-white dark:text-stone-950 hover:bg-tomato-600 dark:hover:bg-tomato-600 dark:hover:text-white disabled:opacity-50 transition-colors"
  >
              {loading ? "Authenticating..." : mode === "login" ? "Sign In to Kitchen Console" : "Claim Initial Admin"}
            </button>
          </form>
        </div>
      </section>
    </Layout>;
}
export {
  AdminLoginPage
};
