const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");
const User = require("../models/User");
const { Readable } = require("stream");

// Helper to get a GridFS bucket
function getBucket() {
  const db = mongoose.connection.db;
  return new GridFSBucket(db, { bucketName: "profilePictures" });
}

// Upload profile picture
const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded." });
    }

    const userId = req.params.id;

    // Verify the user is updating their own picture (or is admin)
    if (req.user.id !== userId && req.user.role !== "Admin") {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const bucket = getBucket();

    // Delete old picture if exists
    if (user.profilePicture) {
      try {
        await bucket.delete(user.profilePicture);
      } catch (e) {
        // old file may already be gone — ignore
      }
    }

    // Upload new picture to GridFS
    const readable = new Readable();
    readable.push(req.file.buffer);
    readable.push(null);

    const uploadStream = bucket.openUploadStream(`${userId}_${Date.now()}`, {
      contentType: req.file.mimetype,
    });

    await new Promise((resolve, reject) => {
      readable.pipe(uploadStream).on("finish", resolve).on("error", reject);
    });

    // Save file id to user
    user.profilePicture = uploadStream.id;
    await user.save();

    res.json({
      success: true,
      message: "Profile picture uploaded.",
      profilePicture: uploadStream.id,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ success: false, message: "Upload failed.", error: error.message });
  }
};

// Serve profile picture
const getProfilePicture = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);

    if (!user || !user.profilePicture) {
      return res.status(404).json({ success: false, message: "No profile picture found." });
    }

    const bucket = getBucket();

    // Find the file metadata to get content type
    const files = await bucket.find({ _id: user.profilePicture }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ success: false, message: "File not found in storage." });
    }

    res.set("Content-Type", files[0].contentType || "image/jpeg");
    res.set("Cache-Control", "public, max-age=86400");

    const downloadStream = bucket.openDownloadStream(user.profilePicture);
    downloadStream.pipe(res);
  } catch (error) {
    console.error("Get picture error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve picture." });
  }
};

// Delete profile picture
const deleteProfilePicture = async (req, res) => {
  try {
    const userId = req.params.id;

    if (req.user.id !== userId && req.user.role !== "Admin") {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    const user = await User.findById(userId);
    if (!user || !user.profilePicture) {
      return res.status(404).json({ success: false, message: "No profile picture to delete." });
    }

    const bucket = getBucket();
    try {
      await bucket.delete(user.profilePicture);
    } catch (e) {
      // ignore if already gone
    }

    user.profilePicture = null;
    await user.save();

    res.json({ success: true, message: "Profile picture deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete picture." });
  }
};

module.exports = { uploadProfilePicture, getProfilePicture, deleteProfilePicture };
