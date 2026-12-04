import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../components/formStyles.js";

export default function VerifyOtp() {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Register passes the email via router state; it can be missing (e.g. direct visit)
  const emailFromState = location.state?.email ?? "";

  const [email, setEmail] = useState(emailFromState);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Keep only digits (this also strips spaces from pasted codes) and cap at 6
  function handleOtpChange(e) {
    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Please enter your email address.");
    if (otp.length !== 6) return setError("Please enter the 6-digit code.");

    setLoading(true);
    try {
      await verifyOtp(email.trim(), otp);
      // Verified: send the user to login with a success message
      navigate("/login", { state: { message: "Verified — please login" } });
    } catch (err) {
      // 400 = wrong/expired code, 404 = email not found; show the server message
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-center text-2xl font-bold text-slate-900">
        Verify your email
      </h1>

      <p className="mt-1 text-center text-sm text-slate-500">
        {emailFromState ? (
          <>
            We've sent a 6-digit code to{" "}
            <span className="font-semibold text-slate-700">
              {emailFromState}
            </span>
            . Please enter it below to verify your account.
          </>
        ) : (
          "Enter your email and the 6-digit code we sent you."
        )}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {/* Only show the email input when we did not receive it from Register */}
        {!emailFromState && (
          <div>
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label htmlFor="otp" className={labelClass}>
            6-digit code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={otp}
            onChange={handleOtpChange}
            className={`${inputClass} text-center text-xl tracking-[0.5em]`}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Verifying..." : "Verify"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Wrong email?{" "}
        <Link
          to="/register"
          className="font-medium text-indigo-600 hover:underline"
        >
          Register again
        </Link>
      </p>
    </AuthLayout>
  );
}
