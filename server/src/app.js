const express = require("express");

const cors = require("cors");
const authRoutes = require("./routes/authRoutes");

const userRoutes = require("./routes/userRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const checkinRoutes = require("./routes/checkinRoutes");
const alertRoutes = require("./routes/alertRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "SafeSenior API is running" });
});

app.use("/api/users", uploadRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/checkins", checkinRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/medications", medicationRoutes); 
app.use("/api/admin", adminRoutes);

module.exports = app;