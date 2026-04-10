const Log = require("../models/Log");  

const createLog = async (action, userId, details, performedBy = null) => {
  try {
    const logEntry = new Log({
      action,
      userId,
      details,
      performedBy,        
      timestamp: new Date()
    });

    await logEntry.save();
    console.log(`[LOG] ${action}: ${details}`);

    // Keep only the latest 100 logs (10 pages × 10 items)
    const count = await Log.countDocuments();
    if (count > 100) {
      const oldest = await Log.find().sort({ timestamp: 1 }).limit(count - 100).select("_id");
      await Log.deleteMany({ _id: { $in: oldest.map(l => l._id) } });
    }
  } catch (error) {
    console.error("Logging failed:", error);
  }
};

module.exports = { createLog };