import { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import MedicationReminderPopup from "./components/MedicationReminderPopup";
import { useAuth } from "./context/AuthContext";
import api from "./utils/api";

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
import CheckinAlertPopup from "./components/CheckinAlertPopup";
import CheckinRequestPopup from "./components/CheckinRequestPopup";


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

/* Convert a date value into local YYYY-MM-DD format */
function formatLocalDate(dateValue) {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* Convert a time like "18:45" into total minutes since midnight */
function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(":").map(Number);
  return hours * 60 + minutes;
}

/* Convert duration text into number of days */
function parseDurationToDays(duration) {
  if (!duration) return 1;

  const lower = duration.toLowerCase().trim();
  const numberMatch = lower.match(/\d+/);

  if (!numberMatch) return 1;

  const amount = Number(numberMatch[0]);

  if (lower.includes("day")) return amount;
  if (lower.includes("week")) return amount * 7;
  if (lower.includes("month")) return amount * 30;
  if (lower.includes("year")) return amount * 365;

  return 1;
}

/* Check whether a medication is still active today */
function isMedicationActiveToday(startDateValue, duration) {
  const startDate = new Date(startDateValue);
  const endDate = new Date(startDateValue);

  const durationDays = parseDurationToDays(duration);
  endDate.setDate(endDate.getDate() + durationDays - 1);

  const todayString = formatLocalDate(new Date());
  const startString = formatLocalDate(startDate);
  const endString = formatLocalDate(endDate);

  return todayString >= startString && todayString <= endString;
}

/* Main application component */
function App() {
  const location = useLocation();

  const authRoutes = [
    "/login",
    "/register",
    "/account-inactive",
    "/forgot-password",
  ];

  const hideNavbar = authRoutes.includes(location.pathname);

  const { user } = useAuth();

  const [reminderItems, setReminderItems] = useState([]);
  const [activePopupGroup, setActivePopupGroup] = useState([]);
  const [checkinAlertItems, setCheckinAlertItems] = useState([]);
  const [checkinRequests, setCheckinRequests] = useState([]);

  /* Check medication reminders for the senior and control popup logic */
  const checkMedicationReminders = async () => {
    if (!user || user.role !== "Senior") {
      setReminderItems([]);
      setActivePopupGroup([]);
      return;
    }

    try {
      const userId = user._id || user.id;

      if (!userId) {
        setReminderItems([]);
        setActivePopupGroup([]);
        return;
      }

      const { ok, data } = await api(`/api/medications/senior/${userId}`);

      if (!ok || !Array.isArray(data)) {
        setReminderItems([]);
        setActivePopupGroup([]);
        return;
      }

      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const allPendingReminders = [];

      data.forEach((medication) => {
        if (!isMedicationActiveToday(medication.date, medication.duration)) {
          return;
        }

        if (!Array.isArray(medication.dailyReminders)) {
          return;
        }

        medication.dailyReminders.forEach((reminder, index) => {
          if (reminder.status !== "pending") return;
          if (!reminder.time || typeof reminder.time !== "string") return;

          const reminderMinutes = timeToMinutes(reminder.time);
          const minutesUntilReminder = reminderMinutes - currentMinutes;

          allPendingReminders.push({
            medicationId: medication._id,
            name: medication.name,
            time: reminder.time,
            reminderIndex: index,
            scheduledMinutes: reminderMinutes,
            minutesUntilReminder: minutesUntilReminder,
          });
        });
      });

      if (activePopupGroup.length > 0) {
        const remainingGroupItems = activePopupGroup.filter((groupItem) => {
          return allPendingReminders.some((pendingItem) => {
            return (
              pendingItem.medicationId === groupItem.medicationId &&
              pendingItem.reminderIndex === groupItem.reminderIndex
            );
          });
        });

        if (remainingGroupItems.length > 0) {
          setActivePopupGroup(remainingGroupItems);
          setReminderItems(remainingGroupItems);
          return;
        }

        setActivePopupGroup([]);
        setReminderItems([]);
      }

      if (allPendingReminders.length === 0) {
        setReminderItems([]);
        setActivePopupGroup([]);
        return;
      }

      allPendingReminders.sort(
        (a, b) => a.scheduledMinutes - b.scheduledMinutes,
      );

      const anchorReminder = allPendingReminders.find(
        (item) => item.minutesUntilReminder <= 5,
      );

      if (!anchorReminder) {
        setReminderItems([]);
        setActivePopupGroup([]);
        return;
      }

      const groupedReminders = allPendingReminders.filter((item) => {
        return (
          item.scheduledMinutes >= anchorReminder.scheduledMinutes &&
          item.scheduledMinutes <= anchorReminder.scheduledMinutes + 60
        );
      });

      const uniqueGroupedReminders = groupedReminders.filter(
        (item, index, array) => {
          return (
            array.findIndex((otherItem) => {
              return (
                otherItem.medicationId === item.medicationId &&
                otherItem.reminderIndex === item.reminderIndex
              );
            }) === index
          );
        },
      );

      setActivePopupGroup(uniqueGroupedReminders);
      setReminderItems(uniqueGroupedReminders);
    } catch {
      setReminderItems([]);
      setActivePopupGroup([]);
    }
  };

  // function to check whether any assigned senior missed today's daily check-in
const checkMissedCheckins = async () => {
  if (!user || user.role !== "Caregiver") {
    setCheckinAlertItems([]);
    return;
  }

  try {
    const caregiverId = user._id || user.id;

    if (!caregiverId) {
      setCheckinAlertItems([]);
      return;
    }

    const now = new Date();

    //2 PM daily check-in
    const cutoff = new Date();
    cutoff.setHours(14, 0, 0, 0);

    if (now < cutoff) {
      setCheckinAlertItems([]);
      return;
    }

    const todayLocal = formatLocalDate(now);

    const todayDisplay = now.toLocaleDateString();

    const [connResult, checkinResult, alertResult] = await Promise.all([
      api("/api/connections/my-seniors"),
      api("/api/checkins"),
      api("/api/alerts"),
    ]);
    
    if (!connResult.ok || !checkinResult.ok || !alertResult.ok) {
      setCheckinAlertItems([]);
      return;
    }

    const connections = Array.isArray(connResult.data) ? connResult.data : [];
    const checkins = Array.isArray(checkinResult.data) ? checkinResult.data : [];
    const alerts = Array.isArray(alertResult.data) ? alertResult.data : [];

    const missedToday = [];

    connections.forEach((connection) => {

      const senior = connection.seniorId;

      if (!senior || !senior._id) {
        return;
      }

      const hasCheckinToday = checkins.some((checkin) => {

        const checkinSeniorId = checkin.seniorId?._id || checkin.seniorId;

        const checkinDate = formatLocalDate(checkin.submittedAt);

        return checkinSeniorId === senior._id && checkinDate === todayLocal;
      });

      if (!hasCheckinToday) {
        missedToday.push({
          seniorId: senior._id,
          seniorName: senior.fullName || "Senior",
        });
      }
    });

    // create a missed_checkin alert for each missed senior if one does not already exist today
    for (const item of missedToday) {

      const alreadyExists = alerts.some((alert) => {

        const alertSeniorId = alert.seniorId?._id || alert.seniorId;

        const alertCaregiverId = alert.caregiverId?._id || alert.caregiverId;

        const alertDate = formatLocalDate(alert.createdAt || alert.updatedAt || new Date());

        return (
          alert.type === "missed_checkin" &&
          alertSeniorId === item.seniorId &&
          alertCaregiverId === caregiverId &&
          alertDate === todayLocal
        );
      });

      if (!alreadyExists) {
        await api("/api/alerts", {
          method: "POST",
          body: {
            seniorId: item.seniorId,
            caregiverId: caregiverId,
            type: "missed_checkin",
            message: `${item.seniorName} missed daily check-in on ${todayDisplay}.`,
            priority: "high",
            isRead: false,
          },
        });
      }
    }

    setCheckinAlertItems(missedToday);
  } catch (error) {

    setCheckinAlertItems([]);
  }
};

/* Check for caregiver check-in requests for the senior */
const checkCheckinRequests = async () => {
  if (!user || user.role !== "Senior") {
    setCheckinRequests([]);
    return;
  }

  try {
    const userId = user._id || user.id;

    const { ok, data } = await api("/api/alerts");

    if (!ok || !Array.isArray(data)) {
      setCheckinRequests([]);
      return;
    }

    const requests = data.filter((alert) => {
      const seniorId = alert.seniorId?._id || alert.seniorId;

      return (
        alert.type === "checkin_request" &&
        seniorId === userId &&
        !alert.isRead
      );
    });

    setCheckinRequests(requests);
  } catch {
    setCheckinRequests([]);
  }
};

  /* Run reminder checks on login and every minute */
  useEffect(() => {
    if (!user || user.role !== "Senior") {
      setReminderItems([]);
      setActivePopupGroup([]);
      return;
    }

    checkMedicationReminders();

    const intervalId = setInterval(() => {
      checkMedicationReminders();
    }, 60000);

    return () => {
      clearInterval(intervalId);
    };
  }, [user]);

  /* Refresh popup immediately when medication is updated */
  useEffect(() => {
    const handleMedicationUpdated = () => {
      checkMedicationReminders();
    };

    window.addEventListener("medicationsUpdated", handleMedicationUpdated);

    return () => {
      window.removeEventListener(
        "medicationsUpdated",
        handleMedicationUpdated,
      );
    };
  }, [user]);

  // run the missed daily check-in check for caregivers
  useEffect(() => {
    if (!user || user.role !== "Caregiver") {
      setCheckinAlertItems([]);
      return;
    }

    checkMissedCheckins();

    const intervalId = setInterval(() => {
      checkMissedCheckins();
    }, 60000);

    return () => {
      clearInterval(intervalId);
    };
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "Senior") return;

    checkCheckinRequests();

    const intervalId = setInterval(() => {
      checkCheckinRequests();
    }, 60000);

    return () => clearInterval(intervalId);
  }, [user]);

  /* Refresh check-in request popup immediately when a senior submits a check-in */
  useEffect(() => {
    const handleCheckinRequestUpdated = () => {
      checkCheckinRequests();
    };

    window.addEventListener(
      "checkinRequestsUpdated",
      handleCheckinRequestUpdated,
    );

    return () => {
      window.removeEventListener(
        "checkinRequestsUpdated",
        handleCheckinRequestUpdated,
      );
    };
  }, [user]);

  return (
    <div className="app-shell">
      {!hideNavbar && <Navbar />}

      {user?.role === "Senior" && (
        <MedicationReminderPopup reminders={reminderItems} />
      )}

      {user?.role === "Senior" && (
        <CheckinRequestPopup requests={checkinRequests} />
      )}

      {user?.role === "Caregiver" && (
        <CheckinAlertPopup alerts={checkinAlertItems} />
      )}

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