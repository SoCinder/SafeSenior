const express = require("express");

const router = express.Router();

const {
  getAllConnections,
  getConnectionById,
  createConnection,
  updateConnection,
  deleteConnection,
} = require("../controllers/connectionController");

router.get("/", getAllConnections);

router.get("/:id", getConnectionById);

router.post("/", createConnection);

router.put("/:id", updateConnection);

router.delete("/:id", deleteConnection);

module.exports = router;