const express = require("express");

const router = express.Router();

const {
  getAllCheckins,
  getCheckinById,
  createCheckin,
  updateCheckin,
  deleteCheckin,
} = require("../controllers/checkinController");

router.get("/", getAllCheckins);

router.get("/:id", getCheckinById);

router.post("/", createCheckin);

router.put("/:id", updateCheckin);

router.delete("/:id", deleteCheckin);

module.exports = router;