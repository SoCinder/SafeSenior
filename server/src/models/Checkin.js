const mongoose = require("mongoose");

const checkinSchema = new mongoose.Schema(
{
    //store the senior user's id
    seniorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    //store the check-in status
    status: {
        type: String,
        
        //only allow these values
        enum: ["All Good", "Not Feeling Good"],
        required: true
    },

    //optional notes entered by the senior
    notes: {
        type: String,
        default: ""
    },

    //store when the check-in was submitted
    submittedAt: {
        type: Date,
        default: Date.now
    }
},
{
    //automatically add createdAt and updatedAt
    timestamps: true
}
);

const Checkin = mongoose.model("Checkin", checkinSchema);

module.exports = Checkin;