import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../components/formStyles.js";

export default function VerifyOtp() {
  // Register page will later navigate here with: navigate("/verify-otp", { state: { email } })
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [otp, setOtp] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // TODO (later chapter): call POST /api/auth/verify-otp
    console.log("Verify OTP", { email, otp });
  }

  return (
    <AuthLayout>
      <h1 className="text-center text-2xl font-bold text-slate-900">
        Verify your email
      </h1>
      <p className="mt-1 text-center text-sm text-slate-500">
        We've sent a 6-digit code to your email address. Please enter it below.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="otp" className={labelClass}>
            6-digit code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className={`${inputClass} text-center text-xl tracking-[0.5em]`}
          />
        </div>

        <button type="submit" className={primaryButtonClass}>
          Verify
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Back to{" "}
        <Link
          to="/login"
          className="font-medium text-indigo-600 hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
