import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

function LinkUsersPage() {
  const { user } = useAuth();

  const [availableSeniors, setAvailableSeniors] = useState([]);
  const [selectedSenior, setSelectedSenior] = useState("");
  const [pendingRequests, setPendingRequests] = useState([]);
  const [myConnections, setMyConnections] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // load data based on user role
  const loadData = async () => {
    try {
      setLoading(true);
      setMessage("");

      if (user?.role === "Caregiver") {
        const seniorsResult = await api("/api/connections/available-seniors");
        const mySeniorsResult = await api("/api/connections/my-seniors");

        if (seniorsResult.ok) setAvailableSeniors(seniorsResult.data || []);
        if (mySeniorsResult.ok) setMyConnections(mySeniorsResult.data || []);
      }

      if (user?.role === "Senior") {
        const pendingResult = await api("/api/connections/pending");
        const myCaregiversResult = await api("/api/connections/my-caregivers");

        if (pendingResult.ok) setPendingRequests(pendingResult.data || []);
        if (myCaregiversResult.ok) setMyConnections(myCaregiversResult.data || []);
      }
    } catch (error) {
      setMessage("Failed to load link data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  //send a request to link with a senior
  const handleSendRequest = async () => {
    if (!selectedSenior) {
      setMessage("Please select a senior.");
      return;
    }

    const result = await api("/api/connections/request", {
      method: "POST",
      body: { seniorId: selectedSenior },
    });

    if (result.ok) {
      setMessage("Connection request sent successfully.");
      setSelectedSenior("");
      loadData();
    } else {
      setMessage(result.data?.message || "Failed to send request.");
    }
  };

  //accept a pending request
  const handleAccept = async (connectionId) => {
    const result = await api(`/api/connections/${connectionId}/accept`, {
      method: "PUT",
    });

    if (result.ok) {
      setMessage("Request accepted successfully.");
      loadData();
    } else {
      setMessage(result.data?.message || "Failed to accept request.");
    }
  };

  //reject a pending request
  const handleReject = async (connectionId) => {
    const result = await api(`/api/connections/${connectionId}/reject`, {
      method: "PUT",
    });

    if (result.ok) {
      setMessage("Request rejected successfully.");
      loadData();
    } else {
      setMessage(result.data?.message || "Failed to reject request.");
    }
  };

  //remove an existing link
  const handleRemove = async (connectionId) => {
    const result = await api(`/api/connections/${connectionId}/remove`, {
      method: "DELETE",
    });

    if (result.ok) {
      setMessage("Link removed successfully.");
      loadData();
    } else {
      setMessage(result.data?.message || "Failed to remove link.");
    }
  };

  if (loading) {
    return <div className="page"><p className="message">Loading links...</p></div>;
  }

  return (
    <div className="page">
      <div className="header">
        <h1>Connect</h1>
      </div>

      {message && <p className="message">{message}</p>}

      {user?.role === "Caregiver" && (
        <div className="card">
          <h2>Send Link Request</h2>
          <select
            value={selectedSenior}
            onChange={(e) => setSelectedSenior(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "12px" }}
          >
            <option value="">Select Senior</option>
            {availableSeniors.map((senior) => (
              <option key={senior._id} value={senior._id}>
                {senior.fullName} ({senior.email})
              </option>
            ))}
          </select>

          <button onClick={handleSendRequest}>Send Request</button>
        </div>
      )}

      {user?.role === "Senior" && (
        <div className="card">
          <h2>Pending Requests</h2>
          {pendingRequests.length === 0 ? (
            <p>No pending requests.</p>
          ) : (
            pendingRequests.map((request) => (
              <div key={request._id} style={{ marginBottom: "16px" }}>
                <p><strong>Name:</strong> {request.caregiverId?.fullName}</p>
                <p><strong>Email:</strong> {request.caregiverId?.email}</p>
                <p><strong>Phone:</strong> {request.caregiverId?.phone}</p>
                <button onClick={() => handleAccept(request._id)} style={{ marginRight: "10px" }}>
                  Accept
                </button>
                <button onClick={() => handleReject(request._id)}>
                  Reject
                </button>
              </div>
            ))
          )}
        </div>
      )}

      <div className="card">
        <h2>Current Links</h2>

        {myConnections.length === 0 ? (
          <p>No linked users found.</p>
        ) : (
          myConnections.map((connection) => {
            const linkedUser =
              user?.role === "Senior" ? connection.caregiverId : connection.seniorId;

            return (
              <div key={connection._id} style={{ marginBottom: "16px" }}>
                <p><strong>Name:</strong> {linkedUser?.fullName}</p>
                <p><strong>Email:</strong> {linkedUser?.email}</p>
                <p><strong>Phone:</strong> {linkedUser?.phone}</p>
                <p><strong>Role:</strong> {linkedUser?.role}</p>
                <button onClick={() => handleRemove(connection._id)}>
                  Remove Link
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default LinkUsersPage;