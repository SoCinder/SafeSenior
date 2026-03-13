import { useState, useEffect } from 'react';
import './SeniorPage.css';

function SeniorPage() {
  const [sosAlert, setSosAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seniorName, setSeniorName] = useState('John Doe');
  const [seniorId, setSeniorId] = useState('senior123');
  
  const sendSOS = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/sos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          seniorId,
          seniorName,
          location: 'Home',
          notes: 'Emergency assistance needed'
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setSosAlert(true);
        alert('SOS alert sent successfully! Help is on the way.');
      } else {
        alert('Failed to send SOS alert: ' + data.message);
      }
    } catch (error) {
      console.error('Error sending SOS:', error);
      alert('Failed to send SOS alert. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="senior-page">
      <header className="page-header">
        <h1>Senior Emergency Dashboard</h1>
        <p>Emergency assistance for seniors</p>
      </header>
      
      <main className="page-main">
        <div className="dashboard">
          {/* Senior View - SOS Button */}
          <section className="senior-section">
            <h2>Emergency SOS Panel</h2>
            <div className="sos-card">
              <div className="sos-header">
                <h3>Emergency SOS Button</h3>
                <p>Press in case of emergency</p>
              </div>
              <button 
                className={`sos-button ${sosAlert ? 'active' : ''}`}
                onClick={sendSOS}
                disabled={loading}
              >
                {loading ? 'SENDING...' : 'SOS EMERGENCY'}
              </button>
              <p className="sos-instructions">
                Pressing this button will immediately notify all caregivers and emergency contacts.
              </p>
            </div>
            
            <div className="senior-info">
              <h3>Your Information</h3>
              <p><strong>Name:</strong> {seniorName}</p>
              <p><strong>ID:</strong> {seniorId}</p>
              <p><strong>Status:</strong> {sosAlert ? '⚠️ EMERGENCY ALERT ACTIVE' : '✅ All normal'}</p>
            </div>
            
            <div className="additional-features">
              <h3>Additional Features</h3>
              <div className="feature-cards">
                <div className="feature-card">
                  <h4>Medication Schedule</h4>
                  <p>View and manage your medication schedule</p>
                </div>
                <div className="feature-card">
                  <h4>Daily Check-ins</h4>
                  <p>Complete your daily wellness check-ins</p>
                </div>
                <div className="feature-card">
                  <h4>Caregiver Contacts</h4>
                  <p>View your caregiver contact information</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <footer className="page-footer">
        <p>SafeSenior Emergency System © 2024 | For demonstration purposes only</p>
        <p className="server-status">
          Server Status: <span className="status-indicator">●</span> Connected
        </p>
      </footer>
    </div>
  );
}

export default SeniorPage;