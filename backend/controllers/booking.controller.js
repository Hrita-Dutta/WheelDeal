const db = require("../models");
const { Op } = require("sequelize");

const daysInclusive = (startDate, endDate) => {
  const s = new Date(startDate);
  const e = new Date(endDate);
  const diff = (e - s) / (1000 * 60 * 60 * 24);
  return Math.floor(diff) + 1; // inclusive
};

exports.createBooking = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can book vehicles" });
    }

    const { vehicleId, startDate, endDate, driverOption } = req.body;

    if (!vehicleId || !startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "vehicleId, startDate, endDate are required" });
    }

    const safeDriverOption = driverOption || "self_drive";
    if (!["self_drive", "with_driver"].includes(safeDriverOption)) {
      return res
        .status(400)
        .json({ message: "driverOption must be self_drive or with_driver" });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res
        .status(400)
        .json({ message: "endDate must be after startDate" });
    }

    const vehicle = await db.Vehicle.findByPk(vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    if (vehicle.availabilityStatus === "unavailable") {
      return res
        .status(409)
        .json({ message: "Vehicle is currently unavailable" });
    }

    // Overlap check (blocks double booking for pending/accepted)
    const overlap = await db.Booking.findOne({
      where: {
        vehicleId,
        status: { [Op.in]: ["pending", "accepted"] },
        [Op.or]: [
          { startDate: { [Op.between]: [startDate, endDate] } },
          { endDate: { [Op.between]: [startDate, endDate] } },
          {
            startDate: { [Op.lte]: startDate },
            endDate: { [Op.gte]: endDate },
          },
        ],
      },
    });

    if (overlap) {
      return res
        .status(409)
        .json({ message: "Vehicle is already booked for these dates" });
    }

    // ✅ Price computation (backend = source of truth)
    const days = daysInclusive(startDate, endDate);

    const dailyRate = Number(vehicle.dailyRate || 0);
    const driverFeePerDay = Number(vehicle.driverFeePerDay || 0);
    const deposit = Number(vehicle.securityDeposit || 0);

    const subtotal = dailyRate * days;
    const driverFeeTotal =
      safeDriverOption === "with_driver" ? driverFeePerDay * days : 0;
    const grandTotal = subtotal + driverFeeTotal + deposit;

    const booking = await db.Booking.create({
      userId: req.userId,
      vehicleId,
      startDate,
      endDate,
      driverOption: safeDriverOption,
      days,
      dailyRateAtBooking: dailyRate,
      driverFeePerDayAtBooking: driverFeePerDay,
      securityDepositAtBooking: deposit,
      subtotal,
      driverFeeTotal,
      grandTotal,

      status: "pending",
    });

    return res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can access this" });
    }

    const bookings = await db.Booking.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle", // matches association alias
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can cancel bookings" });
    }

    const { id } = req.params;

    const booking = await db.Booking.findOne({
      where: { id, userId: req.userId },
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (!["pending", "accepted"].includes(booking.status)) {
      return res
        .status(400)
        .json({ message: "This booking cannot be cancelled" });
    }

    await booking.update({ status: "cancelled" });

    return res.status(200).json({ message: "Booking cancelled", booking });
  } catch (err) {
    next(err);
  }
};
