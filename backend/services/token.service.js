require("dotenv").config();
const jwt = require("jsonwebtoken");

// Generate Access Token
exports.generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "7d" },
  );
};

// // Generate Refresh Token
// exports.generateRefreshToken = (user) => {
//   return jwt.sign(
//     {
//       userId: user.id,
//       email: user.email,
//       role: user.role,
//       status: user.status,
//     },
//     process.env.REFRESH_TOKEN_SECRET,
//     { expiresIn: "7d" },
//   );
// };

// Verify Access Token
exports.verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
};

// // Verify Refresh Token
// exports.verifyRefreshToken = (token) => {
//   return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
// };
