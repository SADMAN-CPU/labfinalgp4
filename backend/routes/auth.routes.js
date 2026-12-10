
const express = require("express");

const router = express.Router();

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword
} = require("../controllers/auth.controller");

const protect = require("../middleware/auth.middleware");


// F1: Public routes

router.post("/register", register);

router.post("/login", login);


// F2: Password reset routes

router.post("/forgot-password", forgotPassword);

router.post("/reset-password/:token", resetPassword);


// Protected route

router.get("/me", protect, getMe);


module.exports = router;
