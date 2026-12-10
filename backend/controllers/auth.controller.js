
const generateResetToken = require("../utils/generateResetToken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");


// ======================================
// GENERATE JWT TOKEN
// ======================================

const generateToken = (user) => {

  return jwt.sign(
    {
      userId: user._id,
      tokenVersion: user.tokenVersion
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );

};


// ======================================
// F1: USER REGISTRATION
// ======================================

exports.register = async (req, res) => {

  try {

    const { name, email, password } = req.body;


    // 1. Check required fields

    if (!name || !email || !password) {

      return res.status(400).json({

        success: false,

        message: "Name, email and password are required"

      });

    }


    // 2. Validate password length

    if (password.length < 8) {

      return res.status(400).json({

        success: false,

        message: "Password must be at least 8 characters"

      });

    }


    // 3. Normalize email

    const normalizedEmail = email.trim().toLowerCase();


    // 4. Check existing email

    const existingUser = await User.findOne({

      email: normalizedEmail

    });

    if (existingUser) {

      return res.status(409).json({

        success: false,

        message: "Email already registered"

      });

    }


    // 5. Create user

    // Password will be hashed automatically
    // by the pre-save middleware in User.js.

    const user = await User.create({

      name: name.trim(),

      email: normalizedEmail,

      password: password,

      role: "user"

    });


    // 6. Send response without password

    return res.status(201).json({

      success: true,

      message: "Registration successful",

      user: {

        id: user._id,

        name: user.name,

        email: user.email,

        role: user.role

      }

    });


  } catch (error) {

    // Handle duplicate email race condition

    if (error.code === 11000) {

      return res.status(409).json({

        success: false,

        message: "Email already registered"

      });

    }

    console.error("Registration Error:", error);

    return res.status(500).json({

      success: false,

      message: "Server error during registration"

    });

  }

};


// ======================================
// F1: USER LOGIN
// ======================================

exports.login = async (req, res) => {

  try {

    const { email, password } = req.body;


    // 1. Check required fields

    if (!email || !password) {

      return res.status(400).json({

        success: false,

        message: "Email and password are required"

      });

    }


    // 2. Find user

    // Password is normally hidden because
    // User.js uses select: false.

    const user = await User.findOne({

      email: email.trim().toLowerCase()

    }).select("+password");


    // 3. Check account and password

    if (!user) {

      return res.status(401).json({

        success: false,

        message: "Invalid email or password"

      });

    }


    const isPasswordCorrect = await user.comparePassword(password);


    if (!isPasswordCorrect) {

      return res.status(401).json({

        success: false,

        message: "Invalid email or password"

      });

    }


    // 4. Generate JWT

    const token = generateToken(user);


    // 5. Return token and user information

    return res.status(200).json({

      success: true,

      message: "Login successful",

      token: token,

      user: {

        id: user._id,

        name: user.name,

        email: user.email,

        role: user.role

      }

    });


  } catch (error) {

    console.error("Login Error:", error);

    return res.status(500).json({

      success: false,

      message: "Server error during login"

    });

  }

};


// ======================================
// GET CURRENT LOGGED-IN USER
// ======================================

exports.getMe = async (req, res) => {

  return res.status(200).json({

    success: true,

    user: req.user

  });

};

// ======================================
// F2: FORGOT PASSWORD
// ======================================

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address"
      });
    }

    const { resetToken, resetTokenHash } = generateResetToken();
    const resetURL = new URL(
      `/reset-password/${resetToken}`,
      process.env.CLIENT_URL || "http://localhost:5173"
    ).toString();

    // Replacing the hash also invalidates any previously issued reset link.
    // Updating only these fields avoids overwriting concurrent password changes.
    const user = await User.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          resetPasswordTokenHash: resetTokenHash,
          resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000)
        }
      }
    );

    if (user) {
      // Local lab delivery: only the hash is stored, never the raw token.
      // Replace this with email delivery before deploying to real users.
      console.log(`PASSWORD RESET LINK (valid for 15 minutes)\n${resetURL}`);
    }

    // Identical status and body avoid revealing whether an address is registered.
    return res.status(200).json({
      success: true,
      message: "If an account exists with that email, a password reset link has been generated."
    });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while requesting password reset"
    });
  }
};

// ======================================
// F2: RESET PASSWORD
// ======================================

exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body || {};

    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "New password is required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
    }

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token"
      });
    }

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Query updates do not run User.js's pre-save hook, so hash explicitly.
    const passwordHash = await bcrypt.hash(password, 12);

    // Consume the unexpired token and change the password in one atomic update.
    // Concurrent requests using the same token cannot both succeed.
    const user = await User.findOneAndUpdate(
      {
        resetPasswordTokenHash: resetTokenHash,
        resetPasswordExpires: { $gt: new Date() }
      },
      {
        $set: { password: passwordHash },
        $unset: { resetPasswordTokenHash: 1, resetPasswordExpires: 1 },
        $inc: { tokenVersion: 1 }
      },
      { runValidators: true }
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login with your new password."
    });
  } catch (error) {
    console.error("Reset Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password"
    });
  }
};
