const Alert = require("../models/Alert");
const { checkMissedMedications } = require("../services/clockAlertService");

//function to get all alerts
const getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("seniorId")
      .populate("caregiverId")
      .populate("medicationId", "name");

    res.status(200).json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//function to get one alert by id
const getAlertById = async (req, res) => {
  try {
    // find one alert using the id from the URL
    const alert = await Alert.findById(req.params.id)
      .populate("seniorId")
      .populate("caregiverId");

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    res.status(200).json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//function to add a new alert
const createAlert = async (req, res) => {
  try {
    const newAlert = new Alert(req.body);
    const savedAlert = await newAlert.save();
    res.status(201).json(savedAlert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//function to update an alert by id
const updateAlert = async (req, res) => {
  try {
    const updatedAlert = await Alert.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedAlert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.status(200).json(updatedAlert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//function to delete an alert by id
const deleteAlert = async (req, res) => {
  try {
    const deletedAlert = await Alert.findByIdAndDelete(req.params.id);
    if (!deletedAlert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.status(200).json({ message: "Alert deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Scans all pending medication reminders and creates missed_medication alerts
const checkMissedMedicationAlerts = async (req, res) => {
  try {
    const alerts = await checkMissedMedications();
    res.status(200).json({ created: alerts.length, alerts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  deleteAlert,
  checkMissedMedicationAlerts,
};