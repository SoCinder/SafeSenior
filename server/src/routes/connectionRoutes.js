// import express
const express = require("express");

// create a router
const router = express.Router();

// import controller functions
const {
  getAllConnections,
  getConnectionById,
  createConnection,
  updateConnection,
  deleteConnection,
} = require("../controllers/connectionController");

// get all connections
router.get("/", getAllConnections);

// get one connection by id
router.get("/:id", getConnectionById);

// create a new connection
router.post("/", createConnection);

// update a connection by id
router.put("/:id", updateConnection);

// delete a connection by id
router.delete("/:id", deleteConnection);

// export the router
module.exports = router;