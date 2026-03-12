// import the Alert model
const Alert = require("../models/Alert");

// create a function to get all alerts
const getAllAlerts = async (req, res) => {
  try {
    // find all alerts in the database
    const alerts = await Alert.find()
      .populate("seniorId")
      .populate("caregiverId");

    // send the alerts back as a response
    res.status(200).json(alerts);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a function to get one alert by id
const getAlertById = async (req, res) => {
  try {
    // find one alert using the id from the URL
    const alert = await Alert.findById(req.params.id)
      .populate("seniorId")
      .populate("caregiverId");

    // if no alert is found, return a 404 error
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // send the alert back as a response
    res.status(200).json(alert);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a function to add a new alert
const createAlert = async (req, res) => {
  try {
    // create a new alert using data from the request body
    const newAlert = new Alert(req.body);

    // save the new alert to the database
    const savedAlert = await newAlert.save();

    // send the saved alert back as a response
    res.status(201).json(savedAlert);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// create a function to update an alert by id
const updateAlert = async (req, res) => {
  try {
    // find the alert by id and update it with the new data
    const updatedAlert = await Alert.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // if no alert is found, return a 404 error
    if (!updatedAlert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // send the updated alert back as a response
    res.status(200).json(updatedAlert);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// create a function to delete an alert by id
const deleteAlert = async (req, res) => {
  try {
    // find the alert by id and delete it
    const deletedAlert = await Alert.findByIdAndDelete(req.params.id);

    // if no alert is found, return a 404 error
    if (!deletedAlert) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // send a success message back as a response
    res.status(200).json({ message: "Alert deleted successfully" });
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// export all controller functions
module.exports = {
  getAllAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  deleteAlert,
};