import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage(data.message || "Login failed");
                return;
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            setMessage("Login successful");

            console.log("User:", data.user);
            console.log("Token:", data.token);

            if (data.user.role === "Senior") {
              navigate("/Senior");
            } else if (data.user.role === "Caregiver"){
              navigate("/Caregiver");
            } else if (data.user.role === "Admin"){
              navigate("/Admin");
            }

        } catch (error) {
            console.error(error);
            setMessage("Server error");
        }
    };

    return (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
      width: "100%",
      minHeight: "100vh",
      paddingTop: "80px",
      fontFamily: "Arial",
    }}
  >
    <div
      style={{
        width: "350px",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        backgroundColor: "#fff",
        margin: "0 auto"
      }}
    >
      <h2 style={{ textAlign: "center" }}>SafeSenior Login</h2>

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "10px" }}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "10px",
          }}
        >
          Login
        </button>
      </form>

      {message && (
  <p style={{ marginTop: "15px", color: "red", textAlign: "center" }}>
    {message}
  </p>
)}

<p style={{ marginTop: "20px", textAlign: "center" }}>
    Don't have an account?{" "}
  <Link to="/register" style={{ color: "#0077cc", textDecoration: "none" }}>
    Register here
  </Link>
</p>
    </div>
  </div>
);
}