import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleRoute from "./components/RoleRoute.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import Login from "./pages/Login.jsx";
import HomeRedirect from "./pages/HomeRedirect.jsx";
import AdminHome from "./pages/admin/AdminHome.jsx";
import UsersPage from "./pages/admin/UsersPage.jsx";
import RecordsPage from "./pages/RecordsPage.jsx";
import AnalystHome from "./pages/analyst/AnalystHome.jsx";
import ViewerHome from "./pages/viewer/ViewerHome.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<ProtectedRoute />}>
        <Route index element={<HomeRedirect />} />

        <Route element={<RoleRoute roles={["admin"]} />}>
          <Route path="admin" element={<DashboardLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="records" element={<RecordsPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute roles={["analyst"]} />}>
          <Route path="analyst" element={<DashboardLayout />}>
            <Route index element={<AnalystHome />} />
            <Route path="records" element={<RecordsPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute roles={["viewer"]} />}>
          <Route path="viewer" element={<DashboardLayout />}>
            <Route index element={<ViewerHome />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
