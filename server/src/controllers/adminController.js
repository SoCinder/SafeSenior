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

// Update user (role + active status)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { role, isActive },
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
      activeConnections: "N/A", // Can be improved later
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

module.exports = {
  getAllUsers,
  updateUser,
  resetUserPassword,
  getStats,
  getLogs,
  getSystemMonitoring
};