require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../models");

const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../services/token.service");

// Register Logic
exports.register = async (req, res) => {
  const { accountType, confirmPassword, agreeTerms, ...data } = req.body;

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await db.User.create({
      ...data,
      password: hashedPassword,
      role: accountType, // "customer" or "owner"
      // Keep owner fields if accountType is owner
      licenseNumber: accountType === "owner" ? data.licenseNumber : null,
      address: accountType === "owner" ? data.address : null,
    });

    return res.status(201).json({
      message:
        accountType === "owner"
          ? "Vehicle owner registered successfully"
          : "Customer registered successfully",
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login Logic
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await db.User.findOne({ where: { email } });

    // User not found
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 401;
      throw error;
    }

    // Block deactivated users
    if (user.status === "deactivated") {
      const error = new Error("Account is deactivated");
      error.statusCode = 403;
      throw error;
    }

    // Pending user
    if (user.role === "owner" && user.status === "pending") {
      const error = new Error("Owner account pending approval");
      error.statusCode = 403;
      throw error;
    }

    // Compare password from bcrypt
    const isEqual = await bcrypt.compare(password, user.password);
    if (!isEqual) {
      const error = new Error("Wrong password");
      error.statusCode = 401;
      throw error;
    }

    // Generate tokens
    const payload = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Send refresh token as HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Send access token + user info
    return res.status(200).json({
      message: "Login successful",
      token: accessToken,
      refreshToken,
      userId: user.id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

// refresh token logic
exports.refreshToken = (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) return res.status(401).json({ message: "Refresh token missing" });

  try {
    const decodedToken = verifyRefreshToken(token); // call service
    const newAccessToken = generateAccessToken(decodedToken);
    res.status(200).json({ token: newAccessToken });
  } catch (err) {
    res.status(403).json({ message: err.message });
  }
};
