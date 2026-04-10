import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    try {
      const { ok, data } = await api("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });

      if (ok) {
        setMessage(data.message || "Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(data.message || "Failed to change password");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
  };

  const inputStyle = {
    width: "100%", padding: "10px", fontSize: "14px",
    border: "1px solid #ccc", borderRadius: "6px", boxSizing: "border-box",
  };

  return (
    <div style={{ maxWidth: "420px", margin: "60px auto", padding: "0 16px", fontFamily: "Arial" }}>
      <h2 style={{ marginBottom: "24px" }}>Change Password</h2>

      {message && (
        <div style={{ background: "#e8f5e9", color: "#2e7d32", padding: "10px 14px",
          borderRadius: "6px", marginBottom: "16px", fontSize: "14px" }}>
          {message}
        </div>
      )}

      {error && (
        <div style={{ background: "#ffebee", color: "#c62828", padding: "10px 14px",
          borderRadius: "6px", marginBottom: "16px", fontSize: "14px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "14px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", color: "#555" }}>
            Current Password
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "14px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", color: "#555" }}>
            New Password
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", color: "#555" }}>
            Confirm New Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          style={{ width: "100%", padding: "10px", cursor: "pointer",
            background: "#3949ab", color: "#fff", border: "none", borderRadius: "6px", fontSize: "15px",
            marginBottom: "8px" }}
        >
          Change Password
        </button>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          style={{ width: "100%", padding: "10px", cursor: "pointer",
            background: "#fff", color: "#555", border: "1px solid #ccc", borderRadius: "6px", fontSize: "15px" }}
        >
          Back to Profile
        </button>
      </form>
    </div>
  );
}
