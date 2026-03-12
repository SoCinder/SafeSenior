// import the Connection model
const Connection = require("../models/Connection");

// get all connections
const getAllConnections = async (req, res) => {
  try {
    // find all connections and also show the related senior and caregiver user info
    const connections = await Connection.find()
      .populate("seniorId")
      .populate("caregiverId");

    // send the connections back
    res.status(200).json(connections);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// get one connection by id
const getConnectionById = async (req, res) => {
  try {
    // find one connection by id
    const connection = await Connection.findById(req.params.id)
      .populate("seniorId")
      .populate("caregiverId");

    // if the connection does not exist, return 404
    if (!connection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    // send the connection back
    res.status(200).json(connection);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a new connection
const createConnection = async (req, res) => {
  try {
    // create a new connection using the request body
    const newConnection = new Connection(req.body);

    // save the connection to the database
    const savedConnection = await newConnection.save();

    // send the saved connection back
    res.status(201).json(savedConnection);
  } catch (error) {
    // send an error message if validation fails
    res.status(400).json({ message: error.message });
  }
};

// update a connection by id
const updateConnection = async (req, res) => {
  try {
    // find the connection and update it
    const updatedConnection = await Connection.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    // if the connection does not exist, return 404
    if (!updatedConnection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    // send the updated connection back
    res.status(200).json(updatedConnection);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// delete a connection by id
const deleteConnection = async (req, res) => {
  try {
    // find the connection and delete it
    const deletedConnection = await Connection.findByIdAndDelete(req.params.id);

    // if the connection does not exist, return 404
    if (!deletedConnection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    // send a success message
    res.status(200).json({ message: "Connection deleted successfully" });
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// export all controller functions
module.exports = {
  getAllConnections,
  getConnectionById,
  createConnection,
  updateConnection,
  deleteConnection,
};