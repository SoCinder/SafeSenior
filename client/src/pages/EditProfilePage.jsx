import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import API_BASE_URL from "../config";
import { useAuth } from "../context/AuthContext";

export default function EditProfilePage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({});
  const [picturePreview, setPicturePreview] = useState(null);
  const [pictureFile, setPictureFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const { user: authUser, token, updateUser, refreshAvatar } = useAuth();

  useEffect(() => {
    const fetchUser = async () => {
      if (!authUser) {
        navigate("/");
        return;
      }

      try {
        const { ok, data } = await api(`/api/users/${authUser.id}`);
        if (!ok) { navigate("/"); return; }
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

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPictureFile(file);
    setPicturePreview(URL.createObjectURL(file));
  };

  const uploadPicture = async () => {
    if (!pictureFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("profilePicture", pictureFile);

      const res = await fetch(`${API_BASE_URL}/api/users/${user._id}/profile-picture`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      setPictureFile(null);
      refreshAvatar();
    } catch (error) {
      console.error(error);
      alert("Failed to upload picture");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Upload picture first if one was selected
      if (pictureFile) await uploadPicture();

      const { ok, data } = await api(`/api/users/${user._id}`, {
        method: "PUT",
        body: form,
      });

      if (!ok) throw new Error("Update failed");

      const updatedUser = data;

      // update context + persistent storage
      updateUser({
        id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        role: updatedUser.role,
      });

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
        {/* Profile Picture Upload */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "96px", height: "96px", borderRadius: "50%", margin: "0 auto 12px",
            overflow: "hidden", background: "#e8eaf6", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>
            {picturePreview ? (
              <img src={picturePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : user.profilePicture ? (
              <img src={`${API_BASE_URL}/api/users/${user._id}/profile-picture?t=${Date.now()}`} alt="Profile"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            ) : (
              <span style={{ fontSize: "36px", fontWeight: "600", color: "#3949ab" }}>
                {user.fullName?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <label style={{
            display: "inline-block", padding: "6px 16px", fontSize: "13px",
            background: "#e8eaf6", color: "#3949ab", borderRadius: "6px",
            cursor: "pointer", fontWeight: "500",
          }}>
            {uploading ? "Uploading..." : "Choose Photo"}
            <input type="file" accept="image/*" onChange={handlePictureChange}
              style={{ display: "none" }} disabled={uploading} />
          </label>
          {pictureFile && (
            <p style={{ fontSize: "12px", color: "#666", marginTop: "6px" }}>
              Selected: {pictureFile.name}
            </p>
          )}
        </div>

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