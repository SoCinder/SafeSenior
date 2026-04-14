import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [tempPassword, setTempPassword] = useState("");

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setMessage("");
        setTempPassword("");

        try {
            const { ok, data } = await api("/api/auth/forgot-password", {
                method: "POST",
                body: { email },
            });

            if (!ok) {
                setMessage(data?.message || "Failed to reset password");
                return;
            }

            setTempPassword(data.tempPassword);
            setMessage("Password has been reset successfully!");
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
                    margin: "0 auto",
                }}
            >
                <h2 style={{ textAlign: "center" }}>Reset Password</h2>
                <p style={{ textAlign: "center", color: "#666", fontSize: "14px", marginBottom: "20px" }}>
                    Enter your email address and we'll reset your password.
                </p>

                <form onSubmit={handleForgotPassword}>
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
                    <button
                        type="submit"
                        style={{ width: "100%", padding: "10px", marginTop: "10px" }}
                    >
                        Reset Password
                    </button>
                </form>

                {message && (
                    <p style={{ marginTop: "15px", textAlign: "center", color: tempPassword ? "green" : "red", fontSize: "14px" }}>
                        {message}
                    </p>
                )}

                {tempPassword && (
                    <div style={{ marginTop: "10px", padding: "10px", backgroundColor: "#e8f5e9", borderRadius: "4px", textAlign: "center" }}>
                        <p style={{ margin: "0 0 5px 0", fontWeight: "bold", fontSize: "14px" }}>Your new temporary password:</p>
                        <code style={{ fontSize: "16px", letterSpacing: "1px", userSelect: "all" }}>{tempPassword}</code>
                        <p style={{ margin: "5px 0 0 0", fontSize: "12px", color: "#666" }}>Please copy this and use it to log in.</p>
                    </div>
                )}

                <p style={{ marginTop: "20px", textAlign: "center" }}>
                    <Link to="/login" style={{ color: "#0077cc", textDecoration: "none" }}>
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
