// import mongoose so we can create a schema and model
const mongoose = require("mongoose");

// create the schema for alerts/notifications
const alertSchema = new mongoose.Schema(
{
    // store the senior related to this alert
    seniorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // store the caregiver who will receive the alert
    caregiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // type of alert
    type: {
        type: String,
        enum: ["missed_checkin", "missed_medication", "sos"],
        required: true
    },

    // message shown in the notification
    message: {
        type: String,
        required: true
    },

    // alert priority level
    priority: {
        type: String,
        enum: ["low", "medium", "high", "urgent"],
        default: "medium"
    },

    // whether the caregiver has read the alert
    isRead: {
        type: Boolean,
        default: false
    }
},
{
    // automatically add createdAt and updatedAt
    timestamps: true
}
);

// create the Alert model
const Alert = mongoose.model("Alert", alertSchema);

// export the model
module.exports = Alert;