
const Connection = require("../models/Connection");

//get all connections
const getAllConnections = async (req, res) => {
  try {
    const connections = await Connection.find()
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(connections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//get one connection by id
const getConnectionById = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.id)
      .populate("seniorId")
      .populate("caregiverId");

    if (!connection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    res.status(200).json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//create a new connection
const createConnection = async (req, res) => {
  try {
    const newConnection = new Connection(req.body);
    const savedConnection = await newConnection.save();

    res.status(201).json(savedConnection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//update a connection by id
const updateConnection = async (req, res) => {
  try {
    const updatedConnection = await Connection.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedConnection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    res.status(200).json(updatedConnection);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

//delete a connection by id
const deleteConnection = async (req, res) => {
  try {
    const deletedConnection = await Connection.findByIdAndDelete(req.params.id);

    if (!deletedConnection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    res.status(200).json({ message: "Connection deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//get caregivers for logged in senior
const getMyCaregivers = async (req, res) => {
  try {
    const connections = await Connection.find({
      seniorId: req.user._id,
      status: "accepted",
    })
    .populate("seniorId")
    .populate("caregiverId");

    res.status(200).json(connections);
  } catch (error) {
    re.status(500).json({ message: error.message });
  }
};

//get seniors for logged-in caregiver
const getMySeniors = async (req, res) => {
  try {
    const connections = await Connection.find({
      caregiverId: req.user._id,
      status: "accepted",
    })
    .populate("seniorId")
    .populate("caregiverId");

    res.status(200).json(connections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllConnections,
  getMyCaregivers,
  getMySeniors,
  getConnectionById,
  createConnection,
  updateConnection,
  deleteConnection,
};