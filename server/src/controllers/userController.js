// import the User model
const User = require("../models/User");

// get all users
const getAllUsers = async (req, res) => {
  try {
    // find all users in the database
    const users = await User.find();

    // send the users back
    res.status(200).json(users);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// get one user by id
const getUserById = async (req, res) => {
  try {
    // find the user by the id from the URL
    const user = await User.findById(req.params.id);

    // if the user does not exist, return 404
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // send the user back
    res.status(200).json(user);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// create a new user
const createUser = async (req, res) => {
  try {
    // create a new user using the request body
    const newUser = new User(req.body);

    // save the user to the database
    const savedUser = await newUser.save();

    // send the saved user back
    res.status(201).json(savedUser);
  } catch (error) {
    // send an error message if validation fails
    res.status(400).json({ message: error.message });
  }
};

// update a user by id
const updateUser = async (req, res) => {
  try {
    // find the user and update it
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    // if the user does not exist, return 404
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // send the updated user back
    res.status(200).json(updatedUser);
  } catch (error) {
    // send an error message if something goes wrong
    res.status(400).json({ message: error.message });
  }
};

// delete a user by id
const deleteUser = async (req, res) => {
  try {
    // find the user and delete it
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    // if the user does not exist, return 404
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // send a success message
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    // send an error message if something goes wrong
    res.status(500).json({ message: error.message });
  }
};

// export all controller functions
module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};