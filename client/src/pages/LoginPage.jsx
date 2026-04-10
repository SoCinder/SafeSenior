import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    useEffect(() => {
      // If navigated from register, autofill credentials
      if (location?.state) {
        const { email: e, password: p } = location.state;
        if (e) setEmail(e);
        if (p) setPassword(p);
      }
    }, [location]);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const { ok, status, data } = await api("/api/auth/login", {
                method: "POST",
                body: { email, password },
            });

            if (!ok) {
                if (status === 403) {
                    navigate("/account-inactive");
                    return;
                }
                setMessage(data?.message || "Login failed");
                return;
            }

            // persist auth via AuthContext
            login(data.user, data.token);

            setMessage("Login successful");
            navigate("/");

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