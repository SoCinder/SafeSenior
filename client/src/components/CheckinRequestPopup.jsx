import { useNavigate } from "react-router-dom";
import "./CheckinRequestPopup.css";

export default function CheckinRequestPopup({ requests }) {
  const navigate = useNavigate();

  if (!requests || requests.length === 0) {
    return null;
  }

  return (
    <div className="checkin-request-popup">
      <h3>Check-In Request</h3>

      {requests.map((request) => (
        <p key={request._id}>{request.message}</p>
      ))}

      <button onClick={() => navigate("/checkins")}>Go to Check-In</button>
    </div>
  );
}