const express = require("express");

const router = express.Router();

const {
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
} = require("../controllers/connectionController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", getAllConnections);

router.get("/my-caregivers", protect, getMyCaregivers);
router.get("/my-seniors", protect, getMySeniors);
router.get("/pending", protect, getPendingRequests);
router.get("/available-seniors", protect, getAvailableSeniors);

router.post("/request", protect, sendConnectionRequest);

router.put("/:id/accept", protect, acceptConnectionRequest);
router.put("/:id/reject", protect, rejectConnectionRequest);

router.delete("/:id/remove", protect, removeMyConnection);

router.get("/:id", getConnectionById);

router.post("/", createConnection);

router.put("/:id", updateConnection);

router.delete("/:id", deleteConnection);

module.exports = router;