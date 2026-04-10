const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Log = require("../models/Log");

// Get all users (for User Management page)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// Update user (profile fields + role + active status)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive, fullName, email, phone, emergencyContactName, emergencyContactPhone } = req.body;

    const updates = {};
    if (role !== undefined) updates.role = role;
    if (isActive !== undefined) updates.isActive = isActive;
    if (fullName !== undefined) updates.fullName = fullName;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (emergencyContactName !== undefined) updates.emergencyContactName = emergencyContactName;
    if (emergencyContactPhone !== undefined) updates.emergencyContactPhone = emergencyContactPhone;

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({ success: true, message: "User updated successfully", user });
    
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};


// Reset password (admin generates a temporary password)
const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    // newPassword is optional now
    const { newPassword } = req.body || {};   

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Generate a random temporary password if none is provided
    const tempPassword = newPassword || 
      Math.random().toString(36).slice(-10) + 
      Math.random().toString(36).slice(-2).toUpperCase();

    const hashedPassword = await bcrypt.hash(tempPassword, 10);
    
    user.password = hashedPassword;
    await user.save();

    res.json({
      success: true,
      message: "Password reset successful",
      tempPassword,           // Send plain password to admin
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error", 
      error: error.message 
    });
  }
};

// Get system stats for dashboard
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSeniors = await User.countDocuments({ role: "Senior" });
    const totalCaregivers = await User.countDocuments({ role: "Caregiver" });
    const totalAdmins = await User.countDocuments({ role: "Admin" });
    const activeUsers = await User.countDocuments({ isActive: true });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalSeniors,
        totalCaregivers,
        totalAdmins,
        activeUsers,
        uptime: `${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m`
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getLogs = async (req, res) => {
  try {
    const { search, fromDate, toDate } = req.query;

    let query = {};

    // Search filter
    if (search) {
      query.$or = [
        { details: { $regex: search, $options: "i" } },
        { action: { $regex: search, $options: "i" } }
      ];
    }

    // Date filter
    if (fromDate || toDate) {
      query.timestamp = {};
      
      if (fromDate) {
        query.timestamp.$gte = new Date(fromDate);           // from start of day
      }
      
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);                   // till end of day
        query.timestamp.$lte = endDate;
      }
    }

    const logs = await Log.find(query)
      .populate("userId", "fullName email role")
      .populate("performedBy", "fullName")
      .sort({ timestamp: -1 })
      .limit(100);

    res.json({
      success: true,
      count: logs.length,
      logs: logs.map(log => ({
        id: log._id,
        action: log.action,
        details: log.details,
        user: log.userId 
          ? `${log.userId.fullName} (${log.userId.email})` 
          : "System",
        performedBy: log.performedBy ? log.performedBy.fullName : "System",
        timestamp: log.timestamp
      }))
    });
  } catch (error) {
    console.error("GET LOGS ERROR:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching logs" 
    });
  }
};

const getSystemMonitoring = async (req, res) => {
  try {
    const uptime = process.uptime(); // in seconds
    const uptimeHours = Math.floor(uptime / 3600);
    const uptimeMinutes = Math.floor((uptime % 3600) / 60);

    const memoryUsage = process.memoryUsage();
    const totalMemory = (memoryUsage.heapTotal / 1024 / 1024).toFixed(2) + " MB";
    const usedMemory = (memoryUsage.heapUsed / 1024 / 1024).toFixed(2) + " MB";

    // Basic system health
    const health = {
      status: "Healthy",
      uptime: `${uptimeHours}h ${uptimeMinutes}m`,
      memory: {
        used: usedMemory,
        total: totalMemory,
        percentage: ((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100).toFixed(1) + "%"
      },
      nodeVersion: process.version,
      platform: process.platform,
      activeConnections: "N/A", 
      lastRestart: new Date(Date.now() - uptime * 1000).toLocaleString()
    };

    res.json({
      success: true,
      health
    });
  } catch (error) {
    console.error("System Monitoring Error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch system monitoring data" 
    });
  }
};

// src/controllers/adminController.js

const Connection = require("../models/Connection");   // Make sure this is imported

// ====================== ASSIGN SENIOR TO CAREGIVER ======================
const assignSeniorToCaregiver = async (req, res) => {
  try {
    const { seniorId, caregiverId } = req.body;

    if (!seniorId || !caregiverId) {
      return res.status(400).json({ success: false, message: "Senior ID and Caregiver ID are required" });
    }

    // Check if users exist and have correct roles
    const senior = await User.findById(seniorId);
    const caregiver = await User.findById(caregiverId);

    if (!senior || senior.role !== "Senior") {
      return res.status(400).json({ success: false, message: "Invalid Senior ID" });
    }
    if (!caregiver || caregiver.role !== "Caregiver") {
      return res.status(400).json({ success: false, message: "Invalid Caregiver ID" });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({ seniorId, caregiverId });

    // If it already exists, update it instead of blocking the assignment
    if (existingConnection) {
      existingConnection.status = "accepted";           // Make sure existing connection becomes accepted
      existingConnection.requestedBy = "admin";         // Mark as created/approved by admin
      existingConnection.permissions = {
        receiveAlerts: true,
        viewProfile: true,
        viewMedications: true,
        manageMedications: true                         // Admin gives full permission
      };

      await existingConnection.save();

      return res.json({
        success: true,
        message: "Existing connection updated to accepted",
        connection: existingConnection
      });
    }

    // Create new connection (Admin is forcing acceptance)
    const newConnection = new Connection({
      seniorId,
      caregiverId,
      status: "accepted",           // Admin directly approves
      requestedBy: "admin",         // Mark as created by admin
      permissions: {
        receiveAlerts: true,
        viewProfile: true,
        viewMedications: true,
        manageMedications: true     // Admin gives full permission
      }
    });

    await newConnection.save();

    res.json({ 
      success: true, 
      message: "Senior successfully assigned to Caregiver",
      connection: newConnection 
    });

  } catch (error) {
    console.error("ASSIGN SENIOR ERROR:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while assigning connection",
      error: error.message 
    });
  }
};

// ====================== REMOVE CONNECTION ======================
const removeSeniorFromCaregiver = async (req, res) => {
  try {
    const { seniorId, caregiverId } = req.body;

    const result = await Connection.findOneAndDelete({ seniorId, caregiverId });

    if (!result) {
      return res.status(404).json({ success: false, message: "Connection not found" });
    }

    res.json({ 
      success: true, 
      message: "Connection removed successfully" 
    });

  } catch (error) {
    console.error("REMOVE CONNECTION ERROR:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while removing connection" 
    });
  }
};

// Add this function at the bottom
const getConnections = async (req, res) => {
  try {
    const connections = await Connection.find({ status: "accepted" })
      .populate("seniorId", "fullName email")
      .populate("caregiverId", "fullName email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      connections: connections.map(conn => ({
        seniorId: conn.seniorId._id,
        seniorName: conn.seniorId.fullName,
        seniorEmail: conn.seniorId.email,
        caregiverId: conn.caregiverId._id,
        caregiverName: conn.caregiverId.fullName,
        caregiverEmail: conn.caregiverId.email,
        createdAt: conn.createdAt
      }))
    });
  } catch (error) {
    console.error("GET CONNECTIONS ERROR:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    await User.findByIdAndDelete(id);
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// Create admin account (admin-only)
const createAdmin = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: "Please fill in all required fields." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "A user with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "Admin",
    });

    res.status(201).json({
      success: true,
      message: "Admin account created successfully",
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = {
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
};