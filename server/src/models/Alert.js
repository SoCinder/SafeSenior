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
        enum: ["sos", "missed_medication", "taken_medication", "missed_checkin", "checkin_request"],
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
    }
},
{
    timestamps: true
}
);

const Alert = mongoose.model("Alert", alertSchema);

module.exports = Alert;