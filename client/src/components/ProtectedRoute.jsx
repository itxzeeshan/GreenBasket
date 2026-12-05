import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // 1. Boot refresh still running: we don't know yet if the user is logged in.
  //    Redirecting now would flash the login page on every reload.
  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center text-sm text-slate-500">
        Loading...
      </main>
    );
  }

  // 2. Not logged in: go to /login and remember where the user wanted to go
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // 3. Optional basic role check (real permission checks come in Chapter 8)
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // 4. Allowed: render the page. <Outlet /> supports nested layout routes.
  return children ?? <Outlet />;
}
