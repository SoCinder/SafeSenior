import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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

        const res = await fetch(
          `http://localhost:5000/api/users/${parsedUser.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();
        setUser(data);

      } catch (error) {
        console.error(error);
        navigate("/");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/users/${user._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(user),
        }
      );

      const updatedUser = await res.json();

      setUser(updatedUser);

      localStorage.setItem(
        "user",
        JSON.stringify({
          id: updatedUser._id,
          fullName: updatedUser.fullName,
          email: updatedUser.email,
          role: updatedUser.role
        })
      );

      alert("Profile updated successfully");

    } catch (error) {
      console.error(error);
      alert("Failed to update profile");
    }
  };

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

      <label>Name</label>
      <input
        name="fullName"
        value={user.fullName || ""}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <label>Email</label>
      <input
        name="email"
        value={user.email || ""}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <label>Phone</label>
      <input
        name="phone"
        value={user.phone || ""}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <label>Emergency Contact Name</label>
      <input
        name="emergencyContactName"
        value={user.emergencyContactName || ""}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <label>Emergency Contact Phone</label>
      <input
        name="emergencyContactPhone"
        value={user.emergencyContactPhone || ""}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <p><strong>Role:</strong> {user.role}</p>

      <button
        onClick={handleSave}
        style={{
          marginTop: "10px",
          width: "100%",
          padding: "10px",
          cursor: "pointer",
        }}
      >
        Save Changes
      </button>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/");
        }}
        style={{
          marginTop: "10px",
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