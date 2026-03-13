import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [sosAlert, setSosAlert] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [seniorName, setSeniorName] = useState('John Doe');
  const [seniorId, setSeniorId] = useState('senior123');
  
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
        fetchAlerts(); // Refresh alerts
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
    <div className="app-container">
      <header className="app-header">
        <h1>SafeSenior Emergency System</h1>
        <p>Emergency assistance for seniors</p>
      </header>
      
      <main className="app-main">
        <div className="dashboard">
          {/* Senior View - SOS Button */}
          <section className="senior-section">
            <h2>Senior Emergency Panel</h2>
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
          </section>
          
          {/* Caregiver View - Alerts */}
          <section className="caregiver-section">
            <h2>Caregiver Alert Dashboard</h2>
            <div className="alerts-header">
              <h3>Active SOS Alerts ({alerts.length})</h3>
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
              <h4>Caregiver Instructions:</h4>
              <ul>
                <li>Monitor active SOS alerts in real-time</li>
                <li>Acknowledge alerts when you're responding</li>
                <li>Mark alerts as resolved when assistance is complete</li>
                <li>All alerts are automatically prioritized as HIGH</li>
              </ul>
            </div>
          </section>
        </div>
      </main>
      
      <footer className="app-footer">
        <p>SafeSenior Emergency System © 2024 | For demonstration purposes only</p>
        <p className="server-status">
          Server Status: <span className="status-indicator">●</span> Connected
        </p>
      </footer>
    </div>
  )
}

export default App
