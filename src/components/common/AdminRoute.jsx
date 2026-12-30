import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {
  const token = localStorage.getItem("gpgs_token");
  const employee = JSON.parse(localStorage.getItem("gpgs_employee") || "null");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (employee?.role !== "admin") {
    return <Navigate to="/inbox" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
