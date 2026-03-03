const db = require("../models");
const { Op } = require("sequelize");

exports.getAllVehicles = async (req, res, next) => {
  try {
    const { city, q, vehicleType, minRate, maxRate, startDate, endDate } =
      req.query;

    const where = {
      availabilityStatus: "available",
    };

    // City
    if (city && city.trim()) {
      where.city = { [Op.iLike]: city.trim() };
    }

    // Vehicle Type
    if (vehicleType && vehicleType.trim()) {
      where.vehicleType = vehicleType.trim().toLowerCase();
    }

    // Daily Rate range
    if (minRate || maxRate) {
      where.dailyRate = {};
      if (minRate !== undefined && minRate !== "") {
        where.dailyRate[Op.gte] = Number(minRate);
      }
      if (maxRate !== undefined && maxRate !== "") {
        where.dailyRate[Op.lte] = Number(maxRate);
      }
    }

    // Search keyword
    if (q && q.trim()) {
      const query = q.trim();
      where[Op.or] = [
        { title: { [Op.iLike]: `%${query}%` } },
        { brand: { [Op.iLike]: `%${query}%` } },
        { model: { [Op.iLike]: `%${query}%` } },
        { city: { [Op.iLike]: `%${query}%` } },
        { pickupAddress: { [Op.iLike]: `%${query}%` } },
        { plateNumber: { [Op.iLike]: `%${query}%` } },
      ];
    }

    // Date availability filter
    if (startDate && endDate) {
      if (new Date(endDate) < new Date(startDate)) {
        return res
          .status(400)
          .json({ message: "endDate must be after startDate" });
      }

      // Find vehicleIds that are already booked in that range
      const blocked = await db.Booking.findAll({
        attributes: ["vehicleId"],
        where: {
          status: { [Op.in]: ["pending", "accepted"] },

          [Op.and]: [
            { startDate: { [Op.lte]: endDate } },
            { endDate: { [Op.gte]: startDate } },
          ],
        },
        group: ["vehicleId"],
        raw: true,
      });

      const blockedIds = blocked.map((b) => b.vehicleId);

      if (blockedIds.length > 0) {
        where.id = { [Op.notIn]: blockedIds };
      }
    }

    const vehicles = await db.Vehicle.findAll({
      where,
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: db.User,
          as: "owner",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
    });

    return res.status(200).json({ vehicles });
  } catch (err) {
    next(err);
  }
};

exports.getVehicleByIdPublic = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await db.Vehicle.findByPk(id, {
      include: [
        {
          model: db.User,
          as: "owner",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    return res.status(200).json({ vehicle });
  } catch (err) {
    next(err);
  }
};

exports.checkVehicleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;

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

    const vehicle = await db.Vehicle.findByPk(id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    if (vehicle.availabilityStatus === "unavailable") {
      return res.status(200).json({ available: false, reason: "unavailable" });
    }

    // SAME overlap check logic (pending/accepted blocks)
    const overlap = await db.Booking.findOne({
      where: {
        vehicleId: id,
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
        .status(200)
        .json({ available: false, reason: "already_booked" });
    }

    return res.status(200).json({ available: true });
  } catch (err) {
    next(err);
  }
};
