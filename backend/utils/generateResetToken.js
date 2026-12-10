
const crypto = require("crypto");

const generateResetToken = () => {

  // Generate a secure random token
  const resetToken = crypto
    .randomBytes(32)
    .toString("hex");

  // Hash the token before saving in database
  const resetTokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  return {
    resetToken,
    resetTokenHash
  };

};

module.exports = generateResetToken;
