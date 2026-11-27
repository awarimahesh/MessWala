import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { roleHome } from "./auth/roleHome";
import ProtectedRoute from "./auth/ProtectedRoute";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import CustomerDashboard from "./pages/CustomerDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import DeliveryPage from "./pages/DeliveryPage";


export default function App() {
  const { user } = useAuth();

  return (
      <>
        <Navbar />
        <Routes>
          <Route
              path="/login"
              element={
                user ? <Navigate to={roleHome(user.role)} replace /> : <LoginPage />
              }
          />

          <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
          />

          <Route
              path="/owner"
              element={
                <ProtectedRoute allowedRoles={["OWNER"]}>
                  <OwnerDashboard />
                </ProtectedRoute>
              }
          />

          <Route
              path="/delivery"
              element={
                <ProtectedRoute allowedRoles={["DELIVERY"]}>
                  <DeliveryPage />
                </ProtectedRoute>
              }
          />

          <Route
              path="*"
              element={
                <Navigate to={user ? roleHome(user.role) : "/login"} replace />
              }
          />
        </Routes>
      </>
  );
}