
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
