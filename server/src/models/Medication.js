const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
  {
    seniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    dose: {
      type: String,
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    duration: {
      type: String,
      required: true,
    },

    instructions: {
      type: String,
      required: true,
    },

    // some medications are taken more than once a day and so we store this as an array.
    dailyReminders: [
      {
        time: {
          type: String,
          required: true,
        },

        status: {
          type: String,
          enum: ["pending", "taken", "missed"],
          default: "pending",
        },

        note: {
          type: String,
          default: "",
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

const Medication = mongoose.model("Medication", medicationSchema);

module.exports = Medication; 