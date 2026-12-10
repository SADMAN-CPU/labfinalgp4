
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ["user", "agent", "admin"],
      default: "user"
    },

    // F2 fields
    resetPasswordTokenHash: {
      type: String,
      select: false
    },

    resetPasswordExpires: {
      type: Date,
      select: false
    },

    // Used to invalidate old JWT sessions
    tokenVersion: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true,
    collection: "users"
  }
);


// Automatically hash password before saving
userSchema.pre("save", async function () {

  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(
    this.password,
    12
  );

});


// Compare entered password with hashed password
userSchema.methods.comparePassword = function (enteredPassword) {

  return bcrypt.compare(
    enteredPassword,
    this.password
  );

};


module.exports = mongoose.model("User", userSchema);

