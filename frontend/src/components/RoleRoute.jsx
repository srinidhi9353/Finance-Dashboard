import { Navigate, Outlet } from "react-router-dom";
import { homePathForRole, useAuth } from "../context/AuthContext.jsx";

export default function RoleRoute({ roles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
