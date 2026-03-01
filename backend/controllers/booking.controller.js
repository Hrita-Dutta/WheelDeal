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

    if (new Date(endDate) < new Date(startDate)) {
      return res
        .status(400)
        .json({ message: "endDate must be after startDate" });
    }

    const vehicle = await db.Vehicle.findByPk(vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    // block booking if vehicle is unavailable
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

    // Compute price snapshot
    const days = daysInclusive(startDate, endDate);
    const totalPrice = Number(vehicle.dailyRate) * days;

    const booking = await db.Booking.create({
      userId: req.userId,
      vehicleId,
      startDate,
      endDate,
      driverOption: driverOption || null,
      totalPrice,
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
