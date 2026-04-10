// src/pages/AdminPage.jsx
import { useEffect, useState } from "react";
import "./AdminPage.css";
import api from "../utils/api";
import API_BASE_URL from "../config";
import { useAuth } from "../context/AuthContext";

import OverviewTab from "./admin/OverviewTab";
import UserManagementTab from "./admin/UserManagementTab";
import SystemLogsTab from "./admin/SystemLogsTab";
import SystemMonitoringTab from "./admin/SystemMonitoringTab";
import ConnectionsTab from "./admin/ConnectionsTab";
import EditUserModal from "./admin/EditUserModal";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [monitoring, setMonitoring] = useState(null);

  // Connections Tab States
  const [seniors, setSeniors] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [connections, setConnections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [popup, setPopup] = useState({
    show: false,
    title: "",
    message: "",
    type: "success"
  });

  // View/Edit Profile Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    role: "",
    isActive: true,
  });

  const { user: currentUser } = useAuth();

  const showPopup = (title, message, type = "success") => {
    setPopup({ show: true, title, message, type });
    setTimeout(() => {
      setPopup({ show: false, title: "", message: "", type: "success" });
    }, 4000);
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      const queryString = params.toString() ? `?${params.toString()}` : "";

      let requests = [
        api("/api/admin/stats"),
        api("/api/admin/users"),
        api(`/api/admin/logs${queryString}`)
      ];

      if (activeTab === "monitoring") {
        requests.push(api("/api/admin/monitoring"));
      }

      const results = await Promise.all(requests);
      const [statsResult, usersResult, logsResult, monitoringResult] = results;

      setStats(statsResult.data?.stats || {});
      setUsers(usersResult.data?.users || []);
      setLogs(logsResult.data?.logs || []);

      if (activeTab === "monitoring" && monitoringResult) {
        setMonitoring(monitoringResult.data?.health || null);
      }

      if (activeTab === "connections") {
        const allUsers = usersResult.data?.users || [];
        setSeniors(allUsers.filter(u => u.role === "Senior"));
        setCaregivers(allUsers.filter(u => u.role === "Caregiver"));

        try {
          const connResult = await api("/api/admin/connections");
          if (connResult.ok) {
            setConnections(connResult.data?.connections || []);
          }
        } catch (e) {
          console.error("Failed to load connections", e);
          setConnections([]);
        }
      }

    } catch (error) {
      console.error("=== ADMIN FETCH ERROR ===", error);
      showPopup("Error", "Failed to load admin dashboard. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // ====================== USER MANAGEMENT FUNCTIONS ======================
  const openEditModal = (user) => {
    setEditingUser(user);
    setEditForm({
      fullName: user.fullName || "",
      email: user.email || "",
      phone: user.phone || "",
      emergencyContactName: user.emergencyContactName || "",
      emergencyContactPhone: user.emergencyContactPhone || "",
      role: user.role || "Senior",
      isActive: user.isActive !== false,
    });
  };

  const closeEditModal = () => {
    setEditingUser(null);
  };

  const handleSaveProfile = async () => {
    try {
      const res = await api(`/api/admin/users/${editingUser._id}`, {
        method: "PATCH",
        body: editForm,
      });

      if (res.ok) {
        showPopup("Success", "User profile updated successfully!", "success");
        closeEditModal();
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to update user", "error");
      }
    } catch (error) {
      showPopup("Error", "Failed to update user. Check your connection.", "error");
    }
  };

  const handleDeleteUser = async (userId, fullName) => {
    if (!window.confirm(`Are you sure you want to permanently delete ${fullName}? This cannot be undone.`)) return;

    try {
      const res = await api(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showPopup("Success", `${fullName} has been deleted.`, "success");
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to delete user", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error while deleting user.", "error");
    }
  };

  const handleCreateAdmin = async (newAdmin) => {
    try {
      const res = await api("/api/admin/create-admin", {
        method: "POST",
        body: newAdmin,
      });

      if (res.ok) {
        showPopup("Success", `Admin account for ${newAdmin.fullName} created!`, "success");
        fetchAdminData();
        return true;
      } else {
        showPopup("Error", res.data?.message || "Failed to create admin.", "error");
        return false;
      }
    } catch (error) {
      showPopup("Error", "Network error while creating admin.", "error");
      return false;
    }
  };

  const handleUpdateUser = async (userId, updates) => {
    try {
      const res = await api(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: updates,
      });

      if (res.ok) {
        showPopup("Success", "User updated successfully!", "success");
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to update user", "error");
      }
    } catch (error) {
      showPopup("Error", "Failed to update user. Check your connection.", "error");
    }
  };

  const handleResetPassword = async (userId, fullName) => {
    if (!window.confirm(`Reset password for ${fullName}?`)) return;

    try {
      const res = await api(`/api/admin/users/${userId}/reset-password`, {
        method: "POST",
      });

      if (res.ok) {
        showPopup(
          "Password Reset Successful",
          `Temporary Password for ${fullName}:\n\n${res.data.tempPassword}\n\nPlease copy this password and share it with the user.`,
          "success"
        );
      } else {
        showPopup("Error", res.data?.message || "Failed to reset password", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error. Please try again.", "error");
    }
  };

  // ====================== CONNECTIONS FUNCTIONS ======================
  const handleAssignSenior = async (seniorId, caregiverId) => {
    if (!seniorId || !caregiverId) {
      showPopup("Error", "Please select both Senior and Caregiver", "error");
      return false;
    }

    try {
      const res = await api("/api/admin/assign-senior", {
        method: "POST",
        body: {
          seniorId,
          caregiverId,
          requestedBy: "admin",
          status: "accepted"
        },
      });

      if (res.ok) {
        showPopup("Success", "Senior successfully assigned to Caregiver!", "success");
        fetchAdminData();
        return true;
      } else {
        showPopup("Error", res.data?.message || "Failed to assign connection", "error");
        return false;
      }
    } catch (error) {
      showPopup("Error", "Network error while assigning connection", "error");
      return false;
    }
  };

  const handleRemoveConnection = async (seniorId, caregiverId) => {
    if (!window.confirm("Are you sure you want to remove this connection?")) return;

    try {
      const res = await api("/api/admin/remove-senior", {
        method: "POST",
        body: { seniorId, caregiverId },
      });

      if (res.ok) {
        showPopup("Success", "Connection removed successfully!", "success");
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to remove connection", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error", "error");
    }
  };

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading Admin Dashboard...</div>;
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img
            src={`${API_BASE_URL}/api/users/${currentUser?.id}/profile-picture`}
            alt=""
            style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: "2px solid #e0e0e0" }}
            onError={(e) => { e.target.style.display = "none"; }}
          />
          <p style={{ margin: 0 }}>Welcome, {currentUser?.fullName || "Administrator"}</p>
        </div>
      </div>

      <div className="admin-tabs">
        <button onClick={() => setActiveTab("overview")} className={`admin-tab ${activeTab === "overview" ? "active" : ""}`}>Overview</button>
        <button onClick={() => setActiveTab("users")} className={`admin-tab ${activeTab === "users" ? "active" : ""}`}>User Management</button>
        <button onClick={() => setActiveTab("logs")} className={`admin-tab ${activeTab === "logs" ? "active" : ""}`}>System Logs</button>
        <button onClick={() => setActiveTab("monitoring")} className={`admin-tab ${activeTab === "monitoring" ? "active" : ""}`}>System Monitoring</button>
        <button onClick={() => setActiveTab("connections")} className={`admin-tab ${activeTab === "connections" ? "active" : ""}`}>Manage Connections</button>
      </div>

      {activeTab === "overview" && <OverviewTab stats={stats} />}

      {activeTab === "users" && (
        <UserManagementTab
          users={users}
          showPopup={showPopup}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
          onResetPassword={handleResetPassword}
          onCreateAdmin={handleCreateAdmin}
          onOpenEditModal={openEditModal}
        />
      )}

      {activeTab === "logs" && (
        <SystemLogsTab
          logs={logs}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          fromDate={fromDate}
          setFromDate={setFromDate}
          toDate={toDate}
          setToDate={setToDate}
          onApplyFilter={fetchAdminData}
        />
      )}

      {activeTab === "monitoring" && <SystemMonitoringTab monitoring={monitoring} />}

      {activeTab === "connections" && (
        <ConnectionsTab
          seniors={seniors}
          caregivers={caregivers}
          connections={connections}
          onAssignSenior={handleAssignSenior}
          onRemoveConnection={handleRemoveConnection}
        />
      )}

      <EditUserModal
        editingUser={editingUser}
        editForm={editForm}
        setEditForm={setEditForm}
        onSave={handleSaveProfile}
        onClose={closeEditModal}
      />

      {popup.show && (
        <div className={`admin-popup ${popup.type}`}>
          <h3>{popup.title}</h3>
          <p>{popup.message}</p>
        </div>
      )}
    </div>
  );
}
