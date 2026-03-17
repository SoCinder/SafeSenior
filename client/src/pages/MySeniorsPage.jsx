import { useEffect, useState } from "react";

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
            return (
              <div key={senior._id} className="card">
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
            );
          })}

          {/* Connected seniors with check-in info */}
          {seniorList.length > 0 && (
            <>
              <h2 style={{ marginTop: "30px" }}>Connected Seniors — Latest Check-Ins</h2>
              {seniorList.map((item) => (
                <div key={item.connectionId} className="card">
                  <p><strong>Name:</strong> {item.senior.fullName}</p>
                  <hr />
                  <h3>Latest Check-In</h3>
                  {item.latestCheckin ? (
                    <div>
                      <p><strong>Status:</strong> {item.latestCheckin.status}</p>
                      <p><strong>Notes:</strong> {item.latestCheckin.notes}</p>
                      <p>
                        <strong>Submitted At:</strong>{" "}
                        {new Date(item.latestCheckin.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  ) : (
                    <p>No check-ins submitted yet.</p>
                  )}
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default MySeniorsPage;
