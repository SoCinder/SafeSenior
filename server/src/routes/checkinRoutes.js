const express = require("express");

const router = express.Router();

const {
  getAllCheckins,
  getCheckinById,
  createCheckin,
  updateCheckin,
  deleteCheckin,
} = require("../controllers/checkinController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", getAllCheckins);

router.get("/:id", getCheckinById);

router.post("/", protect, createCheckin);

router.put("/:id", protect, updateCheckin);

router.delete("/:id", protect, deleteCheckin);

module.exports = router;