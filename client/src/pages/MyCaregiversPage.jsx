import { useEffect, useState } from "react";

function MyCaregiversPage() {
  //store the list of connections
  const [connections, setConnections] = useState([]);

  //store loading state
  const [loading, setLoading] = useState(true);

  //store error message
  const [error, setError] = useState("");

  //test senior Dan Smith
  //const seniorId = "69b3558e02fcbff6706a1c31";

  //get logged in senior
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const seniorId = user._id || user.id;

  //load caregivers when the page opens
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/connections");
        const data = await response.json();

        if (response.ok) {
          //only keep accepted connections for this senior
          const filteredConnections = data.filter((connection) => {
            return (
              connection.seniorId &&
              connection.seniorId._id === seniorId &&
              connection.status === "accepted"
            );
          });

          setConnections(filteredConnections);
        } else {
          setError(data.message || "Failed to load caregivers.");
        }
      } catch (error) {
        setError("Error connecting to server.");
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, []);

  return (
    <div className="page">
      <div className="header">
        <h1>My Caregivers</h1>
      </div>

      {loading && <p className="message">Loading caregivers...</p>}

      {error && <p className="message">{error}</p>}

      {!loading && !error && connections.length === 0 && (
        <p className="message">No caregivers found.</p>
      )}

      {!loading &&
        !error &&
        connections.map((connection) => (
          <div
            key={connection._id}
            className="card"
          >
            <p>
              <strong>Name:</strong> {connection.caregiverId.fullName}
            </p>
            <p>
              <strong>Email:</strong> {connection.caregiverId.email}
            </p>
            <p>
              <strong>Phone:</strong> {connection.caregiverId.phone}
            </p>
            <p>
              <strong>Role:</strong> {connection.caregiverId.role}
            </p>
          </div>
        ))}
    </div>
  );
}

export default MyCaregiversPage;