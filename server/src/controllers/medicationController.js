const Medication = require("../models/Medication");
const Connection = require("../models/Connection");
const Alert = require("../models/Alert"); // add at top of file


//get all medications
const getAllMedications = async (req, res) => {
  try {
    const medications = await Medication.find()
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(medications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//get medications for one senior
const getMedicationsBySenior = async (req, res) => {
  try {
    const seniorId = req.params.seniorId;
    // connection check for granted permissions
    const connections = await Connection.find({
      seniorId: seniorId,
      status: "accepted",
      "permissions.viewMedications": true,
    });

    const caregiverIds = connections.map(
      (connection) => connection.caregiverId,
    );

    const medications = await Medication.find({
      seniorId: seniorId,
      caregiverId: { $in: caregiverIds },
    })
      .populate("seniorId")
      .populate("caregiverId");

    res.status(200).json(medications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// get one medication by id
const getMedicationById = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id)
      .populate("seniorId")
      .populate("caregiverId");

    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }
    // connection check for granted permissions
    const connection = await Connection.findOne({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      status: "accepted",
      "permissions.viewMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message: "Access denied for this medication",
      });
    }

    res.status(200).json(medication);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// create medication
const createMedication = async (req, res) => {
  try {
    const { seniorId, caregiverId } = req.body;
    // connection check for granted permissions
    const connection = await Connection.findOne({
      seniorId: seniorId,
      caregiverId: caregiverId,
      status: "accepted",
      "permissions.manageMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message:
          "Caregiver does not have permission to manage this senior's medications",
      });
    }

    const newMedication = new Medication(req.body);
    const savedMedication = await newMedication.save();

    res.status(201).json(savedMedication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// update medication
const updateMedication = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }
    // connection check for granted permissions
    const connection = await Connection.findOne({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      status: "accepted",
      "permissions.manageMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message: "Caregiver does not have permission to update this medication",
      });
    }

    const updatedMedication = await Medication.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json(updatedMedication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// updates one medication reminder as taken
const confirmMedicationTaken = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }

    const connection = await Connection.findOne({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      status: "accepted",
      "permissions.viewMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message: "Senior does not have permission to access this medication",
      });
    }

    const reminder = medication.dailyReminders[req.params.reminderIndex];

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    // mark as taken
    reminder.status = "taken";
    reminder.note = req.body.note || "";

    await medication.save();

    // create alert
    const todayDate = new Date().toLocaleDateString();
    const currentTime = new Date().toTimeString().slice(0, 5);

    await Alert.create({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      type: "taken_medication",
      message: `${medication.name} was taken on ${todayDate} at ${currentTime}`,
      priority: "low",
      isRead: false,
    });

    res.status(200).json(medication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// updates one medication reminder as missed
const confirmMedicationMissed = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }

    const connection = await Connection.findOne({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      status: "accepted",
      "permissions.viewMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message: "Senior does not have permission to access this medication",
      });
    }

    const reminder = medication.dailyReminders[req.params.reminderIndex];

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    // mark as missed
    reminder.status = "missed";

    await medication.save();

    // create alert
    const todayDate = new Date().toLocaleDateString();

    await Alert.create({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      type: "missed_medication",
      message: `${medication.name} was missed on ${todayDate} at ${reminder.time}`,
      priority: "high",
      isRead: false,
    });

    res.status(200).json(medication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// delete medication
const deleteMedication = async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);

    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }
    // connection check for granted permissions
    const connection = await Connection.findOne({
      seniorId: medication.seniorId,
      caregiverId: medication.caregiverId,
      status: "accepted",
      "permissions.manageMedications": true,
    });

    if (!connection) {
      return res.status(403).json({
        message: "Caregiver does not have permission to delete this medication",
      });
    }

    await Medication.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Medication deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllMedications,
  getMedicationsBySenior,
  getMedicationById,
  createMedication,
  updateMedication,
  confirmMedicationTaken,
  confirmMedicationMissed,
  deleteMedication,
};
