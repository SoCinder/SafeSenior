import { useEffect, useState } from "react";
import "../pages/SeniorMedicationsPage.css";

function SeniorMedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [message, setMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user._id || user.id;

  const fetchMedications = async () => {
    if (!userId) {
      setMessage("User ID not found");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/medications/senior/${userId}`,
      );

      const data = await response.json();

      if (response.ok) {
        setMedications(data);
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
        `http://localhost:5000/api/medications/${medicationId}/reminders/${reminderIndex}/taken`,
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
              <th>End Date</th>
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
              medications.map((medication) => (
                <tr key={medication._id}>
                  <td>{medication.name}</td>
                  <td>{medication.dose}</td>
                  <td>{new Date(medication.date).toLocaleDateString()}</td>
                  <td>{medication.endDate ? new Date(medication.endDate).toLocaleDateString() : ""}</td>
                  <td>{medication.instructions}</td>
                  <td>
                    {medication.dailyReminders.map((reminder, index) => (
                      <div key={index}>
                        {reminder.time} ({reminder.status})
                      </div>
                    ))}
                  </td>
                  <td>
                    {medication.dailyReminders.map((reminder, index) => (
                      <div key={index}>
                        {reminder.status === "taken" ? (
                          <span>Taken {reminder.time}</span>
                        ) : (
                          <button
                            className="btn"
                            onClick={() => handleTaken(medication._id, index)}
                          >
                            Taken {reminder.time}
                          </button>
                        )}
                      </div>
                    ))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {message && <p>{message}</p>}
    </div>
  );
}

export default SeniorMedicationsPage;
