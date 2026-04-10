import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config";

export default function LandingPage() {
  const { user } = useAuth();
  const role = user?.role;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "80vh",
      fontFamily: "Arial",
      padding: "40px",
    }}>
      <div style={{ maxWidth: 800, textAlign: "center" }}>
        <h1>SafeSenior</h1>

        {user && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginBottom: "12px" }}>
            <img
              src={`${API_BASE_URL}/api/users/${user.id}/profile-picture`}
              alt=""
              style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", border: "2px solid #e0e0e0" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </div>
        )}

        <p style={{ fontSize: 18, color: "#444" }}>
          Manage medication reminders, check-ins, and caregiver connections
          safely and simply.{" "}
          {user
            ? `Welcome back, ${user.fullName}!`
            : "Sign up to get started or log in to your account."}
        </p>

        <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          {!user && (
            <>
              <Link to="/login">
                <button style={{ padding: "10px 18px" }}>Log in</button>
              </Link>
              <Link to="/register">
                <button style={{ padding: "10px 18px" }}>Create account</button>
              </Link>
            </>
          )}

          {role === "Senior" && (
            <>
              <Link to="/Senior"><button style={{ padding: "10px 18px" }}>Senior Dashboard</button></Link>
              <Link to="/medications"><button style={{ padding: "10px 18px" }}>Medications</button></Link>
              <Link to="/checkins"><button style={{ padding: "10px 18px" }}>Check-ins</button></Link>
              <Link to="/sos"><button style={{ padding: "10px 18px" }}>SOS</button></Link>
            </>
          )}

          {role === "Caregiver" && (
            <>
              <Link to="/Caregiver"><button style={{ padding: "10px 18px" }}>Caregiver Dashboard</button></Link>
              <Link to="/medications"><button style={{ padding: "10px 18px" }}>Medications</button></Link>
              <Link to="/alerts"><button style={{ padding: "10px 18px" }}>Alerts</button></Link>
            </>
          )}

          {role === "Admin" && (
            <Link to="/Admin"><button style={{ padding: "10px 18px" }}>Admin Dashboard</button></Link>
          )}

          {user && (
            <Link to="/profile"><button style={{ padding: "10px 18px" }}>Profile</button></Link>
          )}
        </div>

        <div style={{ marginTop: 28, color: "#666" }}>
          <strong>Features:</strong>
          <ul style={{ textAlign: "left", display: "inline-block", marginTop: 8 }}>
            <li>Medication scheduling and reminders</li>
            <li>Caregiver–senior connections with permissions</li>
            <li>Alerts and check-ins</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
