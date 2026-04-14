import { useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

function SOSPage() {
  const [message, setMessage] = useState("");

  const { user } = useAuth();
  const seniorId = user?._id || user?.id;

  const handleSOS = async () => {
    try {
      // get all connections
      const { ok: connOk, data: connectionsData } = await api("/api/connections");

      if (!connOk) {
        setMessage("Failed to load caregivers.");
        return;
      }

      // keep only accepted caregivers for this senior
      const myCaregivers = connectionsData.filter((connection) => {
        return (
          connection.seniorId &&
          connection.caregiverId &&
          (connection.seniorId._id === seniorId ||
            connection.seniorId === seniorId) &&
          connection.status === "accepted"
        );
      });

      if (myCaregivers.length === 0) {
        setMessage("No caregivers found for SOS alerts.");
        return;
      }

      // send one alert to each caregiver
      for (const connection of myCaregivers) {
        await api("/api/alerts", {
          method: "POST",
          body: {
            seniorId: seniorId,
            caregiverId: connection.caregiverId._id || connection.caregiverId,
            type: "sos",
            message: "Emergency SOS alert triggered by senior.",
            priority: "urgent",
            isRead: false,
          },
        });
      }

      setMessage("SOS alert sent to caregiver(s).");
    } catch (error) {
      setMessage("Error sending SOS alert.");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <h1>SOS Page</h1>
      </div>

      <div className="card" style={{ textAlign: "center" }}>
        <p>Press the button below to notify your caregiver in an emergency.</p>

        <button
          className="btn"
          onClick={handleSOS}
          style={{
            backgroundColor: "red",
            color: "white",
            fontSize: "30px",
            padding: "25px 45px",
            marginTop: "25px",
          }}
        >
          SOS
        </button>
      </div>

      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default SOSPage;
