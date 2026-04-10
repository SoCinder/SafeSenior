
const Connection = require("../models/Connection");
const User = require("../models/User");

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
    res.status(500).json({ message: error.message });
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

// caregiver sends request to senior
const sendConnectionRequest = async (req, res) => {
  try {
    if (req.user.role !== "Caregiver") {
      return res.status(403).json({ message: "Only caregivers can send connection requests." });
    }

    const { seniorId } = req.body;
    if (!seniorId) {
      return res.status(400).json({ message: "Senior ID is required." });
    }

    const senior = await User.findOne({ _id: seniorId, role: "Senior", isActive: true });
    if (!senior) {
      return res.status(404).json({ message: "Senior not found." });
    }

    let connection = await Connection.findOne({
      seniorId,
      caregiverId: req.user._id,
    });

    if (connection) {
      if (connection.status === "accepted") {
        return res.status(400).json({ message: "You are already linked to this senior." });
      }

      connection.status = "pending";
      connection.requestedBy = "caregiver";
      await connection.save();
    } else {
      connection = await Connection.create({
        seniorId,
        caregiverId: req.user._id,
        status: "pending",
        requestedBy: "caregiver",
      });
    }

    const populatedConnection = await Connection.findById(connection._id)
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(populatedConnection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// senior gets pending requests
const getPendingRequests = async (req, res) => {
  try {
    if (req.user.role !== "Senior") {
      return res.status(403).json({ message: "Only seniors can view pending requests." });
    }

    const requests = await Connection.find({
      seniorId: req.user._id,
      status: "pending",
    })
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// senior accepts request
const acceptConnectionRequest = async (req, res) => {
  try {
    if (req.user.role !== "Senior") {
      return res.status(403).json({ message: "Only seniors can accept requests." });
    }

    const connection = await Connection.findOne({
      _id: req.params.id,
      seniorId: req.user._id,
    });

    if (!connection) {
      return res.status(404).json({ message: "Connection request not found." });
    }

    connection.status = "accepted";
    await connection.save();

    const populatedConnection = await Connection.findById(connection._id)
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(populatedConnection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// senior rejects request
const rejectConnectionRequest = async (req, res) => {
  try {
    if (req.user.role !== "Senior") {
      return res.status(403).json({ message: "Only seniors can reject requests." });
    }

    const connection = await Connection.findOne({
      _id: req.params.id,
      seniorId: req.user._id,
    });

    if (!connection) {
      return res.status(404).json({ message: "Connection request not found." });
    }

    connection.status = "rejected";
    await connection.save();

    res.status(200).json({ message: "Request rejected successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// senior or caregiver removes their own connection
const removeMyConnection = async (req, res) => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.id,
      $or: [
        { seniorId: req.user._id },
        { caregiverId: req.user._id },
      ],
    });

    if (!connection) {
      return res.status(404).json({ message: "Connection not found." });
    }

    await Connection.findByIdAndDelete(connection._id);

    res.status(200).json({ message: "Connection removed successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// caregiver gets list of seniors
const getAvailableSeniors = async (req, res) => {
  try {
    if (req.user.role !== "Caregiver") {
      return res.status(403).json({ message: "Only caregivers can view seniors list." });
    }

    const seniors = await User.find({
      role: "Senior",
      isActive: true,
    }).select("fullName email phone role");

    res.status(200).json(seniors);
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
  sendConnectionRequest,
  getPendingRequests,
  acceptConnectionRequest,
  rejectConnectionRequest,
  removeMyConnection,
  getAvailableSeniors,
};