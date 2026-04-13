require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../models");
const jwt = require("jsonwebtoken");
const { sendResetEmail } = require("../services/mail.service");
const { generateAccessToken } = require("../services/token.service");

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
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = generateAccessToken(payload);

    return res.status(200).json({
      message: "Login successful",
      token: accessToken,
      userId: user.id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      image: user.image,
      role: user.role,
      status: user.status,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

// Forgot Password
exports.forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await db.User.findOne({ where: { email } });

    if (!user) {
      return res.status(200).json({
        message: "If an account exists for that email, a reset link has been sent",
      });
    }

    if (!process.env.ACCESS_TOKEN_SECRET) {
      return res.status(500).json({
        message: "Password reset is not configured properly",
      });
    }

    const resetToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" },
    );

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${frontendUrl}/reset-password/${resetToken}`;

    await sendResetEmail(user.email, resetLink);

    return res.status(200).json({
      message: "If an account exists for that email, a reset link has been sent",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to send reset email",
    });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    let decodedToken;

    try {
      decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const user = await db.User.findByPk(decodedToken.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      message: "Password reset successful",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to reset password",
    });
  }
};
