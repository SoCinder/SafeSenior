const mongoose = require("mongoose");

//create the schema for all users in the system
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["Senior", "Caregiver", "Admin"],
      required: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    emergencyContactName: {
      type: String,
      default: "",
      trim: true,
    },

    emergencyContactPhone: {
      type: String,
      default: "",
      trim: true,
    },

    isActive: { 
      type: Boolean, 
      default: true 
    },

    profilePicture: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  {
    //automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
