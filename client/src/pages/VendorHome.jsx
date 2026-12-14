import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function VendorHomeStub() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome, {user?.displayName ?? user?.email}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Vendor area (stub). Role: {user?.role}
      </p>

      <button
        onClick={handleLogout}
        className="mt-6 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
      >
        Log out
      </button>
    </main>
  );
}
