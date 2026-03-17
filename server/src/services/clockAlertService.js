const Medication = require("../models/Medication");
const Checkin = require("../models/Checkin");
const Alert = require("../models/Alert");
const Connection = require("../models/Connection");

// Returns current time as "HH:mm" string
const getCurrentTimeString = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
};

// Checks for missed medication reminders and creates alerts for caregivers
const checkMissedMedications = async () => {
  const currentTime = getCurrentTimeString();

  const medications = await Medication.find({
    "dailyReminders.status": "pending",
  });

  const alerts = [];

  for (const medication of medications) {
    for (const reminder of medication.dailyReminders) {
      if (reminder.status === "pending" && reminder.time <= currentTime) {
        // Build the exact datetime the reminder was due
        const [hours, minutes] = reminder.time.split(":").map(Number);
        const missedAt = new Date();
        missedAt.setHours(hours, minutes, 0, 0);

        const alert = await Alert.create({
          seniorId: medication.seniorId,
          caregiverId: medication.caregiverId,
          type: "missed_medication",
          message: `${medication.name} reminder at ${reminder.time} was missed`,
          priority: "high",
          missedAt,
          medicationName: medication.name,
          medicationId: medication._id,
        });
        alerts.push(alert);
      }
    }
  }

  return alerts;
};

// Checks for seniors who missed their daily check-in and creates alerts for caregivers
const checkMissedCheckins = async (deadlineTime = "10:00") => {
  const currentTime = getCurrentTimeString();

  if (currentTime < deadlineTime) {
    return [];
  }

  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const connections = await Connection.find({
    status: "accepted",
    "permissions.receiveAlerts": true,
  });

  const alerts = [];
  const processedSeniors = new Set();

  for (const connection of connections) {
    const seniorId = connection.seniorId.toString();

    if (processedSeniors.has(seniorId)) continue;

    const todayCheckin = await Checkin.findOne({
      seniorId: connection.seniorId,
      submittedAt: { $gte: startOfDay, $lte: endOfDay },
    });

    if (!todayCheckin) {
      const alert = await Alert.create({
        seniorId: connection.seniorId,
        caregiverId: connection.caregiverId,
        type: "missed_checkin",
        message: "Senior has not submitted their daily check-in",
        priority: "medium",
      });
      alerts.push(alert);
      processedSeniors.add(seniorId);
    }
  }

  return alerts;
};

module.exports = { checkMissedMedications, checkMissedCheckins };
