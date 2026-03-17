import { useEffect, useState } from "react";

function MyCaregiversPage() {
  const [connections, setConnections] = useState([]);
  const [allConnections, setAllConnections] = useState([]);
  const [pendingList, setPendingList] = useState([]);
  const [allCaregivers, setAllCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const seniorId = user._id || user.id;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [connRes, usersRes] = await Promise.all([
        fetch("http://localhost:5000/api/connections"),
        fetch("http://localhost:5000/api/users"),
      ]);
      const connectionsData = await connRes.json();
      const usersData = await usersRes.json();

      if (connRes.ok && usersRes.ok) {
        setAllConnections(connectionsData);

        const mine = connectionsData.filter((c) => {
          const srId = c.seniorId?._id || c.seniorId;
          return srId === seniorId;
        });

        setConnections(mine.filter((c) => c.status === "accepted"));
        setPendingList(mine.filter((c) => c.status === "pending"));
        setAllCaregivers(usersData.filter((u) => u.role === "Caregiver"));
      } else {
        setError("Failed to load data.");
      }
    } catch (err) {
      setError("Error connecting to server.");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const getConnectionStatus = (caregiverId) => {
    const conn = allConnections.find((c) => {
      const cgId = c.caregiverId?._id || c.caregiverId;
      const srId = c.seniorId?._id || c.seniorId;
      return srId === seniorId && cgId === caregiverId;
    });
    return conn ? { status: conn.status, id: conn._id } : null;
  };

  const handleSendRequest = async (caregiver) => {
    setSending(caregiver._id);
    try {
      const res = await fetch("http://localhost:5000/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seniorId: seniorId,
          caregiverId: caregiver._id,
          requestedBy: "senior",
          status: "pending",
        }),
      });

      if (res.ok) {
        fetchData();
      } else {
        alert("Failed to send request.");
      }
    } catch {
      alert("Error connecting to server.");
    } finally {
      setSending(null);
    }
  };

  const handleRespond = async (connectionId, status) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/connections/${connectionId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (res.ok) {
        fetchData();
      } else {
        alert("Failed to update request.");
      }
    } catch {
      alert("Error connecting to server.");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <h1>My Caregivers</h1>
      </div>

      {loading && <p className="message">Loading...</p>}
      {error && <p className="message">{error}</p>}

      {!loading && !error && (
        <>
          {/* Pending incoming requests from caregivers */}
          {pendingList.filter((c) => c.requestedBy === "caregiver").length > 0 && (
            <>
              <h2>Incoming Requests</h2>
              {pendingList
                .filter((c) => c.requestedBy === "caregiver")
                .map((c) => (
                  <div key={c._id} className="card">
                    <p><strong>Name:</strong> {c.caregiverId?.fullName}</p>
                    <p><strong>Email:</strong> {c.caregiverId?.email}</p>
                    <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                      <button
                        onClick={() => handleRespond(c._id, "accepted")}
                        style={{ padding: "6px 14px", cursor: "pointer" }}
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleRespond(c._id, "rejected")}
                        style={{ padding: "6px 14px", cursor: "pointer" }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
            </>
          )}

          {/* All caregivers in the system */}
          <h2>All Caregivers</h2>
          {allCaregivers.length === 0 && (
            <p className="message">No caregivers registered in the system.</p>
          )}
          {allCaregivers.map((caregiver) => {
            const conn = getConnectionStatus(caregiver._id);
            return (
              <div key={caregiver._id} className="card">
                <p><strong>Name:</strong> {caregiver.fullName}</p>
                <p><strong>Email:</strong> {caregiver.email}</p>
                <p><strong>Phone:</strong> {caregiver.phone}</p>
                <div style={{ marginTop: "8px" }}>
                  {conn?.status === "accepted" && (
                    <span style={{ color: "green" }}>Connected</span>
                  )}
                  {conn?.status === "pending" && (
                    <span style={{ color: "orange" }}>Request Pending</span>
                  )}
                  {conn?.status === "rejected" && (
                    <span style={{ color: "red" }}>Request Rejected</span>
                  )}
                  {!conn && (
                    <button
                      onClick={() => handleSendRequest(caregiver)}
                      disabled={sending === caregiver._id}
                      style={{ padding: "6px 14px", cursor: "pointer" }}
                    >
                      {sending === caregiver._id ? "Sending..." : "Send Request"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default MyCaregiversPage;
