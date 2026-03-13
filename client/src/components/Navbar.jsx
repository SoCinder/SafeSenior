import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

<<<<<<< HEAD
  
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
=======
  const user = JSON.parse(localStorage.getItem("user"));
>>>>>>> origin/main
  const role = user?.role;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
<<<<<<< HEAD
    navigate("/"); 
=======
    navigate("/");
>>>>>>> origin/main
  };

  return (
    <div className="navbar">
      <div className="navbar-title">SafeSenior</div>

      <div className="navbar-links">
        {role === "Senior" && (
          <>
<<<<<<< HEAD
            <Link to="/Senior" className="nav-link">Home</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/checkins" className="nav-link">Check-ins</Link>
            <Link to="/alerts" className="nav-link">Alerts</Link>
=======
            <Link to="/Senior" className="nav-link">
              Home
            </Link>
            <Link to="/medications" className="nav-link">
              Medications
            </Link>
            <Link to="/checkins" className="nav-link">
              Check-ins
            </Link>
            <Link to="/alerts" className="nav-link">
              Alerts
            </Link>
>>>>>>> origin/main
          </>
        )}

        {role === "Caregiver" && (
          <>
<<<<<<< HEAD
            <Link to="/Caregiver" className="nav-link">Home</Link>
            <Link to="/medications" className="nav-link">Medications</Link>
            <Link to="/checkins" className="nav-link">Check-ins</Link>
            <Link to="/alerts" className="nav-link">Alerts</Link>
=======
            <Link to="/Caregiver" className="nav-link">
              Home
            </Link>
            <Link to="/medications" className="nav-link">
              Medications
            </Link>
            <Link to="/checkins" className="nav-link">
              Check-ins
            </Link>
            <Link to="/alerts" className="nav-link">
              Alerts
            </Link>
>>>>>>> origin/main
          </>
        )}

        {role === "Admin" && (
<<<<<<< HEAD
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

=======
          <Link to="/Admin" className="nav-link">
            Home
          </Link>
        )}

>>>>>>> origin/main
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>
    </div>
  );
}

<<<<<<< HEAD
export default Navbar;
=======
export default Navbar;
>>>>>>> origin/main
