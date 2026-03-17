import { useState, useEffect } from "react";
import MedicationModal from "../components/MedicationModal";
import "../pages/CaregiverMedicationsPage.css";

export default function CaregiverMedicationsPage() {
  const [medications, setMedications] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const caregiverId = user._id || user.id;

  useEffect(() => {
    fetchMedications();
    fetchConnections();
  }, []);

  // fetch medications created by caregiver
  const fetchMedications = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/medications");
      const data = await response.json();

      if (response.ok) {
        const myMedications = data.filter((med) => {
          return (
            med.caregiverId &&
            (med.caregiverId._id === caregiverId ||
              med.caregiverId === caregiverId)
          );
        });

        setMedications(myMedications);
      } else {
        setError("Failed to load medications");
      }
    } catch {
      setError("Failed to load medications");
    } finally {
      setLoading(false);
    }
  };

  // fetch caregiver connections to get connected seniors
  const fetchConnections = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/connections");
      const data = await response.json();

      if (response.ok) {
        const myConnections = data.filter((c) => {
          return (
            c.caregiverId &&
            c.seniorId &&
            (c.caregiverId._id === caregiverId ||
              c.caregiverId === caregiverId) &&
            c.status === "accepted"
          );
        });

        setConnections(myConnections);
      } else {
        setError("Failed to load seniors");
      }
    } catch (error) {
      setError("Failed to load seniors");
      console.log(error);
    }
  };

  // delete medication
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medication?")) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/medications/${id}`,
        { method: "DELETE" },
      );

      if (response.ok) {
        fetchMedications();
      } else {
        alert("Failed to delete medication");
      }
    } catch {
      alert("Failed to delete medication");
    }
  };

  // open edit modal
  const handleEditOpen = (med) => {
    setEditingMed(med);
    setOpen(true);
  };

  // update existing medication
  const handleUpdate = async (formData) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/medications/${editingMed._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            seniorId: formData.seniorId,
            caregiverId: caregiverId,
            name: formData.name,
            dose: formData.dose,
            date: formData.date,
            endDate: formData.endDate,
            instructions: formData.instructions,
            dailyReminders: formData.dailyReminders,
          }),
        },
      );

      if (response.ok) {
        setOpen(false);
        setEditingMed(null);
        fetchMedications();
      } else {
        alert("Failed to update medication");
      }
    } catch {
      alert("Failed to update medication");
    }
  };

  // create new medication
  const handleSubmit = async (formData) => {
    try {
      const response = await fetch("http://localhost:5000/api/medications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          seniorId: formData.seniorId,
          caregiverId: caregiverId,
          name: formData.name,
          dose: formData.dose,
          date: formData.date,
          endDate: formData.endDate,
          instructions: formData.instructions,
          dailyReminders: formData.dailyReminders,
        }),
      });

      if (response.ok) {
        setOpen(false);
        fetchMedications();
      } else {
        alert("Failed to save medication");
      }
    } catch {
      alert("Failed to save medication");
    }
  };

  if (loading) {
    return <div className="loading">Loading medications...</div>;
  }

  return (
    <div className="page">
      <div className="header">
        <h1>Medication Management</h1>
        <p>Manage medications for your seniors</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="top">
        <button className="btn" onClick={() => { setEditingMed(null); setOpen(true); }}>
          Add Medication
        </button>
      </div>

      <div className="table-box">
        <table className="table">
          <thead>
            <tr>
              <th>Senior</th>
              <th>Name</th>
              <th>Dose</th>
              <th>Date</th>
              <th>End Date</th>
              <th>Instructions</th>
              <th>Reminder Times</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {medications.length === 0 ? (
              <tr>
                <td colSpan="8" className="center">
                  No medications found
                </td>
              </tr>
            ) : (
              medications.map((med) => (
                <tr key={med._id}>
                  <td>{med.seniorId?.fullName}</td>
                  <td>{med.name}</td>
                  <td>{med.dose}</td>
                  <td>{new Date(med.date).toLocaleDateString()}</td>
                  <td>{med.endDate ? new Date(med.endDate).toLocaleDateString() : ""}</td>
                  <td>{med.instructions}</td>
                  <td>
                    {med.dailyReminders.map((r, i) => (
                      <div key={i}>{r.time}</div>
                    ))}
                  </td>
                  <td>
                    <button
                      className="btn-edit"
                      onClick={() => handleEditOpen(med)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(med._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <MedicationModal
        isOpen={open}
        connections={connections}
        onClose={() => { setOpen(false); setEditingMed(null); }}
        onSubmit={editingMed ? handleUpdate : handleSubmit}
        medication={editingMed}
      />
    </div>
  );
}
