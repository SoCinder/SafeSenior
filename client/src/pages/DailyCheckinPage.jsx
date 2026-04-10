import { useState } from "react";
import API_BASE_URL from "../config";

function DailyCheckinPage() {
  //store the selected check-in status
  const [status, setStatus] = useState("");

  //store the optional notes
  const [notes, setNotes] = useState("");

  //store a message for the user
  const [message, setMessage] = useState("");

   //get logged in senior
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const seniorId = user._id || user.id;
  
  //handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    //simple check to make sure a status was selected
    if (!status) {
      setMessage("Please select a check in status.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      //send the check-in data to the backend
      const response = await fetch(`${API_BASE_URL}/api/checkins`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: status,
          notes: notes,
        }),
      });

      //convert the response to json
      const data = await response.json();

      //if the request worked
      if (response.ok) {
        setMessage("Daily check in submitted successfully.");
        setStatus("");
        setNotes("");
        console.log(data);
      } else {
        setMessage(data.message || "Failed to submit check in.");
      }
    } catch (error) {
      setMessage("Error connecting to server.");
      console.log(error);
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

          <button
            type="button"
            onClick={() => setStatus("All Good")}
          >
            All Good
          </button>

          <button
            type="button"
            onClick={() => setStatus("Not Feeling Good")}
          >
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