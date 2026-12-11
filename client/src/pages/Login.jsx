import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../components/formStyles.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Where the user was trying to go before being sent to /login
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search}` : "/";
  const successMessage = location.state?.message; // set by VerifyOtp after success

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // message shown in the red box
  const [loading, setLoading] = useState(false); // disables the button while waiting

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const user = await login(email.trim(), password);
    // intended page first, otherwise a home for each role
    const defaultHome = user.role === "vendor" ? "/vendor" : "/";
    navigate(from ? redirectTo : defaultHome, { replace: true });

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true }); // dashboards will replace this after ProtectedRoute
    } catch (err) {
      // Server message: 400 bad input, 401 wrong credentials, 403 not verified
      setError(err.message);
    } finally {
      setLoading(false); // always re-enable the button
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-center text-2xl font-bold text-slate-900">
        Welcome back
      </h1>
      <p className="mt-1 text-center text-sm text-slate-500">
        Please enter your details to sign in.
      </p>
      {successMessage && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-center text-sm text-green-700"
        >
          {successMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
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

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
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
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-indigo-600 hover:underline"
        >
          Register
        </Link>
      </p>
    </AuthLayout>
  );
}
