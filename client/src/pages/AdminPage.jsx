// src/pages/AdminPage.jsx
import { useEffect, useState } from "react";
import "./AdminPage.css";
import api from "../utils/api";
import API_BASE_URL from "../config";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "../components/UserAvatar";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [logs, setLogs] = useState([]);
  const [monitoring, setMonitoring] = useState(null);

  // Connections Tab States
  const [seniors, setSeniors] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [selectedSenior, setSelectedSenior] = useState("");
  const [selectedCaregiver, setSelectedCaregiver] = useState("");
  const [connections, setConnections] = useState([]);
  const [connectionSearch, setConnectionSearch] = useState("");
  const [connectionPage, setConnectionPage] = useState(1);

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

  // Create Admin State
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ fullName: "", email: "", password: "" });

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

  // Fetch from Connection model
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

  const handleCreateAdmin = async () => {
    if (!newAdmin.fullName || !newAdmin.email || !newAdmin.password) {
      showPopup("Error", "Please fill in all fields.", "error");
      return;
    }
    if (newAdmin.password.length < 6) {
      showPopup("Error", "Password must be at least 6 characters.", "error");
      return;
    }

    try {
      const res = await api("/api/admin/create-admin", {
        method: "POST",
        body: newAdmin,
      });

      if (res.ok) {
        showPopup("Success", `Admin account for ${newAdmin.fullName} created!`, "success");
        setNewAdmin({ fullName: "", email: "", password: "" });
        setShowCreateAdmin(false);
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to create admin.", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error while creating admin.", "error");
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
  const handleAssignSenior = async () => {
    if (!selectedSenior || !selectedCaregiver) {
      showPopup("Error", "Please select both Senior and Caregiver", "error");
      return;
    }

    try {
      const res = await api("/api/admin/assign-senior", {
        method: "POST",
        body: {
          seniorId: selectedSenior,
          caregiverId: selectedCaregiver,
          requestedBy: "admin",
          status: "accepted"
        },
      });

      if (res.ok) {
        showPopup("Success", "Senior successfully assigned to Caregiver!", "success");
        setSelectedSenior("");
        setSelectedCaregiver("");
        fetchAdminData();
      } else {
        showPopup("Error", res.data?.message || "Failed to assign connection", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error while assigning connection", "error");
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

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="admin-grid">
          <div className="admin-card"><h3>Total Users</h3><p>{stats.totalUsers || 0}</p></div>
          <div className="admin-card"><h3>Seniors</h3><p>{stats.totalSeniors || 0}</p></div>
          <div className="admin-card"><h3>Caregivers</h3><p>{stats.totalCaregivers || 0}</p></div>
          <div className="admin-card"><h3>Admins</h3><p>{stats.totalAdmins || 0}</p></div>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === "users" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ margin: 0 }}>User Management</h2>
            <button
              onClick={() => setShowCreateAdmin(!showCreateAdmin)}
              style={{ padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "15px" }}
            >
              {showCreateAdmin ? "Cancel" : "+ Create Admin Account"}
            </button>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={userSearch}
              onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
              style={{ width: "100%", padding: "10px 14px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px", boxSizing: "border-box" }}
            />
          </div>

          {showCreateAdmin && (
            <div style={{ background: "#f8f9fa", padding: "25px", borderRadius: "8px", marginBottom: "25px" }}>
              <h3 style={{ marginTop: 0 }}>Create Admin Account</h3>
              <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", alignItems: "end" }}>
                <div style={{ flex: 1, minWidth: "180px" }}>
                  <label>Full Name</label>
                  <input type="text" value={newAdmin.fullName} onChange={(e) => setNewAdmin({ ...newAdmin, fullName: e.target.value })} style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }} />
                </div>
                <div style={{ flex: 1, minWidth: "180px" }}>
                  <label>Email</label>
                  <input type="email" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }} />
                </div>
                <div style={{ flex: 1, minWidth: "180px" }}>
                  <label>Password</label>
                  <input type="password" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }} />
                </div>
                <button onClick={handleCreateAdmin} style={{ padding: "10px 30px", background: "#28a745", color: "white", border: "none", borderRadius: "6px", height: "48px", cursor: "pointer" }}>
                  Create
                </button>
              </div>
            </div>
          )}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th style={{ textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const filtered = users.filter((user) => {
                  if (!userSearch.trim()) return true;
                  const term = userSearch.toLowerCase();
                  return (
                    user.fullName?.toLowerCase().includes(term) ||
                    user.email?.toLowerCase().includes(term) ||
                    user.role?.toLowerCase().includes(term)
                  );
                });
                const totalPages = Math.ceil(filtered.length / 10);
                const paginated = filtered.slice((userPage - 1) * 10, userPage * 10);
                return paginated.map((user) => (
                <tr key={user._id}>
                  <td style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <UserAvatar userId={user._id} fullName={user.fullName} size={28} />
                    {user.fullName}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <select value={user.role} onChange={(e) => handleUpdateUser(user._id, { role: e.target.value })}>
                      <option value="Senior">Senior</option>
                      <option value="Caregiver">Caregiver</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <button
                      onClick={() => handleUpdateUser(user._id, { isActive: !user.isActive })}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "20px",
                        background: user.isActive ? "#d4edda" : "#f8d7da",
                        color: user.isActive ? "#155724" : "#721c24",
                        border: "none"
                      }}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td style={{ textAlign: "center", display: "flex", gap: "8px", justifyContent: "center" }}>
                    <button
                      onClick={() => openEditModal(user)}
                      style={{ padding: "8px 16px", background: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                    >
                      View / Edit
                    </button>
                    <button
                      onClick={() => handleResetPassword(user._id, user.fullName)}
                      style={{ color: "#007bff", textDecoration: "underline", background: "none", border: "none", cursor: "pointer" }}
                    >
                      Reset Password
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id, user.fullName)}
                      style={{ padding: "8px 16px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ));
              })()}
            </tbody>
          </table>

          {(() => {
            const filtered = users.filter((user) => {
              if (!userSearch.trim()) return true;
              const term = userSearch.toLowerCase();
              return (
                user.fullName?.toLowerCase().includes(term) ||
                user.email?.toLowerCase().includes(term) ||
                user.role?.toLowerCase().includes(term)
              );
            });
            const totalPages = Math.ceil(filtered.length / 10);
            if (totalPages <= 1) return null;
            return (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", marginTop: "20px" }}>
                <button
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  disabled={userPage === 1}
                  style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: userPage === 1 ? "default" : "pointer", opacity: userPage === 1 ? 0.5 : 1 }}
                >
                  Previous
                </button>
                <span style={{ fontSize: "14px" }}>Page {userPage} of {totalPages}</span>
                <button
                  onClick={() => setUserPage((p) => Math.min(totalPages, p + 1))}
                  disabled={userPage === totalPages}
                  style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: userPage === totalPages ? "default" : "pointer", opacity: userPage === totalPages ? 0.5 : 1 }}
                >
                  Next
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {/* System Logs Tab */}
      {activeTab === "logs" && (
        <div>
          <h2 style={{ marginBottom: "20px" }}>System Logs</h2>
          <div style={{ marginBottom: "25px", display: "flex", gap: "15px", flexWrap: "wrap", alignItems: "center" }}>
            <input type="text" placeholder="Search logs or actions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: "10px", width: "320px", borderRadius: "6px", border: "1px solid #ccc" }} />
            <div><label style={{ marginRight: "5px" }}>From: </label><input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} style={{ padding: "10px", borderRadius: "6px" }} /></div>
            <div><label style={{ marginRight: "5px" }}>To: </label><input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} style={{ padding: "10px", borderRadius: "6px" }} /></div>
            <button onClick={fetchAdminData} style={{ padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>Apply Filter</button>
          </div>
          <div className="logs-container">
            {logs.length === 0 ? (
              <p>No logs found matching your criteria.</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="log-item">
                  <strong>{log.action}</strong> — {log.details}
                  <br />
                  <small style={{ color: "#555" }}>
                    User: {log.user} | Performed By: {log.performedBy || "System"} | {new Date(log.timestamp).toLocaleString()}
                  </small>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* System Monitoring Tab */}
      {activeTab === "monitoring" && (
        <div>
          <h2 style={{ marginBottom: "20px" }}>System Monitoring & Health</h2>
          <div className="admin-grid">
            <div className="admin-card"><h3>Server Uptime</h3><p style={{ fontSize: "42px", fontWeight: "bold", color: "#28a745" }}>{monitoring?.uptime || "0h 0m"}</p></div>
            <div className="admin-card"><h3>Memory Usage</h3><p>{monitoring?.memory?.used} / {monitoring?.memory?.total}</p><p style={{ color: "#007bff" }}>{monitoring?.memory?.percentage} used</p></div>
            <div className="admin-card"><h3>System Status</h3><p style={{ fontSize: "32px", fontWeight: "bold", color: monitoring?.status === "Healthy" ? "#28a745" : "#dc3545" }}>{monitoring?.status || "Unknown"}</p></div>
            <div className="admin-card"><h3>Last Restart</h3><p>{monitoring?.lastRestart || "N/A"}</p></div>
          </div>
        </div>
      )}

      {/* Manage Connections Tab */}
      {activeTab === "connections" && (
        <div>
          <h2 style={{ marginBottom: "30px" }}>Manage Connections</h2>

          {/* Assign Form */}
          <div style={{ background: "#f8f9fa", padding: "25px", borderRadius: "8px", marginBottom: "40px" }}>
            <h3>Assign Senior to Caregiver</h3>
            <div style={{ display: "flex", gap: "15px", marginTop: "15px", alignItems: "end" }}>
              <div style={{ flex: 1 }}>
                <label>Senior</label>
                <select value={selectedSenior} onChange={(e) => setSelectedSenior(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "5px" }}>
                  <option value="">Select Senior</option>
                  {seniors.map(s => <option key={s._id} value={s._id}>{s.fullName} ({s.email})</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label>Caregiver</label>
                <select value={selectedCaregiver} onChange={(e) => setSelectedCaregiver(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "5px" }}>
                  <option value="">Select Caregiver</option>
                  {caregivers.map(c => <option key={c._id} value={c._id}>{c.fullName} ({c.email})</option>)}
                </select>
              </div>
              <button onClick={handleAssignSenior} style={{ padding: "10px 30px", background: "#28a745", color: "white", border: "none", borderRadius: "6px", height: "48px" }}>
                Assign
              </button>
            </div>
          </div>

          {/* Current Connections Table */}
          <h3>Current Connections</h3>

          <div style={{ marginBottom: "15px", marginTop: "15px" }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={connectionSearch}
              onChange={(e) => { setConnectionSearch(e.target.value); setConnectionPage(1); }}
              style={{ width: "100%", padding: "10px 14px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px", boxSizing: "border-box" }}
            />
          </div>

          {connections.length === 0 ? (
            <p>No active connections found.</p>
          ) : (
            <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Senior Name</th>
                  <th>Senior Email</th>
                  <th>Caregiver Name</th>
                  <th>Caregiver Email</th>
                  <th style={{ textAlign: "center" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const filtered = connections.filter((conn) => {
                    if (!connectionSearch.trim()) return true;
                    const term = connectionSearch.toLowerCase();
                    return (
                      conn.seniorName?.toLowerCase().includes(term) ||
                      conn.seniorEmail?.toLowerCase().includes(term) ||
                      conn.caregiverName?.toLowerCase().includes(term) ||
                      conn.caregiverEmail?.toLowerCase().includes(term)
                    );
                  });
                  const paginated = filtered.slice((connectionPage - 1) * 10, connectionPage * 10);
                  return paginated.map((conn, index) => (
                  <tr key={index}>
                    <td>{conn.seniorName}</td>
                    <td>{conn.seniorEmail}</td>
                    <td>{conn.caregiverName}</td>
                    <td>{conn.caregiverEmail}</td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        onClick={() => handleRemoveConnection(conn.seniorId, conn.caregiverId)}
                        style={{ padding: "8px 16px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                  ));
                })()}
              </tbody>
            </table>

            {(() => {
              const filtered = connections.filter((conn) => {
                if (!connectionSearch.trim()) return true;
                const term = connectionSearch.toLowerCase();
                return (
                  conn.seniorName?.toLowerCase().includes(term) ||
                  conn.seniorEmail?.toLowerCase().includes(term) ||
                  conn.caregiverName?.toLowerCase().includes(term) ||
                  conn.caregiverEmail?.toLowerCase().includes(term)
                );
              });
              const totalPages = Math.ceil(filtered.length / 10);
              if (totalPages <= 1) return null;
              return (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", marginTop: "20px" }}>
                  <button
                    onClick={() => setConnectionPage((p) => Math.max(1, p - 1))}
                    disabled={connectionPage === 1}
                    style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: connectionPage === 1 ? "default" : "pointer", opacity: connectionPage === 1 ? 0.5 : 1 }}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: "14px" }}>Page {connectionPage} of {totalPages}</span>
                  <button
                    onClick={() => setConnectionPage((p) => Math.min(totalPages, p + 1))}
                    disabled={connectionPage === totalPages}
                    style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: connectionPage === totalPages ? "default" : "pointer", opacity: connectionPage === totalPages ? 0.5 : 1 }}
                  >
                    Next
                  </button>
                </div>
              );
            })()}
            </>
          )}
        </div>
      )}

      {/* View / Edit User Profile Modal */}
      {editingUser && (
        <div className="admin-modal-overlay" onClick={closeEditModal}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Edit User Profile</h2>

            <label>Full Name</label>
            <input
              type="text"
              value={editForm.fullName}
              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
            />

            <label>Email</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />

            <label>Phone</label>
            <input
              type="text"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            />

            <label>Emergency Contact Name</label>
            <input
              type="text"
              value={editForm.emergencyContactName}
              onChange={(e) => setEditForm({ ...editForm, emergencyContactName: e.target.value })}
            />

            <label>Emergency Contact Phone</label>
            <input
              type="text"
              value={editForm.emergencyContactPhone}
              onChange={(e) => setEditForm({ ...editForm, emergencyContactPhone: e.target.value })}
            />

            <label>Role</label>
            <select
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
            >
              <option value="Senior">Senior</option>
              <option value="Caregiver">Caregiver</option>
              <option value="Admin">Admin</option>
            </select>

            <label>Status</label>
            <select
              value={editForm.isActive ? "active" : "inactive"}
              onChange={(e) => setEditForm({ ...editForm, isActive: e.target.value === "active" })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <div className="admin-modal-actions">
              <button className="admin-modal-save" onClick={handleSaveProfile}>Save Changes</button>
              <button className="admin-modal-cancel" onClick={closeEditModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Popup */}
      {popup.show && (
        <div className={`admin-popup ${popup.type}`}>
          <h3>{popup.title}</h3>
          <p>{popup.message}</p>
        </div>
      )}
    </div>
  );
}