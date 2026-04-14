import { useState } from "react";
import UserAvatar from "../../components/UserAvatar";

export default function UserManagementTab({
  users,
  showPopup,
  onUpdateUser,
  onDeleteUser,
  onResetPassword,
  onCreateAdmin,
  onOpenEditModal,
}) {
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ fullName: "", email: "", password: "" });

  const handleCreateAdmin = async () => {
    if (!newAdmin.fullName || !newAdmin.email || !newAdmin.password) {
      showPopup("Error", "Please fill in all fields.", "error");
      return;
    }
    if (newAdmin.password.length < 6) {
      showPopup("Error", "Password must be at least 6 characters.", "error");
      return;
    }

    const success = await onCreateAdmin(newAdmin);
    if (success) {
      setNewAdmin({ fullName: "", email: "", password: "" });
      setShowCreateAdmin(false);
    }
  };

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

  return (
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
          {paginated.map((user) => (
            <tr key={user._id}>
              <td style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <UserAvatar userId={user._id} fullName={user.fullName} size={28} />
                {user.fullName}
              </td>
              <td>{user.email}</td>
              <td>
                <select value={user.role} onChange={(e) => onUpdateUser(user._id, { role: e.target.value })}>
                  <option value="Senior">Senior</option>
                  <option value="Caregiver">Caregiver</option>
                  <option value="Admin">Admin</option>
                </select>
              </td>
              <td>
                <button
                  onClick={() => onUpdateUser(user._id, { isActive: !user.isActive })}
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
                  onClick={() => onOpenEditModal(user)}
                  style={{ padding: "8px 16px", background: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                >
                  View / Edit
                </button>
                <button
                  onClick={() => onResetPassword(user._id, user.fullName)}
                  style={{ color: "#007bff", textDecoration: "underline", background: "none", border: "none", cursor: "pointer" }}
                >
                  Reset Password
                </button>
                <button
                  onClick={() => onDeleteUser(user._id, user.fullName)}
                  style={{ padding: "8px 16px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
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
      )}
    </div>
  );
}
