import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "../components/UserAvatar";
import "../pages/AlertsPage.css";

function AlertsPage() {
  //store the list of alerts
  const [alerts, setAlerts] = useState([]);

  //store loading state
  const [loading, setLoading] = useState(true);

  //store error message
  const [error, setError] = useState("");

  //test caregiver Angela Underwood
  //const caregiverId = "69b3600a3138d9d1e0de7019";

  // get logged in caregiver from AuthContext
  const { user } = useAuth();
  const caregiverId = user?._id || user?.id;

  //load alerts when the page opens
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const { ok, data } = await api("/api/alerts");

        if (ok) {
          //only keep alerts for this caregiver
          const filteredAlerts = data.filter((alert) => {
            return alert.caregiverId && alert.caregiverId._id === caregiverId;
          });

          setAlerts(filteredAlerts);
        } else {
          setError(data?.message || "Failed to load alerts.");
        }
      } catch (error) {
        setError("Error connecting to server.");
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
        alerts.map((alert) => (
          <div key={alert._id} className="message" data-type={alert.type}>
            <p>
              <UserAvatar userId={alert.seniorId._id} fullName={alert.seniorId.fullName} size={28} style={{ marginRight: 8 }} />
              <strong>Senior:</strong> {alert.seniorId.fullName}
            </p>
            <p>
              <strong>Type:</strong> {alert.type}
            </p>
            <p>
              <strong>Message:</strong> {alert.message}
            </p>
            <p>
              <strong>Priority:</strong> {alert.priority}
            </p>
            <p>
              <strong>Read:</strong> {alert.isRead ? "Yes" : "No"}
            </p>
          </div>
        ))}
    </div>
  );
}

export default AlertsPage;
