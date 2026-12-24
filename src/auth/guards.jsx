import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { safeRedirect } from "../lib/safe";


export function ProtectedRoute({ roles }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  if (!ready) return <p className="p-10 text-center text-muted">جارٍ التحميل...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (roles && !roles.some((r) => user.roles.includes(r))) return <Navigate to="/" replace />;
  return <Outlet />;
}


export function GuestRoute() {
  const { user, ready } = useAuth();
  const { state } = useLocation();
  if (!ready) return null;
  return user ? <Navigate to={safeRedirect(state?.from)} replace /> : <Outlet />;
}