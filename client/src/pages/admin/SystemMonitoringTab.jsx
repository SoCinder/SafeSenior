export default function SystemMonitoringTab({ monitoring }) {
  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>System Monitoring & Health</h2>
      <div className="admin-grid">
        <div className="admin-card"><h3>Server Uptime</h3><p style={{ fontSize: "42px", fontWeight: "bold", color: "#28a745" }}>{monitoring?.uptime || "0h 0m"}</p></div>
        <div className="admin-card"><h3>Memory Usage</h3><p>{monitoring?.memory?.used} / {monitoring?.memory?.total}</p><p style={{ color: "#007bff" }}>{monitoring?.memory?.percentage} used</p></div>
        <div className="admin-card"><h3>System Status</h3><p style={{ fontSize: "32px", fontWeight: "bold", color: monitoring?.status === "Healthy" ? "#28a745" : "#dc3545" }}>{monitoring?.status || "Unknown"}</p></div>
        <div className="admin-card"><h3>Last Restart</h3><p>{monitoring?.lastRestart || "N/A"}</p></div>
      </div>
    </div>
  );
}
