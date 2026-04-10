import { useEffect, useState } from "react";
import "../pages/SeniorMedicationsPage.css";
import API_BASE_URL from "../config";

function SeniorMedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [message, setMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user._id || user.id;

  const handleMissed = async (medication, reminderIndex) => {
    try {
      const alertMessage = `${medication.name} was missed at ${medication.dailyReminders[reminderIndex].time}`;

      const alertsResponse = await fetch(`${API_BASE_URL}/api/alerts`);
      const alertsData = await alertsResponse.json();

      const alreadyExists = alertsData.some((alert) => {
        return (
          alert.type === "missed_medication" &&
          alert.message === alertMessage &&
          (alert.seniorId?._id === (medication.seniorId._id || medication.seniorId) || alert.seniorId === (medication.seniorId._id || medication.seniorId)) &&
          (alert.caregiverId?._id === (medication.caregiverId._id || medication.caregiverId) || alert.caregiverId === (medication.caregiverId._id || medication.caregiverId))
        );
      });

      const response = await fetch(
        `${API_BASE_URL}/api/medications/${medication._id}/reminders/${reminderIndex}/missed`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        if (!alreadyExists) {
          await fetch(`${API_BASE_URL}/api/alerts`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              seniorId: medication.seniorId._id || medication.seniorId,
              caregiverId: medication.caregiverId._id || medication.caregiverId,
              type: "missed_medication",
              message: alertMessage,
              priority: "high",
              isRead: false,
            }),
          });
        }
      } else {
        setMessage(data.message || "Failed to update medication");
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
      const response = await fetch(
        `${API_BASE_URL}/api/medications/senior/${userId}`,
      );

      const data = await response.json();

      if (response.ok) {
        await checkMissedMedications(data);

        const refreshResponse = await fetch(
          `${API_BASE_URL}/api/medications/senior/${userId}`,
        );

        const refreshData = await refreshResponse.json();

        if (refreshResponse.ok) {
          setMedications(refreshData);
        } else {
          setMedications(data);
        }
      } else {
        setMessage(data.message || "Failed to load medications");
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
      const response = await fetch(
        `${API_BASE_URL}/api/medications/${medicationId}/reminders/${reminderIndex}/taken`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            note: "",
          }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Medication marked as taken");
        fetchMedications();
      } else {
        setMessage(data.message || "Failed to update medication");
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
