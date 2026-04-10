import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";

import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import EditProfilePage from "./pages/EditProfilePage";
import ChangePasswordPage from "./pages/ChangePasswordPage"; 
import MyCaregiversPage from "./pages/MyCaregiversPage";
import MySeniorsPage from "./pages/MySeniorsPage";
import AdminPage from "./pages/AdminPage";
import SeniorMedicationsPage from "./pages/SeniorMedicationsPage";
import CaregiverMedicationsPage from "./pages/CaregiverMedicationsPage";
import SOSPage from "./pages/SOSPage";
import DailyCheckinPage from "./pages/DailyCheckinPage";
import AlertsPage from "./pages/AlertsPage";
import AccountInactivePage from "./pages/AccountInactivePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LinkUsersPage from "./pages/LinkUsersPage"; 

function ProtectedRoute({ children, allowedRoles }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === "Senior") return <Navigate to="/Senior" replace />;
    if (user.role === "Caregiver") return <Navigate to="/Caregiver" replace />;
    if (user.role === "Admin") return <Navigate to="/Admin" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const location = useLocation();
  const authRoutes = ["/login", "/register", "/account-inactive", "/forgot-password"];
  const hideNavbar = authRoutes.includes(location.pathname);
  const { user } = useAuth();

  return (
    <div className="app-shell">
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/account-inactive" element={<AccountInactivePage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver", "Admin"]}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/edit"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver", "Admin"]}>
              <EditProfilePage />
            </ProtectedRoute>
          }
        />

        {/* ✅ your addition */}
        <Route
          path="/profile/change-password"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver", "Admin"]}>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Senior"
          element={
            <ProtectedRoute allowedRoles={["Senior"]}>
              <MyCaregiversPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Caregiver"
          element={
            <ProtectedRoute allowedRoles={["Caregiver"]}>
              <MySeniorsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/link-users"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver"]}>
              <LinkUsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/Admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/medications"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver"]}>
              {user?.role === "Senior" ? (
                <SeniorMedicationsPage />
              ) : (
                <CaregiverMedicationsPage />
              )}
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkins"
          element={
            <ProtectedRoute allowedRoles={["Senior"]}>
              <DailyCheckinPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedRoute allowedRoles={["Senior", "Caregiver"]}>
              <AlertsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sos"
          element={
            <ProtectedRoute allowedRoles={["Senior"]}>
              <SOSPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;