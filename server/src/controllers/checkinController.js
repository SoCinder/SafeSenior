const Checkin = require("../models/Checkin");

//function to get all check-ins
const getAllCheckins = async (req, res) => {
  try {
    const checkins = await Checkin.find().populate("seniorId");
    res.status(200).json(checkins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//function to get one check-in by id
const getCheckinById = async (req, res) => {
  try {
    const checkin = await Checkin.findById(req.params.id).populate("seniorId");

    if (!checkin) {
      return res.status(404).json({ message: "Check-in not found" });
    }

    res.status(200).json(checkin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//function to add a new check-in
const createCheckin = async (req, res) => {
  try {
    const newCheckin = new Checkin({
      seniorId: req.user._id,
      status: req.body.status,
      notes: req.body.notes,
    });

    const savedCheckin = await newCheckin.save();
    const populatedCheckin = await Checkin.findById(savedCheckin._id).populate("seniorId");

    res.status(201).json(populatedCheckin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//function to update a check-in by id
const updateCheckin = async (req, res) => {
  try {
    const updatedCheckin = await Checkin.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedCheckin) {
      return res.status(404).json({ message: "Check-in not found" });
    }
    res.status(200).json(updatedCheckin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//function to delete a check-in by id
const deleteCheckin = async (req, res) => {
  try {
    const deletedCheckin = await Checkin.findByIdAndDelete(req.params.id);
    if (!deletedCheckin) {
      return res.status(404).json({ message: "Check-in not found" });
    }
    res.status(200).json({ message: "Check-in deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllCheckins,
  getCheckinById,
  createCheckin,
  updateCheckin,
  deleteCheckin,
};