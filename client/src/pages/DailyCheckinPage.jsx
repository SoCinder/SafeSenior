import { useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

function DailyCheckinPage() {
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  const { user, token } = useAuth();
  const seniorId = user?._id || user?.id;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!status) {
      setMessage("Please select a check in status.");
      return;
    }

    try {
      const { ok, data } = await api("/api/checkins", {
        method: "POST",
        body: {
          status: status,
          notes: notes,
        },
      });

      if (ok) {
        const alertsResult = await api("/api/alerts");

        if (alertsResult.ok && Array.isArray(alertsResult.data)) {
          const requestAlerts = alertsResult.data.filter((alert) => {
            const alertSeniorId = alert.seniorId?._id || alert.seniorId;
            return (
              alert.type === "checkin_request" &&
              alertSeniorId === seniorId &&
              !alert.isRead
            );
          });

          for (const alert of requestAlerts) {
            await api(`/api/alerts/${alert._id}`, {
              method: "PUT",
              body: {
                isRead: true,
              },
            });
          }
        }

        window.dispatchEvent(new Event("checkinRequestsUpdated"));

        setMessage("Daily check in submitted successfully.");
        setStatus("");
        setNotes("");
      } else {
        setMessage(data?.message || "Failed to submit check in.");
      }
    } catch (error) {
      setMessage("Error connecting to server.");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <h1>Daily Check-In</h1>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div>
          <p>How are you feeling today?</p>

          <button type="button" onClick={() => setStatus("All Good")}>
            All Good
          </button>

          <button type="button" onClick={() => setStatus("Not Feeling Good")}>
            Not Feeling Good
          </button>
        </div>

        <div>
          <p>Selected Status: {status}</p>
        </div>

        <div>
          <label htmlFor="notes">Notes:</label>
          <br />
          <textarea
            id="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows="4"
            cols="40"
          />
        </div>

        <br />

        <button type="submit">Submit Check-In</button>
      </form>

      <p className="message">{message}</p>
    </div>
  );
}

export default DailyCheckinPage;