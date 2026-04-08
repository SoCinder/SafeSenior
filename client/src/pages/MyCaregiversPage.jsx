import { useEffect, useState } from "react";

function MyCaregiversPage() {
  //store the list of connections
  const [connections, setConnections] = useState([]);

  //store loading state
  const [loading, setLoading] = useState(true);

  //store error message
  const [error, setError] = useState("");

  //test senior Dan Smith
  const seniorId = "69b3558e02fcbff6706a1c31";

  //load caregivers when the page opens
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const response = await fetch("http://localhost:5001/api/connections");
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
    <div>
      <h1>My Caregivers</h1>

      {loading && <p>Loading caregivers...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && connections.length === 0 && (
        <p>No caregivers found.</p>
      )}

      {!loading &&
        !error &&
        connections.map((connection) => (
          <div
            key={connection._id}
            style={{
              border: "1px solid white",
              padding: "10px",
              marginBottom: "10px",
              borderRadius: "8px",
            }}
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