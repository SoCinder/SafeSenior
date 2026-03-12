// File: server/src/controllers/checkinController.js

// import the Checkin model
const Checkin = require("../models/Checkin");

// create a function to get all check-ins
const getAllCheckins = async (req, res) => {
  try {
    // find all check-ins in the database
    const checkins = await Checkin.find().populate("seniorId");

    // send the check-ins back as a response
    res.status(200).json(checkins);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a function to get one check-in by id
const getCheckinById = async (req, res) => {
  try {
    // find one check-in using the id from the URL
    const checkin = await Checkin.findById(req.params.id).populate("seniorId");

    // if no check-in is found, return a 404 error
    if (!checkin) {
      return res.status(404).json({ message: "Check-in not found" });
    }

    // send the check-in back as a response
    res.status(200).json(checkin);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a function to add a new check-in
const createCheckin = async (req, res) => {
  try {
    // create a new check-in using data from the request body
    const newCheckin = new Checkin(req.body);

    // save the new check-in to the database
    const savedCheckin = await newCheckin.save();

    // send the saved check-in back as a response
    res.status(201).json(savedCheckin);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// create a function to update a check-in by id
const updateCheckin = async (req, res) => {
  try {
    // find the check-in by id and update it with the new data
    const updatedCheckin = await Checkin.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // if no check-in is found, return a 404 error
    if (!updatedCheckin) {
      return res.status(404).json({ message: "Check-in not found" });
    }

    // send the updated check-in back as a response
    res.status(200).json(updatedCheckin);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// create a function to delete a check-in by id
const deleteCheckin = async (req, res) => {
  try {
    // find the check-in by id and delete it
    const deletedCheckin = await Checkin.findByIdAndDelete(req.params.id);

    // if no check-in is found, return a 404 error
    if (!deletedCheckin) {
      return res.status(404).json({ message: "Check-in not found" });
    }

    // send a success message back as a response
    res.status(200).json({ message: "Check-in deleted successfully" });
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// export all controller functions
module.exports = {
  getAllCheckins,
  getCheckinById,
  createCheckin,
  updateCheckin,
  deleteCheckin,
};