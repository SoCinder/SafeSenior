import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "../components/UserAvatar";

function MySeniorsPage() {
  const [seniorList, setSeniorList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, token } = useAuth();

  const handleSendCheckinRequest = async (senior) => {
    try {
      const caregiverId = user?._id || user?.id;

      const { ok: alertsOk, data: alertsData } = await api("/api/alerts");

      if (!alertsOk) {
        alert("Failed to check existing alerts.");
        return;
      }

      const alreadyExists = alertsData.some((alert) => {
        const alertSeniorId = alert.seniorId?._id || alert.seniorId;
        const alertCaregiverId = alert.caregiverId?._id || alert.caregiverId;

        return (
          alert.type === "checkin_request" &&
          alertSeniorId === senior._id &&
          alertCaregiverId === caregiverId &&
          !alert.isRead
        );
      });

      if (alreadyExists) {
        alert("A check-in request is already active for this senior.");
        return;
      }

      const { ok } = await api("/api/alerts", {
        method: "POST",
        body: {
          seniorId: senior._id,
          caregiverId: caregiverId,
          type: "checkin_request",
          message: `${user.fullName} would like to check in with you. Please reply.`,
          priority: "medium",
          isRead: false,
        },
      });

      if (ok) {
        alert("Check-in request sent.");
      } else {
        alert("Failed to send check-in request.");
      }
    } catch {
      alert("Failed to send check-in request.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const connResult = await api("/api/connections/my-seniors");
        const connectionsData = connResult.data;
        const checkinResult = await api("/api/checkins");
        const checkinsData = checkinResult.data;

        if (connResult.ok && checkinResult.ok) {
          const seniorsWithLatestCheckin = connectionsData.map((connection) => {
            const seniorCheckins = checkinsData.filter((checkin) => {
              return (
                checkin.seniorId &&
                checkin.seniorId._id === connection.seniorId._id
              );
            });

            seniorCheckins.sort((a, b) => {
              return new Date(b.submittedAt) - new Date(a.submittedAt);
            });

            const latestCheckin =
              seniorCheckins.length > 0 ? seniorCheckins[0] : null;

            return {
              connectionId: connection._id,
              senior: connection.seniorId,
              latestCheckin: latestCheckin,
            };
          });

          setSeniorList(seniorsWithLatestCheckin);
        } else {
          setError("Failed to load seniors or check-ins.");
        }
      } catch (error) {
        setError("Error connecting to server.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="page">
      <div className="header">
        <h1>My Seniors</h1>
      </div>

      {loading && <p className="message">Loading seniors...</p>}

      {error && <p className="message">{error}</p>}

      {!loading && !error && seniorList.length === 0 && (
        <p className="message">No seniors found.</p>
      )}

      {!loading &&
        !error &&
        seniorList.map((item) => (
          <div key={item.connectionId} className="card">
            <p>
              <UserAvatar
                userId={item.senior._id}
                fullName={item.senior.fullName}
                size={36}
                style={{ marginRight: 8 }}
              />
              <strong>Name:</strong> {item.senior.fullName}
            </p>

            <p>
              <strong>Email:</strong> {item.senior.email}
            </p>

            <p>
              <strong>Phone:</strong> {item.senior.phone}
            </p>

            <p>
              <strong>Role:</strong> {item.senior.role}
            </p>

            <p>
              <strong>Emergency Contact Name:</strong> {item.senior.emergencyContactName || "N/A"}
            </p>

            <p>
              <strong>Emergency Contact Phone:</strong> {item.senior.emergencyContactPhone || "N/A"}
            </p>

            <button
              className="btn"
              onClick={() => handleSendCheckinRequest(item.senior)}
            >
              Send Check-In Request
            </button>

            <hr />

            <h3>Latest Check-In</h3>

            {item.latestCheckin ? (
              <div>
                <p>
                  <strong>Status:</strong> {item.latestCheckin.status}
                </p>

                <p>
                  <strong>Notes:</strong> {item.latestCheckin.notes}
                </p>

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
    </div>
  );
}

export default MySeniorsPage;