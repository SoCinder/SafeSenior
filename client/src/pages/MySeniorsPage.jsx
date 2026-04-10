import { useEffect, useState } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "../components/UserAvatar";

function MySeniorsPage() {
  //store the list of seniors with their latest checkin
  const [seniorList, setSeniorList] = useState([]);

  //store loading state
  const [loading, setLoading] = useState(true);

  //store error message
  const [error, setError] = useState("");

  const { token } = useAuth();


  //load seniors and checkins when the page opens
  useEffect(() => {
    const fetchData = async () => {
      try {
        const connResult = await api("/api/connections/my-seniors");
        const connectionsData = connResult.data;
        const checkinResult = await api("/api/checkins");
        const checkinsData = checkinResult.data;

        //make sure both requests worked
        if (connResult.ok && checkinResult.ok) {

          //build a new array that adds the latest checkin to each senior
          const seniorsWithLatestCheckin = connectionsData.map((connection) => {
            //get all checkins for this senior
            const seniorCheckins = checkinsData.filter((checkin) => {
              return (
                checkin.seniorId &&
                checkin.seniorId._id === connection.seniorId._id
              );
            });

            //sort the checkins from newest to oldest
            seniorCheckins.sort((a, b) => {
              return new Date(b.submittedAt) - new Date(a.submittedAt);
            });

            //get the newest checkin, or null if there are none
            const latestCheckin = seniorCheckins.length > 0 ? seniorCheckins[0] : null;

            //return one object containing the senior and latest checkin
            return {
              connectionId: connection._id,
              senior: connection.seniorId,
              latestCheckin: latestCheckin,
            };
          });

          //save the final result into state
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
          <div
            key={item.connectionId}
            className="card"
          >
            <p>
              <UserAvatar userId={item.senior._id} fullName={item.senior.fullName} size={36} style={{ marginRight: 8 }} />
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