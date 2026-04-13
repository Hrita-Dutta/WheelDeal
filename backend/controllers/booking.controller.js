const db = require("../models");
const { Op } = require("sequelize");
const createNotification = require("../utils/createNotification");

const daysInclusive = (startDate, endDate) => {
  const s = new Date(startDate);
  const e = new Date(endDate);

  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;

  const diff = (e - s) / (1000 * 60 * 60 * 24);
  return Math.floor(diff) + 1;
};

const findBookingOverlap = ({ vehicleId, startDate, endDate, excludeBookingId }) =>
  db.Booking.findOne({
    where: {
      vehicleId,
      status: { [Op.in]: ["pending", "accepted"] },
      ...(excludeBookingId ? { id: { [Op.ne]: excludeBookingId } } : {}),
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
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    if (vehicle.availabilityStatus === "unavailable") {
      return res
        .status(409)
        .json({ message: "Vehicle is currently unavailable" });
    }

    const overlap = await findBookingOverlap({ vehicleId, startDate, endDate });

    if (overlap) {
      return res
        .status(409)
        .json({ message: "Vehicle is already booked for these dates" });
    }

    const days = daysInclusive(startDate, endDate);
    if (days <= 0) {
      return res.status(400).json({ message: "Invalid booking dates" });
    }

    const dailyRate = Number(vehicle.dailyRate || 0);
    const driverFeePerDay = Number(vehicle.driverFeePerDay || 0);

    const subtotal = dailyRate * days;

    const driverFeeTotal =
      safeDriverOption === "with_driver" ? driverFeePerDay * days : 0;

    const grandTotal = subtotal + driverFeeTotal;

    const booking = await db.Booking.create({
      userId: req.userId,
      vehicleId,
      startDate,
      endDate,
      driverOption: safeDriverOption,
      dailyRateAtBooking: dailyRate,
      driverFeePerDayAtBooking: driverFeePerDay,
      subtotal,
      driverFeeTotal,
      grandTotal,
      status: "pending",
    });

    // Customer notification
    await createNotification({
      userId: req.userId,
      title: "Booking Request Sent",
      message: `Your booking request for ${
        vehicle.title || `${vehicle.brand} ${vehicle.model}`
      } has been submitted successfully.`,
      type: "booking_created",
      link: `/bookings/${booking.id}`,
    });

    // Owner notification
    await createNotification({
      userId: vehicle.ownerId,
      title: "New Booking Request",
      message: `You received a new booking request for ${
        vehicle.title || `${vehicle.brand} ${vehicle.model}`
      }.`,
      type: "owner_new_booking",
    });

    return res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    next(err);
  }
};

exports.modifyBooking = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can modify bookings" });
    }

    const bookingId = Number(req.params.id);
    const { startDate, endDate } = req.body;

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "startDate and endDate are required" });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res
        .status(400)
        .json({ message: "endDate must be after startDate" });
    }

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (!["pending", "accepted"].includes(String(booking.status || "").toLowerCase())) {
      return res.status(400).json({
        message: "Only pending or accepted bookings can be modified",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Paid bookings cannot be modified",
      });
    }

    if (
      String(booking.status || "").toLowerCase() === "accepted" &&
      !["unpaid", "failed"].includes(String(booking.paymentStatus || "").toLowerCase())
    ) {
      return res.status(400).json({
        message:
          "Accepted bookings cannot be modified after payment has been initiated",
      });
    }

    const sameDates =
      String(booking.startDate) === String(startDate) &&
      String(booking.endDate) === String(endDate);

    if (sameDates) {
      return res.status(400).json({
        message: "Please choose different dates to modify this booking",
      });
    }

    if (booking.vehicle?.availabilityStatus === "unavailable") {
      return res.status(409).json({
        message: "Vehicle is currently unavailable",
      });
    }

    const overlap = await findBookingOverlap({
      vehicleId: booking.vehicleId,
      startDate,
      endDate,
      excludeBookingId: booking.id,
    });

    if (overlap) {
      return res.status(409).json({
        message: "Vehicle is already booked for these new dates",
      });
    }

    const days = daysInclusive(startDate, endDate);
    if (days <= 0) {
      return res.status(400).json({ message: "Invalid booking dates" });
    }

    const dailyRate = Number(booking.dailyRateAtBooking || 0);
    const driverFeePerDay = Number(booking.driverFeePerDayAtBooking || 0);
    const subtotal = dailyRate * days;
    const driverFeeTotal =
      booking.driverOption === "with_driver" ? driverFeePerDay * days : 0;
    const grandTotal = subtotal + driverFeeTotal;
    const wasAccepted = String(booking.status || "").toLowerCase() === "accepted";

    booking.startDate = startDate;
    booking.endDate = endDate;
    booking.subtotal = subtotal;
    booking.driverFeeTotal = driverFeeTotal;
    booking.grandTotal = grandTotal;
    booking.paymentAmount = 0;
    booking.paymentRef = null;
    booking.paidAt = null;
    booking.paymentMethod = null;
    booking.paymentStatus = "unpaid";

    if (wasAccepted) {
      booking.status = "pending";
      booking.acceptedAt = null;
    }

    await booking.save();

    await createNotification({
      userId: booking.userId,
      title: "Booking Updated",
      message: wasAccepted
        ? `Your booking #${booking.id} has been rescheduled and is waiting for owner approval again.`
        : `Your booking #${booking.id} dates have been updated successfully.`,
      type: "booking_updated",
      link: `/bookings/${booking.id}`,
    });

    if (booking.vehicle?.ownerId) {
      await createNotification({
        userId: booking.vehicle.ownerId,
        title: "Booking Modified",
        message: wasAccepted
          ? `Booking #${booking.id} was rescheduled by the customer and needs review again.`
          : `Booking #${booking.id} was updated by the customer.`,
        type: "owner_booking_updated",
      });
    }

    return res.status(200).json({
      message: wasAccepted
        ? "Booking updated and sent back for owner approval"
        : "Booking updated successfully",
      booking,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    if (!req.role || req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can access this" });
    }

    if (!req.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const bookings = await db.Booking.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
        },
        {
          model: db.Review,
          as: "review",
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

    const bookingId = req.params.id;

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be cancelled",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res
        .status(400)
        .json({ message: "Paid bookings cannot be cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    // Customer notification
    await createNotification({
      userId: booking.userId,
      title: "Booking Cancelled",
      message: `Your booking #${booking.id} has been cancelled.`,
      type: "booking_cancelled",
      link: `/bookings/${booking.id}`,
    });

    // Owner notification
    const vehicle = await db.Vehicle.findByPk(booking.vehicleId);
    if (vehicle?.ownerId) {
      await createNotification({
        userId: vehicle.ownerId,
        title: "Booking Cancelled",
        message: `Customer cancelled booking #${booking.id} for ${
          vehicle.title || `${vehicle.brand} ${vehicle.model}`
        }.`,
        type: "owner_booking_cancelled",
      });
    }

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};

// Owner Accept
exports.acceptBooking = async (req, res) => {
  try {
    if (req.role !== "owner") {
      return res
        .status(403)
        .json({ message: "Only owners can accept bookings" });
    }

    const bookingId = req.params.id;

    const booking = await db.Booking.findOne({
      where: { id: bookingId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({ message: "Booking is not pending" });
    }

    booking.status = "accepted";
    booking.acceptedAt = new Date();

    await booking.save();

    await createNotification({
      userId: booking.userId,
      title: "Booking Accepted",
      message: `Your booking #${booking.id} has been accepted by the owner.`,
      type: "booking_accepted",
      link: `/bookings/${booking.id}`,
    });

    return res.json({ message: "Booking accepted", booking });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Owner Reject
exports.rejectBooking = async (req, res) => {
  try {
    if (req.role !== "owner") {
      return res
        .status(403)
        .json({ message: "Only owners can reject bookings" });
    }

    const bookingId = req.params.id;
    const { reason } = req.body;

    const booking = await db.Booking.findOne({
      where: { id: bookingId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({ message: "Booking is not pending" });
    }

    booking.status = "rejected";
    booking.rejectedAt = new Date();
    booking.rejectedReason = reason || null;

    await booking.save();

    await createNotification({
      userId: booking.userId,
      title: "Booking Rejected",
      message: reason
        ? `Your booking #${booking.id} was rejected. Reason: ${reason}`
        : `Your booking #${booking.id} was rejected by the owner.`,
      type: "booking_rejected",
      link: `/bookings/${booking.id}`,
    });

    return res.json({ message: "Booking rejected", booking });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Offline payment
exports.chooseCashPayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await db.Booking.findOne({ where: { id } });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId !== req.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({ message: "Payment already completed" });
    }

    await booking.update({
      paymentMethod: "cash",
      paymentStatus: "unpaid",
      paymentRef: null,
      paidAt: null,
    });

    return res.status(200).json({ message: "Cash payment selected", booking });
  } catch (err) {
    next(err);
  }
};

// Online payment
exports.startOnlinePayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await db.Booking.findOne({ where: { id } });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId !== req.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({ message: "Payment already completed" });
    }

    const ref = `PAY-${booking.id}-${Date.now()}`;

    await booking.update({
      paymentMethod: "online",
      paymentStatus: "pending",
      paymentRef: ref,
      paidAt: null,
    });

    return res.status(200).json({
      message: "Online payment initiated",
      booking,
      paymentRef: ref,
    });
  } catch (err) {
    next(err);
  }
};

// Update booking payment method
exports.updatePaymentMethod = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can update payment" });
    }

    const bookingId = req.params.id;
    const { paymentMethod } = req.body;

    if (!paymentMethod || !["cash", "online"].includes(paymentMethod)) {
      return res
        .status(400)
        .json({ message: "paymentMethod must be cash or online" });
    }

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId },
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        message:
          "Payment method can be selected only after booking is accepted",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({ message: "Booking already paid" });
    }

    if (!["unpaid", "failed"].includes(String(booking.paymentStatus || ""))) {
      return res.status(400).json({
        message:
          "Payment method cannot be changed after payment has been initiated",
      });
    }

    booking.paymentMethod = paymentMethod;
    await booking.save();

    return res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
};

// Get booking by Id
exports.getBookingById = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!bookingId) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    if (req.role === "customer") {
      const booking = await db.Booking.findOne({
        where: { id: bookingId, userId: req.userId },
        include: [
          { model: db.Vehicle, as: "vehicle" },
          {
            model: db.User,
            as: "customer",
            attributes: ["id", "firstName", "lastName", "email"],
          },
          { model: db.Review, as: "review" },
        ],
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      return res.status(200).json({ booking });
    }

    if (req.role === "owner") {
      const booking = await db.Booking.findOne({
        where: { id: bookingId },
        include: [
          {
            model: db.Vehicle,
            as: "vehicle",
            where: { ownerId: req.userId },
          },
          {
            model: db.User,
            as: "customer",
            attributes: ["id", "firstName", "lastName", "email"],
          },
          { model: db.Review, as: "review" },
        ],
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      return res.status(200).json({ booking });
    }

    const booking = await db.Booking.findOne({
      where: { id: bookingId },
      include: [
        { model: db.Vehicle, as: "vehicle" },
        {
          model: db.User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        { model: db.Review, as: "review" },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    return res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
};

// Cash received
exports.confirmCashReceived = async (req, res, next) => {
  try {
    if (req.role !== "owner") {
      return res
        .status(403)
        .json({ message: "Only owners can confirm cash payment" });
    }

    const bookingId = req.params.id;

    const booking = await db.Booking.findOne({
      where: { id: bookingId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        message: "Cash can be confirmed only after booking is accepted",
      });
    }

    if (booking.paymentMethod !== "cash") {
      return res.status(400).json({
        message: "This booking is not using cash payment",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Cash payment already confirmed",
      });
    }

    booking.paymentStatus = "paid";
    booking.paidAt = new Date();
    booking.paymentAmount = booking.grandTotal;

    await booking.save();

    await createNotification({
      userId: booking.userId,
      title: "Payment Successful",
      message: `Your cash payment for booking #${booking.id} has been confirmed.`,
      type: "payment_success",
      link: `/bookings/${booking.id}`,
    });

    await createNotification({
      userId: req.userId,
      title: "Payment Confirmed",
      message: `Cash payment for booking #${booking.id} has been confirmed.`,
      type: "owner_payment_confirmed",
    });

    return res.status(200).json({
      message: "Cash payment confirmed successfully",
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// Complete booking
exports.completeBooking = async (req, res, next) => {
  try {
    if (req.role !== "owner") {
      return res
        .status(403)
        .json({ message: "Only owners can complete bookings" });
    }

    const bookingId = req.params.id;

    const booking = await db.Booking.findOne({
      where: { id: bookingId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        message: "Only accepted bookings can be marked as completed",
      });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        message: "Booking must be paid before marking trip as completed",
      });
    }

    booking.status = "completed";

    await booking.save();

    await createNotification({
      userId: booking.userId,
      title: "Trip Completed",
      message: `Your trip for booking #${booking.id} has been marked as completed.`,
      type: "booking_completed",
      link: `/bookings/${booking.id}`,
    });

    return res.status(200).json({
      message: "Trip marked as completed successfully",
      booking,
    });
  } catch (err) {
    next(err);
  }
};
