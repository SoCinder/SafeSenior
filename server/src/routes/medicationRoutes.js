const express = require("express");

const router = express.Router();

const {
  getAllMedications,
  getMedicationsBySenior,
  getMedicationById,
  createMedication,
  updateMedication,
  confirmMedicationTaken,
  confirmMedicationMissed,
  deleteMedication,
} = require("../controllers/medicationController");

//get all medications
router.get("/", getAllMedications);

//get medications for one senior
router.get("/senior/:seniorId", getMedicationsBySenior);

//get one medication by id
router.get("/:id", getMedicationById);

//create medication
router.post("/", createMedication);

//update medication
router.put("/:id", updateMedication);

//mark one reminder as taken
router.put("/:id/reminders/:reminderIndex/taken", confirmMedicationTaken);

//mark one reminder as missed
router.put("/:id/reminders/:reminderIndex/missed", confirmMedicationMissed);

//delete medication
router.delete("/:id", deleteMedication);

module.exports = router;
