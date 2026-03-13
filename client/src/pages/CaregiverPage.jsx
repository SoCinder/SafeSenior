import { useState, useEffect } from 'react';
import './CaregiverPage.css';

function CaregiverPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Fetch SOS alerts on component mount
  useEffect(() => {
    fetchAlerts();
    // Poll for new alerts every 10 seconds
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);
  
  const fetchAlerts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/sos/active');
      const data = await response.json();
      if (data.success) {
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };
  
  const updateAlertStatus = async (alertId, status) => {
    try {
      const response = await fetch(`http://localhost:5000/api/sos/${alertId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });
      
      const data = await response.json();
      if (data.success) {
        fetchAlerts(); // Refresh alerts
      }
    } catch (error) {
      console.error('Error updating alert status:', error);
    }
  };
  
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };
  
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="caregiver-page">
      <header className="page-header">
        <h1>Caregiver Alert Dashboard</h1>
        <p>Monitor and respond to senior emergency alerts</p>
      </header>
      
      <main className="page-main">
        <div className="dashboard">
          <section className="caregiver-section">
            <div className="alerts-header">
              <h2>Active SOS Alerts ({alerts.length})</h2>
              <button onClick={fetchAlerts} className="refresh-button">
                Refresh
              </button>
            </div>
            
            {alerts.length === 0 ? (
              <div className="no-alerts">
                <p>No active SOS alerts at this time.</p>
              </div>
            ) : (
              <div className="alerts-list">
                {alerts.map((alert) => (
                  <div key={alert._id} className={`alert-card ${alert.priority}`}>
                    <div className="alert-header">
                      <span className="alert-priority">{alert.priority.toUpperCase()}</span>
                      <span className="alert-status">{alert.status}</span>
                    </div>
                    <div className="alert-body">
                      <h4>{alert.seniorName}</h4>
                      <p><strong>Senior ID:</strong> {alert.seniorId}</p>
                      <p><strong>Location:</strong> {alert.location}</p>
                      <p><strong>Time:</strong> {formatTime(alert.timestamp)} on {formatDate(alert.timestamp)}</p>
                      {alert.notes && <p><strong>Notes:</strong> {alert.notes}</p>}
                    </div>
                    <div className="alert-actions">
                      <button 
                        onClick={() => updateAlertStatus(alert._id, 'acknowledged')}
                        className="action-button acknowledge"
                      >
                        Acknowledge
                      </button>
                      <button 
                        onClick={() => updateAlertStatus(alert._id, 'resolved')}
                        className="action-button resolve"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="instructions">
              <h3>Caregiver Instructions:</h3>
              <ul>
                <li>Monitor active SOS alerts in real-time</li>
                <li>Acknowledge alerts when you're responding</li>
                <li>Mark alerts as resolved when assistance is complete</li>
                <li>All SOS alerts are automatically prioritized as HIGH</li>
                <li>Alerts refresh automatically every 10 seconds</li>
              </ul>
            </div>
            
            <div className="additional-features">
              <h3>Caregiver Tools</h3>
              <div className="feature-cards">
                <div className="feature-card">
                  <h4>Senior Connections</h4>
                  <p>Manage your connections with seniors</p>
                </div>
                <div className="feature-card">
                  <h4>Medication Management</h4>
                  <p>View and update senior medication schedules</p>
                </div>
                <div className="feature-card">
                  <h4>Check-in History</h4>
                  <p>Review senior daily check-in status</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <footer className="page-footer">
        <p>SafeSenior Caregiver Dashboard © 2024 | For demonstration purposes only</p>
        <p className="server-status">
          Server Status: <span className="status-indicator">●</span> Connected
        </p>
      </footer>
    </div>
  );
}

export default CaregiverPage;