// import express
const express = require("express");

// create a router object
const router = express.Router();

// import the alert controller functions
const {
  getAllAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  deleteAlert,
} = require("../controllers/alertController");

// route to get all alerts
router.get("/", getAllAlerts);

// route to get one alert by id
router.get("/:id", getAlertById);

// route to create a new alert
router.post("/", createAlert);

// route to update an alert by id
router.put("/:id", updateAlert);

// route to delete an alert by id
router.delete("/:id", deleteAlert);

// export the router
module.exports = router;