// import mongoose so we can create a schema and model
const mongoose = require("mongoose");

// create the schema for daily check-ins
const checkinSchema = new mongoose.Schema(
{
    // store the senior user's id
    seniorId: {
        // this is a MongoDB ObjectId
        type: mongoose.Schema.Types.ObjectId,

        // reference the User model
        ref: "User",

        // this field is required
        required: true
    },

    // store the check-in status
    status: {
        // this is a string
        type: String,

        // only allow these values
        enum: ["All Good", "Not Feeling Good"],

        // this field is required
        required: true
    },

    // optional notes entered by the senior
    notes: {
        type: String,
        default: ""
    },

    // store when the check-in was submitted
    submittedAt: {
        type: Date,
        default: Date.now
    }
},
{
    // automatically add createdAt and updatedAt
    timestamps: true
}
);

// create the Checkin model from the schema
const Checkin = mongoose.model("Checkin", checkinSchema);

// export the model
module.exports = Checkin;