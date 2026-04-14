const express = require("express");
const rateLimit = require("express-rate-limit");
const {
    registerUser,
    loginUser,
    forgotPassword,
    changePassword,
    getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Rate limiter for auth endpoints: 10 attempts per 15 minutes per IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: "Too many attempts. Please try again after 15 minutes." },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/change-password", protect, changePassword);
router.get("/me", protect, getMe);

module.exports = router;