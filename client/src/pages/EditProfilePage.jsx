import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function EditProfilePage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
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
        setForm({
          fullName:             data.fullName || "",
          email:                data.email || "",
          phone:                data.phone || "",
          emergencyContactName: data.emergencyContactName || "",
          emergencyContactPhone: data.emergencyContactPhone || "",
        });
      } catch (error) {
        console.error(error);
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/users/${user._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Update failed");

      const updatedUser = await res.json();

      localStorage.setItem("user", JSON.stringify({
        id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        role: updatedUser.role,
      }));

      navigate("/profile");
    } catch (error) {
      console.error(error);
      alert("Failed to update profile");
    }
  };

  if (!user) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading...</p>;
  }

  const fields = [
    { label: "Full Name",               name: "fullName",             type: "text" },
    { label: "Email",                   name: "email",                type: "email" },
    { label: "Phone",                   name: "phone",                type: "tel" },
    { label: "Emergency Contact Name",  name: "emergencyContactName", type: "text" },
    { label: "Emergency Contact Phone", name: "emergencyContactPhone", type: "tel" },
  ];

  return (
    <div style={{ maxWidth: "480px", margin: "60px auto", padding: "0 16px", fontFamily: "Arial" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
        <button onClick={() => navigate("/profile")}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", padding: "4px" }}>
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: "20px" }}>Edit Profile</h2>
      </div>

      <div style={{ border: "1px solid #e0e0e0", borderRadius: "8px", padding: "20px", marginBottom: "16px" }}>
        {fields.map((field) => (
          <div key={field.name} style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", color: "#888", marginBottom: "4px" }}>
              {field.label}
            </label>
            <input
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px 10px", border: "1px solid #ddd",
                borderRadius: "6px", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>
        ))}

        <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#888" }}>
          <strong>Role:</strong> {user.role} &nbsp;·&nbsp;
          <strong>Status:</strong> {user.isActive ? "Active" : "Inactive"}
        </p>
      </div>

      <button
        onClick={handleSave}
        style={{ width: "100%", padding: "10px", marginBottom: "8px", cursor: "pointer",
          background: "#3949ab", color: "#fff", border: "none", borderRadius: "6px", fontSize: "15px" }}
      >
        Save Changes
      </button>

      <button
        onClick={() => navigate("/profile")}
        style={{ width: "100%", padding: "10px", cursor: "pointer",
          background: "#fff", color: "#555", border: "1px solid #ccc", borderRadius: "6px", fontSize: "15px" }}
      >
        Cancel
      </button>
    </div>
  );
}