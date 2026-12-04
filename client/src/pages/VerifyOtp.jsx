import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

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
    <main>
      <h1>Verify your email</h1>
      <p>We've sent a 6-digit code to your email address.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="otp">6-digit code</label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          maxLength={6}
          pattern="\d{6}"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          required
        />

        <button type="submit">Verify</button>
      </form>

      <p>
        Back to <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
