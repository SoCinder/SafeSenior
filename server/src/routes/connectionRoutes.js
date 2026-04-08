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
} = require("../controllers/connectionController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", getAllConnections);

router.get("/my-caregivers", protect, getMyCaregivers);
router.get("/my-seniors", protect, getMySeniors);


router.get("/:id", getConnectionById);

router.post("/", createConnection);

router.put("/:id", updateConnection);

router.delete("/:id", deleteConnection);

module.exports = router;