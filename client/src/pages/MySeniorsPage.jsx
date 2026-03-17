import { useEffect, useState, useCallback } from "react";

function MySeniorsPage() {
  const [seniorList, setSeniorList] = useState([]);
  const [pendingList, setPendingList] = useState([]);
  const [allSeniors, setAllSeniors] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const caregiverId = user._id || user.id;

  useEffect(() => {
    fetchData();
    // Re-fetch every 30 seconds so new senior check-ins appear automatically
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [connRes, checkinRes, usersRes] = await Promise.all([
        fetch("http://localhost:5000/api/connections"),
        fetch("http://localhost:5000/api/checkins"),
        fetch("http://localhost:5000/api/users"),
      ]);
      const connectionsData = await connRes.json();
      const checkinsData = await checkinRes.json();
      const usersData = await usersRes.json();

      if (connRes.ok && checkinRes.ok && usersRes.ok) {
        setConnections(connectionsData);

        const mine = connectionsData.filter((c) => {
          const cgId = c.caregiverId?._id || c.caregiverId;
          return cgId === caregiverId;
        });

        const accepted = mine.filter((c) => c.status === "accepted");
        const pending = mine.filter((c) => c.status === "pending");

        const seniorsWithCheckin = accepted.map((connection) => {
          const seniorCheckins = checkinsData.filter(
            (ch) => ch.seniorId && ch.seniorId._id === connection.seniorId._id
          );
          seniorCheckins.sort(
            (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
          );
          return {
            connectionId: connection._id,
            senior: connection.seniorId,
            latestCheckin: seniorCheckins[0] || null,
          };
        });

        setSeniorList(seniorsWithCheckin);
        setPendingList(pending);
        setAllSeniors(usersData.filter((u) => u.role === "Senior"));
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

  const getConnectionStatus = (seniorId) => {
    const conn = connections.find((c) => {
      const cgId = c.caregiverId?._id || c.caregiverId;
      const srId = c.seniorId?._id || c.seniorId;
      return cgId === caregiverId && srId === seniorId;
    });
    return conn ? conn.status : null;
  };

  const handleSendRequest = async (senior) => {
    setSending(senior._id);
    try {
      const res = await fetch("http://localhost:5000/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seniorId: senior._id,
          caregiverId: caregiverId,
          requestedBy: "caregiver",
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

  return (
    <div className="page">
      <div className="header">
        <h1>My Seniors</h1>
        <button onClick={fetchData} style={{ marginTop: "8px" }}>Refresh Check-Ins</button>
      </div>

      {loading && <p className="message">Loading...</p>}
      {error && <p className="message">{error}</p>}

      {!loading && !error && (
        <>
          {/* All seniors in the system */}
          <h2>All Seniors</h2>
          {allSeniors.length === 0 && (
            <p className="message">No seniors registered in the system.</p>
          )}
          {allSeniors.map((senior) => {
            const status = getConnectionStatus(senior._id);
            const checkinItem = seniorList.find(
              (item) => item.senior._id === senior._id
            );
            return (
              <div key={senior._id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "20px" }}>
                {/* Senior info — left */}
                <div>
                  <p><strong>Name:</strong> {senior.fullName}</p>
                  <p><strong>Email:</strong> {senior.email}</p>
                  <p><strong>Phone:</strong> {senior.phone}</p>
                  <div style={{ marginTop: "8px" }}>
                    {status === "accepted" && (
                      <span style={{ color: "green" }}>Connected</span>
                    )}
                    {status === "pending" && (
                      <span style={{ color: "orange" }}>Request Pending</span>
                    )}
                    {status === "rejected" && (
                      <span style={{ color: "red" }}>Request Rejected</span>
                    )}
                    {!status && (
                      <button
                        onClick={() => handleSendRequest(senior)}
                        disabled={sending === senior._id}
                        style={{ padding: "6px 14px", cursor: "pointer" }}
                      >
                        {sending === senior._id ? "Sending..." : "Send Request"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Latest check-in — right, only for connected seniors */}
                {checkinItem && (
                  <div style={{ borderLeft: "2px solid #ccc", paddingLeft: "16px", minWidth: "200px" }}>
                    <p><strong>Latest Check-In</strong></p>
                    {checkinItem.latestCheckin ? (
                      <>
                        <p><strong>Status:</strong> {checkinItem.latestCheckin.status}</p>
                        {checkinItem.latestCheckin.notes && (
                          <p><strong>Notes:</strong> {checkinItem.latestCheckin.notes}</p>
                        )}
                        <p><strong>Submitted:</strong> {new Date(checkinItem.latestCheckin.submittedAt).toLocaleString()}</p>
                      </>
                    ) : (
                      <p style={{ color: "#999" }}>No check-ins yet.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

export default MySeniorsPage;
