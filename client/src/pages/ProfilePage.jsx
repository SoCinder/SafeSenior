import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import API_BASE_URL from "../config";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { user: authUser, token, logout } = useAuth();

  useEffect(() => {
    const fetchUser = async () => {
      if (!authUser) {
        navigate("/");
        return;
      }

      try {
        const { ok, data } = await api(`/api/users/${authUser.id}`);
        if (ok) {
          setUser(data);
        } else {
          navigate("/");
        }
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (!user) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading user...</p>;
  }

  const fields = [
    { label: "Full Name",                value: user.fullName },
    { label: "Email",                    value: user.email },
    { label: "Phone",                    value: user.phone || "—" },
    { label: "Emergency Contact Name",   value: user.emergencyContactName || "—" },
    { label: "Emergency Contact Phone",  value: user.emergencyContactPhone || "—" },
    { label: "Role",                     value: user.role },
    { label: "Account Status",           value: user.isActive ? "Active" : "Inactive" },
    { label: "Member Since",             value: new Date(user.createdAt).toLocaleDateString() },
    { label: "Last Updated",             value: new Date(user.updatedAt).toLocaleDateString() },
  ];

  return (
    <div style={{ maxWidth: "480px", margin: "60px auto", padding: "0 16px", fontFamily: "Arial" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
        <div style={{
          width: "56px", height: "56px", borderRadius: "50%",
          background: "#e8eaf6", display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: "20px", fontWeight: "600", color: "#3949ab",
          overflow: "hidden",
        }}>
          {user.profilePicture ? (
            <img
              src={`${API_BASE_URL}/api/users/${user._id}/profile-picture?t=${Date.now()}`}
              alt="Profile"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => { e.target.style.display = "none"; e.target.nextSibling && (e.target.nextSibling.style.display = ""); }}
            />
          ) : null}
          <span style={{ display: user.profilePicture ? "none" : "" }}>
            {user.fullName?.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: "20px" }}>{user.fullName}</h2>
          <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>{user.role}</p>
        </div>
      </div>

      <div style={{ border: "1px solid #e0e0e0", borderRadius: "8px", overflow: "hidden", marginBottom: "16px" }}>
        {fields.map((field, i) => (
          <div key={field.label} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "12px 16px",
            borderBottom: i < fields.length - 1 ? "1px solid #f0f0f0" : "none",
            background: i % 2 === 0 ? "#fff" : "#fafafa"
          }}>
            <span style={{ fontSize: "13px", color: "#888", minWidth: "160px" }}>{field.label}</span>
            <span style={{ fontSize: "14px", color: "#222", textAlign: "right" }}>{field.value}</span>
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate("/profile/edit")}
        style={{ width: "100%", padding: "10px", marginBottom: "8px", cursor: "pointer",
          background: "#3949ab", color: "#fff", border: "none", borderRadius: "6px", fontSize: "15px" }}
      >
        Edit Profile
      </button>

      <button
        onClick={() => navigate("/profile/change-password")}
        style={{ width: "100%", padding: "10px", marginBottom: "8px", cursor: "pointer",
          background: "#fff", color: "#3949ab", border: "1px solid #3949ab", borderRadius: "6px", fontSize: "15px" }}
      >
        Change Password
      </button>

      <button
        onClick={handleLogout}
        style={{ width: "100%", padding: "10px", cursor: "pointer",
          background: "#fff", color: "#d32f2f", border: "1px solid #d32f2f", borderRadius: "6px", fontSize: "15px" }}
      >
        Logout
      </button>
    </div>
  );
}