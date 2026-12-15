import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
import { useAuthStore } from "../store/useAuthStore";
function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tokenParam = params.get("token");
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(Boolean(tokenParam));
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!tokenParam) return;
    setLoading(true);
    authApi.verifyEmail({ token: tokenParam }).then((res) => {
      setAuth(res.data.user, res.data.token);
      setVerified(true);
    }).catch((err) => {
      setError(parseApiError(err).message);
    }).finally(() => setLoading(false));
  }, [tokenParam, setAuth]);
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.verifyEmail({ email: email.trim(), otp: otp.trim() });
      setAuth(res.data.user, res.data.token);
      setVerified(true);
      setTimeout(() => navigate("/menu"), 1200);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-8">
          {loading ? <div className="py-10 text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-tomato-600" aria-hidden="true" />
              <p className="font-display text-lg font-bold">Verifying your email...</p>
            </div> : verified ? <div className="text-center space-y-4">
              <CheckCircle2 className="h-10 w-10 text-basil-600 mx-auto" aria-hidden="true" />
              <h1 className="font-display text-2xl font-extrabold">Email Verified</h1>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Your account is active and signed in.
              </p>
              <Link
    to="/menu"
    className="inline-flex rounded-xl bg-tomato-600 px-5 py-3 text-sm font-semibold text-white"
  >
                Start Ordering
              </Link>
            </div> : <form onSubmit={handleOtpSubmit} className="space-y-4">
              <h1 className="font-display text-2xl font-extrabold">Verify Your Email</h1>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Enter your email and the 6-digit OTP from your verification inbox.
              </p>
              {error && <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>}
              <input
    type="email"
    required
    placeholder="you@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              <input
    type="text"
    required
    maxLength={6}
    placeholder="6-digit OTP"
    value={otp}
    onChange={(e) => setOtp(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 font-mono text-center tracking-widest"
  />
              <button
    type="submit"
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700"
  >
                Verify Email
              </button>
            </form>}
        </div>
      </section>
    </Layout>;
}
export {
  VerifyEmailPage
};
