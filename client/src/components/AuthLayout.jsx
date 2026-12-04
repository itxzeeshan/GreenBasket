import { Link } from "react-router-dom";

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top bar */}
      <header className="border-b border-slate-200 bg-white/70 px-6 py-3 backdrop-blur">
        <Link to="/" className="text-lg font-bold text-indigo-700">
          GreenBasket
        </Link>
      </header>

      {/* Gradient area with the centered card */}
      <main className="flex flex-1 items-center justify-center bg-linear-to-br from-indigo-50 via-white to-cyan-50 px-4 py-10">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <span>© 2026 GreenBasket. All rights reserved.</span>
          <span className="flex gap-4">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Support</span>
            <span>Made by Zeeshan</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
