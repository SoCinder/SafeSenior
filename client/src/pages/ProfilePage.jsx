import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    
    if (!storedUser) {
      navigate("/"); 
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch {
      
      localStorage.clear();
      navigate("/");
    }
  }, [navigate]);

  if (!user) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading user...</p>;
  }

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "80px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        fontFamily: "Arial",
      }}
    >
      <h2 style={{ textAlign: "center" }}>User Profile</h2>

      <p><strong>Name:</strong> {user.fullName}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/"); 
        }}
        style={{
          marginTop: "20px",
          width: "100%",
          padding: "10px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}
