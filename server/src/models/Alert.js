const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
{
    seniorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    caregiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    type: {
        type: String,
        enum: ["missed_checkin", "missed_medication", "sos", "medication_taken"],
        required: true
    },

    message: {
        type: String,
        required: true
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high", "urgent"],
        default: "medium"
    },

    //whether the caregiver has read the alert
    isRead: {
        type: Boolean,
        default: false
    },

    // the exact date/time the medication reminder was missed
    missedAt: {
        type: Date,
        default: null
    },

    // name of the medication that was missed (for missed_medication alerts)
    medicationName: {
        type: String,
        default: null
    },

    // reference to the medication so the current name can always be fetched
    medicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medication",
        default: null
    }
},
{
    timestamps: true
}
);

const Alert = mongoose.model("Alert", alertSchema);

module.exports = Alert;