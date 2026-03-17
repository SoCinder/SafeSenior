import { useEffect, useState } from "react";

function AlertsPage() {
  //store the list of alerts
  const [alerts, setAlerts] = useState([]);

  //store loading state
  const [loading, setLoading] = useState(true);

  //store error message
  const [error, setError] = useState("");

  //test caregiver Angela Underwood
  //const caregiverId = "69b3600a3138d9d1e0de7019";

  //get logged in caregiver
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const caregiverId = user._id || user.id;

  const handleAcknowledge = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/alerts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      if (response.ok) {
        setAlerts((prev) =>
          prev.map((a) => (a._id === id ? { ...a, isRead: true } : a))
        );
      }
    } catch {
      alert("Failed to acknowledge alert.");
    }
  };

  const handleDismiss = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/alerts/${id}`, { method: "DELETE" });
      setAlerts((prev) => prev.filter((a) => a._id !== id));
    } catch {
      alert("Failed to dismiss alert.");
    }
  };

  //load alerts when the page opens
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        // Run the missed-medication clock check first so any overdue reminders
        // are recorded as alerts before we pull the list
        await fetch("http://localhost:5000/api/alerts/check-missed-medications", {
          method: "POST",
        });

        const response = await fetch("http://localhost:5000/api/alerts");
        const data = await response.json();

        if (response.ok) {
          //only keep alerts for this caregiver
          const filteredAlerts = data.filter((alert) => {
            return alert.caregiverId && alert.caregiverId._id === caregiverId;
          });

          setAlerts(filteredAlerts);
        } else {
          setError(data.message || "Failed to load alerts.");
        }
      } catch (error) {
        setError("Error connecting to server.");
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  return (
    <div className="page">
      <div className="header">
        <h1>Notifications / Alerts</h1>
      </div>

      {loading && <p className="message">Loading alerts...</p>}

      {error && <p className="message">{error}</p>}

      {!loading && !error && alerts.length === 0 && (
        <p className="message">No alerts found.</p>
      )}

      {!loading &&
        !error &&
        alerts.map((alert) => {
          const medName =
            alert.medicationId?.name ||
            alert.medicationName ||
            (alert.type === "missed_medication" && alert.message
              ? alert.message.split(" reminder at ")[0]
              : null);
          return (
          <div
            key={alert._id}
            className="message"
            style={
              alert.type === "missed_medication"
                ? { borderLeft: "4px solid #e53e3e", background: "#fff5f5" }
                : alert.type === "missed_checkin"
                ? { borderLeft: "4px solid #dd6b20", background: "#fffaf0" }
                : alert.type === "medication_taken"
                ? { borderLeft: "4px solid #38a169", background: "#f0fff4" }
                : {}
            }
          >
            <p>
              <strong>Name:</strong> {alert.seniorId.fullName}
            </p>
            <p>
              <strong>
                Type{medName ? ` (${medName})` : ""}:
              </strong>{" "}
              {alert.type === "missed_medication"
                ? "Missed Medication"
                : alert.type === "missed_checkin"
                ? "Missed Check-In"
                : alert.type === "medication_taken"
                ? "Medication Taken"
                : alert.type === "sos"
                ? "SOS"
                : alert.type}
            </p>

            <p>
              <strong>Priority:</strong> {alert.priority}
            </p>
            <p>
              <strong>Missed At:</strong>{" "}
              {alert.missedAt
                ? new Date(alert.missedAt).toLocaleString()
                : alert.createdAt
                ? new Date(alert.createdAt).toLocaleString()
                : "N/A"}
            </p>
            <p>
              <strong>Read:</strong> {alert.isRead ? "Yes" : "No"}
            </p>
            <button onClick={() => handleAcknowledge(alert._id)} disabled={alert.isRead}>
              {alert.isRead ? "Acknowledged" : "Acknowledge"}
            </button>
            <button onClick={() => handleDismiss(alert._id)}>Dismiss</button>
          </div>
          );
        })}
    </div>
  );
}

export default AlertsPage;
