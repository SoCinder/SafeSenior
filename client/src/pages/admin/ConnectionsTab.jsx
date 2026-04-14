import { useState } from "react";

export default function ConnectionsTab({
  seniors,
  caregivers,
  connections,
  onAssignSenior,
  onRemoveConnection,
}) {
  const [selectedSenior, setSelectedSenior] = useState("");
  const [selectedCaregiver, setSelectedCaregiver] = useState("");
  const [connectionSearch, setConnectionSearch] = useState("");
  const [connectionPage, setConnectionPage] = useState(1);

  const handleAssign = async () => {
    const success = await onAssignSenior(selectedSenior, selectedCaregiver);
    if (success) {
      setSelectedSenior("");
      setSelectedCaregiver("");
    }
  };

  const filtered = connections.filter((conn) => {
    if (!connectionSearch.trim()) return true;
    const term = connectionSearch.toLowerCase();
    return (
      conn.seniorName?.toLowerCase().includes(term) ||
      conn.seniorEmail?.toLowerCase().includes(term) ||
      conn.caregiverName?.toLowerCase().includes(term) ||
      conn.caregiverEmail?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filtered.length / 10);
  const paginated = filtered.slice((connectionPage - 1) * 10, connectionPage * 10);

  return (
    <div>
      <h2 style={{ marginBottom: "30px" }}>Manage Connections</h2>

      {/* Assign Form */}
      <div style={{ background: "#f8f9fa", padding: "25px", borderRadius: "8px", marginBottom: "40px" }}>
        <h3>Assign Senior to Caregiver</h3>
        <div style={{ display: "flex", gap: "15px", marginTop: "15px", alignItems: "end" }}>
          <div style={{ flex: 1 }}>
            <label>Senior</label>
            <select value={selectedSenior} onChange={(e) => setSelectedSenior(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "5px" }}>
              <option value="">Select Senior</option>
              {seniors.map(s => <option key={s._id} value={s._id}>{s.fullName} ({s.email})</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>Caregiver</label>
            <select value={selectedCaregiver} onChange={(e) => setSelectedCaregiver(e.target.value)} style={{ width: "100%", padding: "10px", marginTop: "5px" }}>
              <option value="">Select Caregiver</option>
              {caregivers.map(c => <option key={c._id} value={c._id}>{c.fullName} ({c.email})</option>)}
            </select>
          </div>
          <button onClick={handleAssign} style={{ padding: "10px 30px", background: "#28a745", color: "white", border: "none", borderRadius: "6px", height: "48px" }}>
            Assign
          </button>
        </div>
      </div>

      {/* Current Connections Table */}
      <h3>Current Connections</h3>

      <div style={{ marginBottom: "15px", marginTop: "15px" }}>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={connectionSearch}
          onChange={(e) => { setConnectionSearch(e.target.value); setConnectionPage(1); }}
          style={{ width: "100%", padding: "10px 14px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px", boxSizing: "border-box" }}
        />
      </div>

      {connections.length === 0 ? (
        <p>No active connections found.</p>
      ) : (
        <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Senior Name</th>
                <th>Senior Email</th>
                <th>Caregiver Name</th>
                <th>Caregiver Email</th>
                <th style={{ textAlign: "center" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((conn, index) => (
                <tr key={index}>
                  <td>{conn.seniorName}</td>
                  <td>{conn.seniorEmail}</td>
                  <td>{conn.caregiverName}</td>
                  <td>{conn.caregiverEmail}</td>
                  <td style={{ textAlign: "center" }}>
                    <button
                      onClick={() => onRemoveConnection(conn.seniorId, conn.caregiverId)}
                      style={{ padding: "8px 16px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", marginTop: "20px" }}>
              <button
                onClick={() => setConnectionPage((p) => Math.max(1, p - 1))}
                disabled={connectionPage === 1}
                style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: connectionPage === 1 ? "default" : "pointer", opacity: connectionPage === 1 ? 0.5 : 1 }}
              >
                Previous
              </button>
              <span style={{ fontSize: "14px" }}>Page {connectionPage} of {totalPages}</span>
              <button
                onClick={() => setConnectionPage((p) => Math.min(totalPages, p + 1))}
                disabled={connectionPage === totalPages}
                style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid #ccc", cursor: connectionPage === totalPages ? "default" : "pointer", opacity: connectionPage === totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
