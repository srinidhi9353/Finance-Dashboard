import { Navigate } from "react-router-dom";
import { homePathForRole, useAuth } from "../context/AuthContext.jsx";

export default function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={homePathForRole(user.role)} replace />;
}
