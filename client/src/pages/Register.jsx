import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../components/formStyles.js";

const ROLES = [
  { value: "customer", title: "Customer", hint: "Shop local goods" },
  { value: "vendor", title: "Vendor", hint: "Sell your products" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
    displayName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // One handler for all text inputs: uses the input's name attribute as the key
  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const email = form.email.trim(); // trim before validating and sending

    // Client-side validation
    if (!EMAIL_PATTERN.test(email))
      return setError("Please enter a valid email address.");
    if (form.password.length < 8)
      return setError("Password must be at least 8 characters.");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match.");

    setLoading(true);
    try {
      // confirmPassword is intentionally NOT sent to the API
      await register({
        email,
        password: form.password,
        role: form.role,
        displayName: form.displayName.trim() || undefined,
      });
      // No auto-login: the user must verify the OTP first
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      setError(err.status === 409 ? "Email already registered." : err.message);
    } finally {
      setLoading(false); // always re-enable the button
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-center text-2xl font-bold text-slate-900">
        Create your account
      </h1>
      <p className="mt-1 text-center text-sm text-slate-500">
        Join the GreenBasket community today.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              className={`${inputClass} pr-14`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute inset-y-0 right-3 text-xs font-medium text-indigo-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Must be at least 8 characters.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            type={showPassword ? "text" : "password"}
            value={form.confirmPassword}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="displayName" className={labelClass}>
            Display name{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            value={form.displayName}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        {/* Role cards */}
        <fieldset>
          <legend className={labelClass}>Account role</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => {
              const selected = form.role === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, role: r.value }))
                  }
                  className={`rounded-lg border p-3 text-left transition ${
                    selected
                      ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500"
                      : "border-slate-300 bg-white hover:border-slate-400"
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-900">
                    {r.title}
                  </span>
                  <span className="block text-xs text-slate-500">{r.hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-indigo-600 hover:underline"
        >
          Log in
        </Link>
      </p>
      <p className="mt-4 text-center text-xs text-slate-400">
        By creating an account, you agree to our Terms of Service and Privacy
        Policy.
      </p>
    </AuthLayout>
  );
}
