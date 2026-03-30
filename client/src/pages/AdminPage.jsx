// src/pages/AdminPage.jsx
import { useEffect, useState } from "react";
import "./AdminPage.css";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [monitoring, setMonitoring] = useState(null);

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

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const showPopup = (title, message, type = "success") => {
    setPopup({ show: true, title, message, type });
    setTimeout(() => {
      setPopup({ show: false, title: "", message: "", type: "success" });
    }, 4000);
  };

  // Fetch data when tab changes or filters applied
  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };

      // Build query for logs
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      const queryString = params.toString() ? `?${params.toString()}` : "";

      const requests = [
        fetch("http://localhost:5000/api/admin/stats", { headers }),
        fetch("http://localhost:5000/api/admin/users", { headers }),
        fetch(`http://localhost:5000/api/admin/logs${queryString}`, { headers })
      ];

      // Add monitoring request only when on monitoring tab
      if (activeTab === "monitoring") {
        requests.push(fetch("http://localhost:5000/api/admin/monitoring", { headers }));
      }

      const responses = await Promise.all(requests);
      const data = await Promise.all(responses.map(res => res.json()));

      setStats(data[0].stats || {});
      setUsers(data[1].users || []);
      setLogs(data[2].logs || []);

      if (activeTab === "monitoring" && data[3]) {
        setMonitoring(data[3].health || null);
      }
    } catch (error) {
      console.error("=== ADMIN FETCH ERROR ===", error);
      showPopup("Error", "Failed to load admin dashboard. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId, updates) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        showPopup("Success", "User updated successfully!", "success");
        fetchAdminData();
      } else {
        const data = await res.json();
        showPopup("Error", data.message || "Failed to update user", "error");
      }
    } catch (error) {
      showPopup("Error", "Failed to update user. Check your connection.", "error");
    }
  };

  const handleResetPassword = async (userId, fullName) => {
    if (!window.confirm(`Reset password for ${fullName}?`)) return;

    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/reset-password`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (res.ok) {
        showPopup(
          "Password Reset Successful",
          `Temporary Password for ${fullName}:\n\n${data.tempPassword}\n\nPlease copy this password and share it with the user.`,
          "success"
        );
      } else {
        showPopup("Error", data.message || "Failed to reset password", "error");
      }
    } catch (error) {
      showPopup("Error", "Network error. Please try again.", "error");
    }
  };

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading Admin Dashboard...</div>;
  }

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {currentUser.fullName || "Administrator"}</p>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          onClick={() => setActiveTab("overview")}
          className={`admin-tab ${activeTab === "overview" ? "active" : ""}`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`admin-tab ${activeTab === "users" ? "active" : ""}`}
        >
          User Management
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`admin-tab ${activeTab === "logs" ? "active" : ""}`}
        >
          System Logs
        </button>
        <button
          onClick={() => setActiveTab("monitoring")}
          className={`admin-tab ${activeTab === "monitoring" ? "active" : ""}`}
        >
          System Monitoring
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="admin-grid">
          <div className="admin-card">
            <h3>Total Users</h3>
            <p>{stats.totalUsers || 0}</p>
          </div>
          <div className="admin-card">
            <h3>Seniors</h3>
            <p>{stats.totalSeniors || 0}</p>
          </div>
          <div className="admin-card">
            <h3>Caregivers</h3>
            <p>{stats.totalCaregivers || 0}</p>
          </div>
          <div className="admin-card">
            <h3>Admins</h3>
            <p>{stats.totalAdmins || 0}</p>
          </div>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === "users" && (
        <div>
          <h2 style={{ marginBottom: "20px" }}>User Management</h2>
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
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(e) => handleUpdateUser(user._id, { role: e.target.value })}
                    >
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
                  <td style={{ textAlign: "center" }}>
                    <button
                      onClick={() => handleResetPassword(user._id, user.fullName)}
                      style={{ color: "#007bff", textDecoration: "underline", background: "none", border: "none" }}
                    >
                      Reset Password
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* System Logs Tab */}
      {activeTab === "logs" && (
        <div>
          <h2 style={{ marginBottom: "20px" }}>System Logs</h2>

          {/* Filters */}
          <div style={{
            marginBottom: "25px",
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            alignItems: "center"
          }}>
            <input
              type="text"
              placeholder="Search logs or actions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: "10px", width: "320px", borderRadius: "6px", border: "1px solid #ccc" }}
            />

            <div>
              <label style={{ marginRight: "5px" }}>From: </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                style={{ padding: "10px", borderRadius: "6px" }}
              />
            </div>

            <div>
              <label style={{ marginRight: "5px" }}>To: </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                style={{ padding: "10px", borderRadius: "6px" }}
              />
            </div>

            <button
              onClick={fetchAdminData}
              style={{
                padding: "10px 20px",
                background: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              Apply Filter
            </button>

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
                    User: {log.user} | 
                    Performed By: {log.performedBy || "System"} | 
                    {new Date(log.timestamp).toLocaleString()}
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
            <div className="admin-card">
              <h3>Server Uptime</h3>
              <p style={{ fontSize: "42px", fontWeight: "bold", color: "#28a745" }}>
                {monitoring?.uptime || "0h 0m"}
              </p>
            </div>

            <div className="admin-card">
              <h3>Memory Usage</h3>
              <p>
                {monitoring?.memory?.used} / {monitoring?.memory?.total}
              </p>
              <p style={{ color: "#007bff" }}>
                {monitoring?.memory?.percentage} used
              </p>
            </div>

            <div className="admin-card">
              <h3>System Status</h3>
              <p style={{
                fontSize: "32px",
                fontWeight: "bold",
                color: monitoring?.status === "Healthy" ? "#28a745" : "#dc3545"
              }}>
                {monitoring?.status || "Unknown"}
              </p>
            </div>

            <div className="admin-card">
              <h3>Last Restart</h3>
              <p>{monitoring?.lastRestart || "N/A"}</p>
            </div>

            <div className="admin-card">
              <h3>Node Version</h3>
              <p>{monitoring?.nodeVersion || "N/A"}</p>
            </div>

            <div className="admin-card">
              <h3>Platform</h3>
              <p>{monitoring?.platform || "N/A"}</p>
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