// import express
const express = require("express");

// create a router
const router = express.Router();

// import controller functions
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

// get all users
router.get("/", getAllUsers);

// get one user by id
router.get("/:id", getUserById);

// create a new user
router.post("/", createUser);

// update a user by id
router.put("/:id", updateUser);

// delete a user by id
router.delete("/:id", deleteUser);

// export the router
module.exports = router;