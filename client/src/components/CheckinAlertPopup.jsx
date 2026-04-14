// import the navigate hook so the button can open the alerts page
import { useNavigate } from "react-router-dom";

// import the CSS file for this popup
import "./CheckinAlertPopup.css";

// create the popup component
export default function CheckinAlertPopup({ alerts }) {
  // create the navigate function
  const navigate = useNavigate();

  // if there are no alerts, show nothing
  if (!alerts || alerts.length === 0) {
    return null;
  }

  // show the popup
  return (
    <div className="checkin-popup">
      <h3>Daily Check-In Alert</h3>

      {/* loop through each missed check-in item */}
      {alerts.map((item, index) => (
        <div key={index} className="checkin-popup-item">
          <p>
            <strong>{item.seniorName}</strong> missed daily check-in.
          </p>
        </div>
      ))}

      {/* button to open the alerts page */}
      <button
        className="checkin-popup-btn"
        onClick={() => navigate("/alerts")}
      >
        Go to Alerts
      </button>
    </div>
  );
}