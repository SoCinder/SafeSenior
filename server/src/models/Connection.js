// import mongoose so we can create a schema and model
const mongoose = require("mongoose");

// create the schema for connections between seniors and caregivers
const connectionSchema = new mongoose.Schema(
{
    // store the senior user's id
    seniorId: {
        // use MongoDB ObjectId type
        type: mongoose.Schema.Types.ObjectId,

        // reference the User model
        ref: "User",

        // this field is required
        required: true
    },

    // store the caregiver user's id
    caregiverId: {
        // use MongoDB ObjectId type
        type: mongoose.Schema.Types.ObjectId,

        // reference the User model
        ref: "User",

        // this field is required
        required: true
    },

    // store the current status of the connection
    status: {
        // this is a string field
        type: String,

        // only allow these values
        enum: ["pending", "accepted", "rejected"],

        // default value when a request is first created
        default: "pending"
    },

    // store who sent the request
    requestedBy: {
        // this is a string field
        type: String,

        // only allow these values
        enum: ["senior", "caregiver"],

        // this field is required
        required: true
    },

    // store what permissions the caregiver has
    permissions: {
        // can the caregiver receive alerts for this senior
        receiveAlerts: {
            type: Boolean,
            default: true
        },

        // can the caregiver view the senior's profile
        viewProfile: {
            type: Boolean,
            default: true
        },

        // can the caregiver view the senior's medications
        viewMedications: {
            type: Boolean,
            default: true
        },

        // can the caregiver manage the senior's medications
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

// create the Connection model from the schema
const Connection = mongoose.model("Connection", connectionSchema);

// export the model so other files can use it
module.exports = Connection;