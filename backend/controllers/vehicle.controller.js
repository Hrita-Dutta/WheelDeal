const db = require("../models");
const { Op, literal } = require("sequelize");

exports.getAllVehicles = async (req, res, next) => {
  try {
    const {
      city,
      vehicleType,
      category,
      tag,
      minRate,
      maxRate,
      q,
      startDate,
      endDate,
    } = req.query;

    const where = {
      availabilityStatus: "available",
      approvalStatus: "approved",
    };

    // City
    if (city && city.trim()) {
      where.city = { [Op.iLike]: `%${city.trim()}%` };
    }

    // Vehicle Type
    if (vehicleType && vehicleType.trim()) {
      where.vehicleType = vehicleType.trim().toLowerCase();
    }

    // Category
    if (category && category.trim()) {
      where.category = category.trim().toLowerCase();
    }

    if (tag && tag.trim()) {
      where.tags = { [Op.contains]: [tag.trim().toLowerCase()] };
    }

    // Rate range
    if (minRate || maxRate) {
      where.dailyRate = {};
      if (minRate !== undefined && minRate !== "") {
        where.dailyRate[Op.gte] = Number(minRate);
      }
      if (maxRate !== undefined && maxRate !== "") {
        where.dailyRate[Op.lte] = Number(maxRate);
      }
    }

    // Search
    if (q && q.trim()) {
      const query = q.trim();

      where[Op.or] = [
        { title: { [Op.iLike]: `%${query}%` } },
        { brand: { [Op.iLike]: `%${query}%` } },
        { model: { [Op.iLike]: `%${query}%` } },
        { city: { [Op.iLike]: `%${query}%` } },
        { pickupAddress: { [Op.iLike]: `%${query}%` } },
        { plateNumber: { [Op.iLike]: `%${query}%` } },
        { category: { [Op.iLike]: `%${query}%` } },
      ];
    }

    // Date availability filter
    if (startDate && endDate) {
      where[Op.and] = where[Op.and] || [];

      where[Op.and].push(
        literal(`
          NOT EXISTS (
            SELECT 1
            FROM "bookings" b
            WHERE b."vehicleId" = "vehicle"."id"
              AND b."status" IN ('pending', 'accepted')
              AND b."startDate" <= '${endDate}'
              AND b."endDate" >= '${startDate}'
          )
        `),
      );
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
        {
          model: db.Review,
          as: "reviews",
          attributes: ["rating"],
        },
      ],
    });

    const vehiclesWithRatings = vehicles.map((v) => {
      const reviewCount = v.reviews?.length || 0;

      const rating =
        reviewCount > 0
          ? v.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
            reviewCount
          : 0;

      return {
        ...v.toJSON(),
        rating,
        reviewCount,
      };
    });

    return res.status(200).json({ vehicles: vehiclesWithRatings });
  } catch (err) {
    next(err);
  }
};

exports.getVehicleByIdPublic = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await db.Vehicle.findOne({
      where: {
        id,
        approvalStatus: "approved",
      },
      include: [
        {
          model: db.User,
          as: "owner",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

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

// Get all available pickup cities
exports.getPickupCities = async (req, res, next) => {
  try {
    const cities = await db.Vehicle.findAll({
      attributes: [
        [db.Sequelize.fn("DISTINCT", db.Sequelize.col("city")), "city"],
      ],
      where: {
        availabilityStatus: "available",
        approvalStatus: "approved",
      },
      order: [["city", "ASC"]],
    });

    const cityList = cities.map((c) => c.city);

    return res.status(200).json({ cities: cityList });
  } catch (err) {
    next(err);
  }
};
