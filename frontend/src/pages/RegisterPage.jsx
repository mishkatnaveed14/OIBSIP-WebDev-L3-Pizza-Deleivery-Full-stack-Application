import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { authApi, parseApiError } from "../lib/api";
import { useAuthStore } from "../store/useAuthStore";
function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [step, setStep] = useState("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || void 0
      });
      setMessage(res.message);
      setStep("otp");
    } catch (err) {
      const parsed = parseApiError(err);
      setError(parsed.errors?.join(", ") || parsed.message);
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authApi.verifyEmail({
        email: email.trim(),
        otp: otp.trim()
      });
      setAuth(res.data.user, res.data.token);
      navigate("/menu");
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  };
  const handleResend = async () => {
    setError(null);
    try {
      const res = await authApi.resendVerification(email.trim());
      setMessage(res.message);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  return <Layout>
      <section className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-7 sm:p-8">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-500">
            {step === "register" ? "Join Forno Vivo" : "Email Verification"}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-stone-950 dark:text-stone-50">
            {step === "register" ? "Create Account" : "Enter 6-Digit OTP"}
          </h1>

          {message && <div className="mt-4 rounded-xl border border-basil-600/40 bg-basil-500/10 p-3.5 text-sm text-basil-700 dark:text-basil-400">
              {message}
            </div>}
          {error && <div className="mt-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3.5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>}

          {step === "register" ? <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Full Name *
                </label>
                <input
    type="text"
    required
    minLength={2}
    maxLength={80}
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Email *
                </label>
                <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Phone (Optional)
                </label>
                <input
    type="tel"
    maxLength={20}
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Password * (min 6 chars)
                </label>
                <input
    type="password"
    required
    minLength={6}
    maxLength={128}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-sm"
  />
              </div>

              <button
    type="submit"
    disabled={loading}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50"
  >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form> : <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  6-Digit Verification OTP
                </label>
                <input
    type="text"
    required
    pattern="\d{6}"
    maxLength={6}
    value={otp}
    onChange={(e) => setOtp(e.target.value)}
    placeholder="123456"
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-center font-mono text-lg tracking-[0.35em]"
  />
              </div>

              <button
    type="submit"
    disabled={loading}
    className="w-full rounded-xl bg-tomato-600 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 disabled:opacity-50"
  >
                {loading ? "Verifying..." : "Verify & Sign In"}
              </button>

              <button
    type="button"
    onClick={handleResend}
    className="w-full text-center text-xs font-semibold text-stone-600 dark:text-stone-400 hover:underline"
  >
                Resend verification OTP
              </button>
            </form>}

          <p className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
            Already verified?{" "}
            <Link to="/login" className="font-semibold text-tomato-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </Layout>;
}
export {
  RegisterPage
};
