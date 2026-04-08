const mongoose = require("mongoose");

const connectionSchema = new mongoose.Schema(
{
    seniorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    //store the caregiver user's id
    caregiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    //store the current status of the connection
    status: {
        type: String,
        //only allow these values
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
    },

    //store who sent the request
    requestedBy: {
        type: String,
        
        //only allow these values
        enum: ["senior", "caregiver", "admin"],
        required: true
    },

    //store what permissions the caregiver has
    permissions: {
        receiveAlerts: {
            type: Boolean,
            default: true
        },

        viewProfile: {
            type: Boolean,
            default: true
        },

        viewMedications: {
            type: Boolean,
            default: true
        },

        manageMedications: {
            type: Boolean,
            default: false
        }
    }
},
{
    // automatically add createdAt and updatedAt fields
    timestamps: true
}
);

const Connection = mongoose.model("Connection", connectionSchema);

module.exports = Connection;