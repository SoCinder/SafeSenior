// import express
const express = require("express");

// import cors
const cors = require("cors");

// import route files
const userRoutes = require("./routes/userRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const checkinRoutes = require("./routes/checkinRoutes");
const alertRoutes = require("./routes/alertRoutes");

// create the express app
const app = express();

// middleware
app.use(cors());
app.use(express.json());

// test route
app.get("/", (req, res) => {
    res.json({ message: "SafeSenior API is running" });
});

// register routes
app.use("/api/users", userRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/checkins", checkinRoutes);
app.use("/api/alerts", alertRoutes);

// export app
module.exports = app;