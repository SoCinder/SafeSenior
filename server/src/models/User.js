const mongoose = require("mongoose");

// create the schema for all users in the system
const userSchema = new mongoose.Schema(
  {
    // store the user's full name
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    // store the user's email address
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    // store the user's password
    password: {
      type: String,
      required: true,
    },

    // store the user's role
    role: {
      type: String,
      enum: ["Senior", "Caregiver", "Admin"],
      required: true,
    },

    // store the user's phone number
    phone: {
      type: String,
      default: "",
      trim: true,
    },

    // store the emergency contact name
    emergencyContactName: {
      type: String,
      default: "",
      trim: true,
    },

    // store the emergency contact phone number
    emergencyContactPhone: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    // automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

// create the User model from the schema
const User = mongoose.model("User", userSchema);

// export the model
module.exports = User;