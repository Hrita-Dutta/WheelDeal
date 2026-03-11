const db = require("../models");
const { Op } = require("sequelize");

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
          attributes: ["id", "title"],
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

    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);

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
    bookings.forEach((booking) => {
      const d = new Date(booking.createdAt);
      if (Number.isNaN(d.getTime())) return;

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthMap[key] = (monthMap[key] || 0) + 1;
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

    // Vehicle approval pie data
    const vehicleApprovalData = [
      { name: "Approved", value: approvedVehicles },
      { name: "Pending", value: pendingVehicles },
      { name: "Rejected", value: rejectedVehicles },
    ];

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
        totalRevenue,
      },
      recentUsers,
      recentBookings,
      bookingTrend,
      vehicleApprovalData,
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
