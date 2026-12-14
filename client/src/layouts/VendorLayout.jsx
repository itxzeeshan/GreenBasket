import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function VendorLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Log out, then send the vendor to the login page
  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  // NavLink gives us isActive, so we can highlight the current page
  function linkClass({ isActive }) {
    return isActive
      ? "font-semibold text-emerald-700"
      : "text-slate-600 hover:text-slate-900";
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div className="flex items-center gap-8">
          <h1 className="text-lg font-bold">
            GreenBasket <span className="text-sm text-slate-500">Vendor</span>
          </h1>

          <nav className="flex gap-6 text-sm">
            {/* "end" means: Dashboard is active only on exactly /vendor */}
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

      {/* The current child page (OpenShop, StoreSettings...) shows up here */}
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
