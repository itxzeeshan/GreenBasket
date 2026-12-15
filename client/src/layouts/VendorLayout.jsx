import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { getMyStore } from "../api/store.js";

export default function VendorLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation(); // current URL path, changes on every navigation

  const [hasStore, setHasStore] = useState(false); // true once GET /stores/me returns 200
  const [error, setError] = useState(""); // shown if the check fails (not 404/401)

  // The open-shop page is the only vendor page that does NOT need a store
  const isOpenShop = pathname === "/vendor/open-shop";

  // The gate: runs on mount and whenever the path changes
  useEffect(() => {
    if (isOpenShop || hasStore) return; // nothing to check

    async function checkStore() {
      setError("");
      try {
        await getMyStore();
        setHasStore(true); // 200 = store exists, gate opens
      } catch (err) {
        if (err.status === 404) {
          // replace: true so the Back button does not bring us back here
          navigate("/vendor/open-shop", { replace: true });
        } else if (err.status === 401) {
          navigate("/login", { replace: true });
        } else {
          setError("Could not check your shop. Please try again.");
        }
      }
    }
    checkStore();
  }, [isOpenShop, hasStore, pathname, navigate]);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  function linkClass({ isActive }) {
    return isActive
      ? "font-semibold text-emerald-700"
      : "text-slate-600 hover:text-slate-900";
  }

  // Decide what to show inside the layout
  let content;
  if (isOpenShop || hasStore) {
    content = <Outlet />; // allowed: show the child page
  } else if (error) {
    content = (
      <div className="text-sm">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 rounded-md border px-3 py-1 hover:bg-slate-100"
        >
          Retry
        </button>
      </div>
    );
  } else {
    content = <p className="text-sm text-slate-500">Checking your shop...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div className="flex items-center gap-8">
          <h1 className="text-lg font-bold">
            GreenBasket <span className="text-sm text-slate-500">Vendor</span>
          </h1>

          <nav className="flex gap-6 text-sm">
            <NavLink to="/vendor" end className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/vendor/settings" className={linkClass}>
              Settings
            </NavLink>
            <NavLink to="/vendor/products" className={linkClass}>
              Products
            </NavLink>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-md border px-3 py-1 text-sm hover:bg-slate-100"
        >
          Logout
        </button>
      </header>

      <main className="p-6">{content}</main>
    </div>
  );
}
