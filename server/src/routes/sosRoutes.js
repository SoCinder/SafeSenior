const express = require('express');
const router = express.Router();
const SOSAlert = require('../models/SOSAlert');

// Create a new SOS alert
router.post('/sos', async (req, res) => {
  try {
    const { seniorId, seniorName, location, notes } = req.body;
    
    const sosAlert = new SOSAlert({
      seniorId,
      seniorName,
      location: location || 'Unknown',
      notes: notes || '',
      priority: 'high',
      status: 'active'
    });

    await sosAlert.save();
    
    res.status(201).json({
      success: true,
      message: 'SOS alert created successfully',
      alert: sosAlert
    });
  } catch (error) {
    console.error('Error creating SOS alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create SOS alert',
      error: error.message
    });
  }
});

// Get all active SOS alerts
router.get('/sos/active', async (req, res) => {
  try {
    const alerts = await SOSAlert.find({ status: 'active' })
      .sort({ timestamp: -1 })
      .limit(50);
    
    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Error fetching active SOS alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SOS alerts',
      error: error.message
    });
  }
});

// Get all SOS alerts (including resolved)
router.get('/sos', async (req, res) => {
  try {
    const alerts = await SOSAlert.find()
      .sort({ timestamp: -1 })
      .limit(100);
    
    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Error fetching SOS alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SOS alerts',
      error: error.message
    });
  }
});

// Update SOS alert status
router.patch('/sos/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['active', 'acknowledged', 'resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }
    
    const alert = await SOSAlert.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'SOS alert not found'
      });
    }
    
    res.json({
      success: true,
      message: 'SOS alert status updated',
      alert
    });
  } catch (error) {
    console.error('Error updating SOS alert status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update SOS alert status',
      error: error.message
    });
  }
});

// Get SOS alerts for a specific senior
router.get('/sos/senior/:seniorId', async (req, res) => {
  try {
    const { seniorId } = req.params;
    const alerts = await SOSAlert.find({ seniorId })
      .sort({ timestamp: -1 })
      .limit(50);
    
    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Error fetching senior SOS alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch senior SOS alerts',
      error: error.message
    });
  }
});

module.exports = router;