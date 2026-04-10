export default function SystemLogsTab({ logs, searchTerm, setSearchTerm, fromDate, setFromDate, toDate, setToDate, onApplyFilter }) {
  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>System Logs</h2>
      <div style={{ marginBottom: "25px", display: "flex", gap: "15px", flexWrap: "wrap", alignItems: "center" }}>
        <input type="text" placeholder="Search logs or actions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: "10px", width: "320px", borderRadius: "6px", border: "1px solid #ccc" }} />
        <div><label style={{ marginRight: "5px" }}>From: </label><input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} style={{ padding: "10px", borderRadius: "6px" }} /></div>
        <div><label style={{ marginRight: "5px" }}>To: </label><input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} style={{ padding: "10px", borderRadius: "6px" }} /></div>
        <button onClick={onApplyFilter} style={{ padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>Apply Filter</button>
      </div>
      <div className="logs-container">
        {logs.length === 0 ? (
          <p>No logs found matching your criteria.</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="log-item">
              <strong>{log.action}</strong> — {log.details}
              <br />
              <small style={{ color: "#555" }}>
                User: {log.user} | Performed By: {log.performedBy || "System"} | {new Date(log.timestamp).toLocaleString()}
              </small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
