const db = require("../models");
const bcrypt = require("bcrypt");

// Get customer profile
exports.getCustomerProfile = async (req, res, next) => {
  try {
    const customer = await db.User.findOne({
      where: {
        id: req.userId,
        role: "customer",
      },
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "phone",
        "image",
        "role",
        "status",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    return res.status(200).json({ customer });
  } catch (err) {
    next(err);
  }
};

// Update customer profile
exports.updateCustomerProfile = async (req, res, next) => {
  try {
    const customer = await db.User.findOne({
      where: {
        id: req.userId,
        role: "customer",
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const { firstName, lastName, email, phone, image } = req.body;

    if (email && email !== customer.email) {
      const existingEmail = await db.User.findOne({
        where: { email },
      });

      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    await customer.update({
      firstName: firstName ?? customer.firstName,
      lastName: lastName ?? customer.lastName,
      email: email ?? customer.email,
      phone: phone ?? customer.phone,
      image: image ?? customer.image,
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      customer: {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        image: customer.image,
        role: customer.role,
        status: customer.status,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Change customer password
exports.changeCustomerPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message:
          "Current password, new password, and confirm password are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters",
      });
    }

    const customer = await db.User.findOne({
      where: {
        id: req.userId,
        role: "customer",
      },
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, customer.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const sameAsOld = await bcrypt.compare(newPassword, customer.password);
    if (sameAsOld) {
      return res.status(400).json({
        message: "New password cannot be the same as current password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await customer.update({
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (err) {
    next(err);
  }
};
