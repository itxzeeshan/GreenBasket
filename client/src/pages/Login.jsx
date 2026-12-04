import { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  // Controlled inputs: React state is the single source of truth for each field
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    // TODO (later chapter): call POST /api/auth/login
    console.log("Login submit", { email });
  }

  return (
    <main>
      <h1>Welcome back</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Log in</button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </main>
  );
}
