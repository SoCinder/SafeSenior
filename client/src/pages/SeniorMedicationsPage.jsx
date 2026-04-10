import { useEffect, useState } from "react";
import "../pages/SeniorMedicationsPage.css";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

function SeniorMedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [message, setMessage] = useState("");

  const { user } = useAuth();
  const userId = user?._id || user?.id;

  const handleMissed = async (medication, reminderIndex) => {
    try {
      const alertMessage = `${medication.name} was missed at ${medication.dailyReminders[reminderIndex].time}`;

      const { ok: alertsOk, data: alertsData } = await api("/api/alerts");

      const alreadyExists = (alertsOk ? alertsData : []).some((alert) => {
        return (
          alert.type === "missed_medication" &&
          alert.message === alertMessage &&
          (alert.seniorId?._id === (medication.seniorId._id || medication.seniorId) || alert.seniorId === (medication.seniorId._id || medication.seniorId)) &&
          (alert.caregiverId?._id === (medication.caregiverId._id || medication.caregiverId) || alert.caregiverId === (medication.caregiverId._id || medication.caregiverId))
        );
      });

      const { ok, data } = await api(
        `/api/medications/${medication._id}/reminders/${reminderIndex}/missed`,
        { method: "PUT" },
      );

      if (ok) {
        if (!alreadyExists) {
          await api("/api/alerts", {
            method: "POST",
            body: {
              seniorId: medication.seniorId._id || medication.seniorId,
              caregiverId: medication.caregiverId._id || medication.caregiverId,
              type: "missed_medication",
              message: alertMessage,
              priority: "high",
              isRead: false,
            },
          });
        }
      } else {
        setMessage(data?.message || "Failed to update medication");
      }
    } catch {
      setMessage("Error updating medication");
    }
  };

  const checkMissedMedications = async (medicationsList) => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    const today = now.toISOString().split("T")[0];

    for (const medication of medicationsList) {
      const medicationDate = new Date(medication.date)
        .toISOString()
        .split("T")[0];

      for (let index = 0; index < medication.dailyReminders.length; index++) {
        const reminder = medication.dailyReminders[index];

        if (
          reminder.status === "pending" &&
          (medicationDate < today ||
            (medicationDate === today && reminder.time < currentTime))
        ) {
          await handleMissed(medication, index);
        }
      }
    }
  };

  const fetchMedications = async () => {
    if (!userId) {
      setMessage("User ID not found");
      return;
    }

    try {
      const { ok, data } = await api(`/api/medications/senior/${userId}`);

      if (ok) {
        await checkMissedMedications(data);

        const refreshResult = await api(`/api/medications/senior/${userId}`);

        if (refreshResult.ok) {
          setMedications(refreshResult.data);
        } else {
          setMedications(data);
        }
      } else {
        setMessage(data?.message || "Failed to load medications");
      }
    } catch {
      setMessage("Error loading medications");
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  const handleTaken = async (medicationId, reminderIndex) => {
    try {
      const { ok, data } = await api(
        `/api/medications/${medicationId}/reminders/${reminderIndex}/taken`,
        {
          method: "PUT",
          body: { note: "" },
        },
      );

      if (ok) {
        setMessage("Medication marked as taken");
        fetchMedications();
      } else {
        setMessage(data?.message || "Failed to update medication");
      }
    } catch {
      setMessage("Error updating medication");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <h1>My Medications</h1>
      </div>

      <div className="table-box">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Dose</th>
              <th>Date</th>
              <th>Duration</th>
              <th>Instructions</th>
              <th>Reminder Times</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {medications.length === 0 ? (
              <tr>
                <td colSpan="7" className="center">
                  No medications found
                </td>
              </tr>
            ) : (
              medications.map((medication) =>
                medication.dailyReminders.map((reminder, index) => (
                  <tr key={medication._id + index}>
                    <td>{medication.name}</td>
                    <td>{medication.dose}</td>
                    <td>{new Date(medication.date).toLocaleDateString()}</td>
                    <td>{medication.duration}</td>
                    <td>{medication.instructions}</td>
                    <td>
                      {reminder.time} ({reminder.status})
                    </td>
                    <td>
                      {reminder.status === "taken" ? (
                        <span>Taken</span>
                      ) : reminder.status === "missed" ? (
                        <span>Missed</span>
                      ) : (
                        <button
                          className="btn"
                          onClick={() => handleTaken(medication._id, index)}
                        >
                          Taken
                        </button>
                      )}
                    </td>
                  </tr>
                )),
              )
            )}
          </tbody>
        </table>
      </div>

      {message && <p>{message}</p>}
    </div>
  );
}

export default SeniorMedicationsPage;
