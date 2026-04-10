const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUser,
  deleteUser,
  createAdmin,
  resetUserPassword,
  getStats,
  getLogs,
  getSystemMonitoring,
  assignSeniorToCaregiver,
  removeSeniorFromCaregiver,
  getConnections
} = require("../controllers/adminController");

// Import middleware correctly (named export)
const { protect, adminProtect } = require("../middleware/authMiddleware");

// All admin routes require authentication + admin role
router.get("/stats", protect, adminProtect, getStats);
router.get("/users", protect, adminProtect, getAllUsers);
router.get("/logs", protect, adminProtect, getLogs);
router.get("/monitoring", protect, adminProtect, getSystemMonitoring);
router.patch("/users/:id", protect, adminProtect, updateUser);
router.delete("/users/:id", protect, adminProtect, deleteUser);
router.post("/create-admin", protect, adminProtect, createAdmin);
router.post("/users/:id/reset-password", protect, adminProtect, resetUserPassword);
router.post("/assign-senior", protect, adminProtect, assignSeniorToCaregiver);
router.post("/remove-senior", protect, adminProtect, removeSeniorFromCaregiver);
router.get("/connections", protect, adminProtect, getConnections);

module.exports = router;