const mongoose = require('mongoose');

const SOSAlertSchema = new mongoose.Schema({
  seniorId: {
    type: String,
    required: true
  },
  seniorName: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: 'Unknown'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'high'
  },
  notes: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('SOSAlert', SOSAlertSchema);