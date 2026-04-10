import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (!storedUser) {
        navigate("/");
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        const res = await fetch(`${API_BASE_URL}/api/users/${parsedUser.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setUser(data);
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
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
          justifyContent: "center", fontSize: "20px", fontWeight: "600", color: "#3949ab"
        }}>
          {user.fullName?.charAt(0).toUpperCase()}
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
        onClick={handleLogout}
        style={{ width: "100%", padding: "10px", cursor: "pointer",
          background: "#fff", color: "#d32f2f", border: "1px solid #d32f2f", borderRadius: "6px", fontSize: "15px" }}
      >
        Logout
      </button>
    </div>
  );
}