import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout, avatarKey } = useAuth();
  const role = user?.role;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="navbar">
      <Link to="/" className="navbar-title">
        <img src="/Red_Cross_Symbol.png" alt="" style={{ height: "28px", marginRight: "8px", verticalAlign: "middle", background: "white", borderRadius: "50%", padding: "3px" }} />
        SafeSenior
      </Link>

      <div className="navbar-links">
        {user && <Link to="/" className="nav-link">Home</Link>}

        {role === "Senior" && (
          <>
            <Link to="/Senior" className="nav-link">Senior Dashboard</Link>
            <Link to="/link-users" className="nav-link">Connect</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/checkins" className="nav-link">Check-ins</Link>
            <Link to="/sos" className="nav-link">SOS</Link>
          </>
        )}

        {role === "Caregiver" && (
          <>
            <Link to="/Caregiver" className="nav-link">Caregiver Dashboard</Link>
            <Link to="/link-users" className="nav-link">Connect</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/alerts" className="nav-link">Alerts</Link>
          </>
        )}

        {role === "Admin" && (
          <Link to="/Admin" className="nav-link">Admin Dashboard</Link>
        )}

        {user && (
          <Link to="/profile" className="nav-link">Profile</Link>
        )}

        {user && (
          <span className="nav-user">
            <img
              src={`${API_BASE_URL}/api/users/${user.id}/profile-picture?v=${avatarKey}`}
              alt=""
              className="nav-avatar"
              onError={(e) => { e.target.style.display = "none"; }}
            />
            {user.fullName}
          </span>
        )}

        {user && (
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        )}
      </div>
    </div>
  );
}

export default Navbar;
