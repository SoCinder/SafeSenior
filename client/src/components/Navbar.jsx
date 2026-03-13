import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const role = user?.role;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/"); 
  };

  return (
    <div className="navbar">
      <div className="navbar-title">SafeSenior</div>

      <div className="navbar-links">
        {role === "Senior" && (
          <>
            <Link to="/Senior" className="nav-link">Home</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/checkins" className="nav-link">Check-ins</Link>
            <Link to="/alerts" className="nav-link">Alerts</Link>
          </>
        )}

        {role === "Caregiver" && (
          <>
            <Link to="/Caregiver" className="nav-link">Home</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/checkins" className="nav-link">Check-ins</Link>
            <Link to="/alerts" className="nav-link">Alerts</Link>
          </>
        )}

        {role === "Admin" && (
          <Link to="/Admin" className="nav-link">Home</Link>
        )}

        
        {user && (
          <Link to="/profile" className="nav-link">
            Profile
          </Link>
        )}

        
        {user && (
          <span className="nav-user">
            {user.fullName}
          </span>
        )}

        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;
