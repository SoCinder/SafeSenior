const express = require("express");
const cors = require("cors");
const sosRoutes = require("./routes/sosRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "SafeSenior API is running" });
});

// SOS routes
app.use("/api", sosRoutes);

module.exports = app;