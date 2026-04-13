const db = require("../models");
const { Op } = require("sequelize");
const bcrypt = require("bcrypt");

exports.getAllVehiclesForAdmin = async (req, res, next) => {
  try {
    const vehicles = await db.Vehicle.findAll({
      include: [
        {
          model: db.User,
          as: "owner",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ vehicles });
  } catch (err) {
    next(err);
  }
};

exports.updateVehicleApprovalStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approvalStatus } = req.body;

    if (!["approved", "rejected", "pending"].includes(approvalStatus)) {
      return res.status(400).json({
        message: "approvalStatus must be approved, rejected, or pending",
      });
    }

    const vehicle = await db.Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    await vehicle.update({ approvalStatus });

    return res.status(200).json({
      message: `Vehicle ${approvalStatus} successfully`,
      vehicle,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAdminDashboard = async (req, res, next) => {
  try {
    const users = await db.User.findAll({
      order: [["createdAt", "DESC"]],
    });

    const vehicles = await db.Vehicle.findAll({
      order: [["createdAt", "DESC"]],
    });

    const bookings = await db.Booking.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          attributes: ["id", "title", "city"],
        },
        {
          model: db.User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const totalUsers = users.length;
    const totalOwners = users.filter((u) => u.role === "owner").length;
    const totalCustomers = users.filter((u) => u.role === "customer").length;
    const totalAdmins = users.filter((u) => u.role === "admin").length;

    const totalVehicles = vehicles.length;
    const pendingVehicles = vehicles.filter(
      (v) => v.approvalStatus === "pending",
    ).length;
    const approvedVehicles = vehicles.filter(
      (v) => v.approvalStatus === "approved",
    ).length;
    const rejectedVehicles = vehicles.filter(
      (v) => v.approvalStatus === "rejected",
    ).length;

    const totalBookings = bookings.length;
    const completedBookings = bookings.filter(
      (b) => b.status === "completed",
    ).length;
    const pendingBookings = bookings.filter(
      (b) => b.status === "pending",
    ).length;
    const acceptedBookings = bookings.filter(
      (b) => b.status === "accepted",
    ).length;
    const cancelledBookings = bookings.filter(
      (b) => b.status === "cancelled",
    ).length;
    const rejectedBookings = bookings.filter(
      (b) => b.status === "rejected",
    ).length;
    const paidBookings = bookings.filter((b) => b.paymentStatus === "paid").length;
    const refundedBookings = bookings.filter(
      (b) => b.paymentStatus === "refunded",
    ).length;
    const onlinePayments = bookings.filter(
      (b) => b.paymentMethod === "online",
    ).length;
    const cashPayments = bookings.filter((b) => b.paymentMethod === "cash").length;
    const noPaymentSelected = bookings.filter((b) => !b.paymentMethod).length;

    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);
    const refundedAmount = bookings
      .filter((b) => b.paymentStatus === "refunded")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);
    const netRevenue = totalRevenue - refundedAmount;
    const cancellationRate = totalBookings
      ? Number(((cancelledBookings / totalBookings) * 100).toFixed(1))
      : 0;

    const recentUsers = users.slice(0, 5).map((user) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
    }));

    const recentBookings = bookings.slice(0, 5).map((booking) => ({
      id: booking.id,
      startDate: booking.startDate,
      endDate: booking.endDate,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      grandTotal: booking.grandTotal,
      createdAt: booking.createdAt,
      vehicle: booking.vehicle
        ? {
            id: booking.vehicle.id,
            title: booking.vehicle.title,
          }
        : null,
      customer: booking.customer
        ? {
            id: booking.customer.id,
            firstName: booking.customer.firstName,
            lastName: booking.customer.lastName,
            email: booking.customer.email,
          }
        : null,
    }));

    // Monthly booking trend
    const monthMap = {};
    const revenueMonthMap = {};
    const vehiclePerformanceMap = {};
    const cityDemandMap = {};
    bookings.forEach((booking) => {
      const d = new Date(booking.createdAt);
      if (Number.isNaN(d.getTime())) return;

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthMap[key] = (monthMap[key] || 0) + 1;

      if (booking.paymentStatus === "paid") {
        revenueMonthMap[key] =
          (revenueMonthMap[key] || 0) + Number(booking.grandTotal || 0);
      }

      const vehicleId = booking.vehicle?.id;
      if (vehicleId) {
        const vehicleKey = String(vehicleId);
        if (!vehiclePerformanceMap[vehicleKey]) {
          vehiclePerformanceMap[vehicleKey] = {
            vehicleId,
            title: booking.vehicle?.title || `Vehicle #${vehicleId}`,
            bookings: 0,
            completedTrips: 0,
            cancelledTrips: 0,
            revenue: 0,
          };
        }

        vehiclePerformanceMap[vehicleKey].bookings += 1;
        if (booking.status === "completed") {
          vehiclePerformanceMap[vehicleKey].completedTrips += 1;
        }
        if (booking.status === "cancelled") {
          vehiclePerformanceMap[vehicleKey].cancelledTrips += 1;
        }
        if (booking.paymentStatus === "paid") {
          vehiclePerformanceMap[vehicleKey].revenue += Number(
            booking.grandTotal || 0,
          );
        }
      }

      const city = String(booking.vehicle?.city || "").trim();
      if (city) {
        if (!cityDemandMap[city]) {
          cityDemandMap[city] = {
            city,
            bookings: 0,
            revenue: 0,
          };
        }

        cityDemandMap[city].bookings += 1;
        if (booking.paymentStatus === "paid") {
          cityDemandMap[city].revenue += Number(booking.grandTotal || 0);
        }
      }
    });

    const bookingTrend = Object.entries(monthMap)
      .map(([monthKey, bookingsCount]) => {
        const [year, month] = monthKey.split("-");
        const date = new Date(Number(year), Number(month) - 1, 1);
        const label = date.toLocaleString("default", {
          month: "short",
          year: "2-digit",
        });

        return {
          monthKey,
          month: label,
          bookings: bookingsCount,
        };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-6);

    const revenueTrend = Object.entries(revenueMonthMap)
      .map(([monthKey, revenue]) => {
        const [year, month] = monthKey.split("-");
        const date = new Date(Number(year), Number(month) - 1, 1);
        const label = date.toLocaleString("default", {
          month: "short",
          year: "2-digit",
        });

        return {
          monthKey,
          month: label,
          revenue: Number(revenue.toFixed(2)),
        };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-6);

    // Vehicle approval pie data
    const vehicleApprovalData = [
      { name: "Approved", value: approvedVehicles },
      { name: "Pending", value: pendingVehicles },
      { name: "Rejected", value: rejectedVehicles },
    ];

    const bookingStatusData = [
      { name: "Pending", value: pendingBookings },
      { name: "Accepted", value: acceptedBookings },
      { name: "Completed", value: completedBookings },
      { name: "Cancelled", value: cancelledBookings },
      { name: "Rejected", value: rejectedBookings },
    ];

    const paymentMethodData = [
      { name: "Online", value: onlinePayments },
      { name: "Cash", value: cashPayments },
      { name: "Not Selected", value: noPaymentSelected },
    ];

    const topVehicles = Object.values(vehiclePerformanceMap)
      .sort((a, b) => {
        if (b.bookings !== a.bookings) return b.bookings - a.bookings;
        return b.revenue - a.revenue;
      })
      .slice(0, 5);

    const cityDemand = Object.values(cityDemandMap)
      .sort((a, b) => {
        if (b.bookings !== a.bookings) return b.bookings - a.bookings;
        return b.revenue - a.revenue;
      })
      .slice(0, 5);

    return res.status(200).json({
      stats: {
        totalUsers,
        totalOwners,
        totalCustomers,
        totalAdmins,
        totalVehicles,
        pendingVehicles,
        approvedVehicles,
        rejectedVehicles,
        totalBookings,
        completedBookings,
        pendingBookings,
        acceptedBookings,
        cancelledBookings,
        rejectedBookings,
        paidBookings,
        refundedBookings,
        totalRevenue,
        refundedAmount,
        netRevenue,
        cancellationRate,
      },
      recentUsers,
      recentBookings,
      bookingTrend,
      revenueTrend,
      vehicleApprovalData,
      bookingStatusData,
      paymentMethodData,
      topVehicles,
      cityDemand,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsersForAdmin = async (req, res, next) => {
  try {
    const { q, role, status, sortBy } = req.query;

    const where = {};

    if (role && role !== "all") {
      where.role = role;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    if (q && q.trim()) {
      const query = q.trim();

      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${query}%` } },
        { lastName: { [Op.iLike]: `%${query}%` } },
        { email: { [Op.iLike]: `%${query}%` } },
        { phone: { [Op.iLike]: `%${query}%` } },
      ];
    }

    let order = [["createdAt", "DESC"]];

    if (sortBy === "oldest") {
      order = [["createdAt", "ASC"]];
    } else if (sortBy === "name_asc") {
      order = [["firstName", "ASC"]];
    } else if (sortBy === "name_desc") {
      order = [["firstName", "DESC"]];
    }

    const users = await db.User.findAll({
      where,
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "phone",
        "role",
        "status",
        "createdAt",
      ],
      order,
    });

    return res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

exports.getUserByIdForAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await db.User.findByPk(id, {
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "phone",
        "role",
        "status",
        "licenseNumber",
        "address",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

exports.updateUserStatusForAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "pending", "deactivated"].includes(status)) {
      return res.status(400).json({
        message: "status must be active, pending, or deactivated",
      });
    }

    const user = await db.User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ status });

    return res.status(200).json({
      message: `User status updated to ${status}`,
      user,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteUserForAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await db.User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.destroy();

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

// Settings
exports.getAdminProfile = async (req, res, next) => {
  try {
    const admin = await db.User.findOne({
      where: {
        id: req.userId,
        role: "admin",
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

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res.status(200).json({ admin });
  } catch (err) {
    next(err);
  }
};

exports.updateAdminProfile = async (req, res, next) => {
  try {
    const admin = await db.User.findOne({
      where: {
        id: req.userId,
        role: "admin",
      },
    });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const { firstName, lastName, email, phone, image } = req.body;

    if (email && email !== admin.email) {
      const existingEmail = await db.User.findOne({
        where: { email },
      });

      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    await admin.update({
      firstName: firstName ?? admin.firstName,
      lastName: lastName ?? admin.lastName,
      email: email ?? admin.email,
      phone: phone ?? admin.phone,
      image: image ?? admin.image,
    });

    return res.status(200).json({
      message: "Admin profile updated successfully",
      admin: {
        id: admin.id,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        phone: admin.phone,
        image: admin.image,
        role: admin.role,
        status: admin.status,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.changeAdminPassword = async (req, res, next) => {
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

    const admin = await db.User.findOne({
      where: {
        id: req.userId,
        role: "admin",
      },
    });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const sameAsOld = await bcrypt.compare(newPassword, admin.password);
    if (sameAsOld) {
      return res.status(400).json({
        message: "New password cannot be the same as current password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await admin.update({
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (err) {
    next(err);
  }
};
