
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {

  try {

    // 1. Read Authorization header

    const authHeader = req.headers.authorization;


    // 2. Check Bearer Token

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {

      return res.status(401).json({

        success: false,

        message: "Access denied. Bearer token required."

      });

    }


    const token = authHeader.split(" ")[1];


    // 3. Verify JWT

    const decoded = jwt.verify(

      token,

      process.env.JWT_SECRET

    );


    // 4. Find user

    const user = await User.findById(decoded.userId);


    if (!user) {

      return res.status(401).json({

        success: false,

        message: "User account not found"

      });

    }


    // 5. Check token version

    if (decoded.tokenVersion !== user.tokenVersion) {

      return res.status(401).json({

        success: false,

        message: "Session expired. Please login again."

      });

    }


    // 6. Attach user to request

    req.user = {

      id: user._id,

      name: user.name,

      email: user.email,

      role: user.role

    };


    next();


  } catch (error) {

    return res.status(401).json({

      success: false,

      message: "Invalid or expired token"

    });

  }

};


module.exports = protect;
