const Log = require("../models/Log");  

const createLog = async (action, userId, details, performedBy = null) => {
  try {
    const logEntry = new Log({
      action,
      userId,
      details,
      performedBy,        // who performed the action (Admin ID or null)
      timestamp: new Date()
    });

    await logEntry.save();
    console.log(`[LOG] ${action}: ${details}`);
  } catch (error) {
    console.error("Logging failed:", error);
  }
};

module.exports = { createLog };