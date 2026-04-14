import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");
    const [emailError, setEmailError] = useState(false);
    const [passwordError, setPasswordError] = useState(false);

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

    const clearErrors = () => {
      setMessage("");
      setMessageType("error");
      setEmailError(false);
      setPasswordError(false);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setEmailError(false);
        setPasswordError(false);

        if (!email.trim()) {
            setEmailError(true);
            setMessage("Please enter your email address");
            return;
        }

        if (!password) {
            setPasswordError(true);
            setMessage("Please enter your password");
            return;
        }

        try {
            const { ok, status, data } = await api("/api/auth/login", {
                method: "POST",
                body: { email: email.trim(), password },
            });

            if (!ok) {
                if (status === 403) {
                    navigate("/account-inactive");
                    return;
                }
                const msg = data?.message || "Login failed";
                if (msg.toLowerCase().includes("invalid credentials")) {
                    setEmailError(true);
                    setPasswordError(true);
                    setMessage("Incorrect email or password. Please try again.");
                } else {
                    setMessage(msg);
                }
                return;
            }

            // persist auth via AuthContext
            login(data.user, data.token);
            navigate("/");

        } catch (error) {
            console.error(error);
            setMessage("Unable to connect to the server. Please try again later.");
        }
    };

    const inputStyle = (hasError) => ({
        width: "100%",
        padding: "8px",
        border: hasError ? "2px solid #e74c3c" : "1px solid #ccc",
        borderRadius: "4px",
        outline: "none",
    });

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
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        <img src="/Red_Cross_Symbol.png" alt="SafeSenior" style={{ height: "60px" }} />
      </div>
      <h2 style={{ textAlign: "center" }}>SafeSenior Login</h2>

      {message && (
        <div style={{
          marginBottom: "15px",
          padding: "10px",
          borderRadius: "4px",
          textAlign: "center",
          fontSize: "14px",
          backgroundColor: messageType === "success" ? "#e8f5e9" : "#fdecea",
          color: messageType === "success" ? "#2e7d32" : "#c62828",
          border: `1px solid ${messageType === "success" ? "#a5d6a7" : "#ef9a9a"}`,
        }}>
          {message}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: "10px" }}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setEmailError(false); }}
            required
            style={inputStyle(emailError)}
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setPasswordError(false); }}
            required
            style={inputStyle(passwordError)}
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

<p style={{ marginTop: "10px", textAlign: "center" }}>
  <Link to="/forgot-password" style={{ color: "#0077cc", textDecoration: "underline", fontSize: "14px" }}>
    Forgot Password?
  </Link>
</p>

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