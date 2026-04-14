import { Link } from "react-router-dom";

export default function AccountInactivePage() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
        fontFamily: "Arial, sans-serif",
        padding: "40px",
      }}
    >
      <div style={{ maxWidth: 500, textAlign: "center" }}>
        <h1 style={{ color: "#dc3545", marginBottom: "16px" }}>Account Deactivated</h1>
        <p style={{ fontSize: 18, color: "#444", marginBottom: "24px" }}>
          Your account has been deactivated by an administrator.
          You no longer have access to the system.
        </p>
        <p style={{ color: "#666" }}>
          If you believe this is a mistake, please contact your administrator.
        </p>
        <Link to="/login">
          <button
            style={{
              marginTop: "24px",
              padding: "10px 24px",
              fontSize: "16px",
              borderRadius: "6px",
              border: "none",
              background: "#007bff",
              color: "white",
              cursor: "pointer",
            }}
          >
            Back to Login
          </button>
        </Link>
      </div>
    </div>
  );
}
