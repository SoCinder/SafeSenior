// import needed hooks and tools
import { useNavigate } from "react-router-dom";
import "./MedicationReminderPopup.css"; // optional styling

export default function MedicationReminderPopup({ reminders }) {
  // used to navigate to another page
  const navigate = useNavigate();

  // if no reminders, don't show anything
  if (!reminders || reminders.length === 0) {
    return null;
  }

  return (
    <div className="reminder-popup">
      <h3>Medication Reminder</h3>

      {/* loop through reminders */}
      {reminders.map((item, index) => (
        <div key={index} className="reminder-item">
          <p>
            <strong>{item.name}</strong> at {item.time}
          </p>
        </div>
      ))}

      {/* button to go to medications page */}
      <button
        className="btn"
        onClick={() => navigate("/medications")}
      >
        Go to Medications
      </button>
    </div>
  );
}