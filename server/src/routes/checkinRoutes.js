// import express
const express = require("express");

// create a router object
const router = express.Router();

// import the check-in controller functions
const {
  getAllCheckins,
  getCheckinById,
  createCheckin,
  updateCheckin,
  deleteCheckin,
} = require("../controllers/checkinController");

// route to get all check-ins
router.get("/", getAllCheckins);

// route to get one check-in by id
router.get("/:id", getCheckinById);

// route to create a new check-in
router.post("/", createCheckin);

// route to update a check-in by id
router.put("/:id", updateCheckin);

// route to delete a check-in by id
router.delete("/:id", deleteCheckin);

// export the router
module.exports = router;