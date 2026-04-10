const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { protect } = require("../middleware/authMiddleware");
const {
  uploadProfilePicture,
  getProfilePicture,
  deleteProfilePicture,
} = require("../controllers/uploadController");

// Upload profile picture (auth required)
router.post("/:id/profile-picture", protect, upload.single("profilePicture"), uploadProfilePicture);

// Get profile picture (public — so images can be loaded in <img> tags)
router.get("/:id/profile-picture", getProfilePicture);

// Delete profile picture (auth required)
router.delete("/:id/profile-picture", protect, deleteProfilePicture);

module.exports = router;
