const db = require("../models");

// ADD Vehicle
exports.addVehicle = async (req, res, next) => {
  try {
    const imageUrls = Array.isArray(req.body.imageUrls)
      ? req.body.imageUrls.slice(0, 5)
      : [];
    const vehicle = await db.Vehicle.create({
      ...req.body,
      imageUrls,
      imageUrl: req.body.imageUrl || imageUrls[0] || null, // keep main image
      ownerId: req.userId,
    });

    return res
      .status(201)
      .json({ message: "Vehicle added successfully", vehicle });
  } catch (err) {
    next(err);
  }
};

// GET vehicle
exports.getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await db.Vehicle.findAll({
      where: { ownerId: req.userId }, // from isAuth
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ vehicles });
  } catch (err) {
    next(err);
  }
};

// GET vehicle by Id
exports.getVehicleById = async (req, res) => {
  try {
    // only owners
    if (req.role !== "owner") {
      return res.status(403).json({ message: "Only owners can access this" });
    }

    const { id } = req.params;

    // find vehicle that belongs to THIS owner
    const vehicle = await db.Vehicle.findOne({
      where: {
        id, // vehicle primary key
        ownerId: req.userId, // from token
      },
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    return res.status(200).json({ vehicle });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// UPDATE vehicle
exports.updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    // Find vehicle owned by this owner
    const vehicle = await db.Vehicle.findOne({
      where: { id, ownerId: req.userId },
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    // Read fields from body
    const {
      title,
      brand,
      model,
      year,
      vehicleType,
      plateNumber,
      color,
      seats,
      fuelType,
      transmission,
      mileageKm,
      dailyRate,
      weeklyRate,
      driverOption,
      city,
      pickupAddress,
      description,
      availabilityStatus,

      // images
      imageUrl, // optional main image
      imageUrls, // optional array of images
    } = req.body;

    // sanitize images
    const sanitizedImageUrls = Array.isArray(imageUrls)
      ? imageUrls
          .filter(Boolean)
          .map((u) => String(u).trim())
          .filter((u) => u.length > 0)
          .slice(0, 5)
      : null;

    // decide final main image
    const finalMainImage =
      (typeof imageUrl === "string" && imageUrl.trim()
        ? imageUrl.trim()
        : null) ||
      (sanitizedImageUrls && sanitizedImageUrls.length
        ? sanitizedImageUrls[0]
        : null) ||
      vehicle.imageUrl ||
      null;

    // build update payload
    const updateData = {
      title,
      brand,
      model,
      year,
      vehicleType,
      plateNumber,
      color,
      seats,
      fuelType,
      transmission,
      mileageKm,
      dailyRate,
      weeklyRate,
      driverOption,
      city,
      pickupAddress,
      description,
      availabilityStatus,

      imageUrl: finalMainImage,
    };

    if (sanitizedImageUrls) {
      updateData.imageUrls = sanitizedImageUrls;
    }

    await vehicle.update(updateData);

    return res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// DELETE vehicle
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicleId = req.params.id;

    const vehicle = await db.Vehicle.findOne({
      where: { id: vehicleId, ownerId: req.userId },
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    await vehicle.destroy();

    return res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// Owner Booking

exports.getOwnerBookings = async (req, res, next) => {
  try {
    // isOwner middleware already checks role
    const bookings = await db.Booking.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId }, // only this owner's vehicles
        },
        {
          model: db.User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be accepted or rejected" });
    }

    const booking = await db.Booking.findOne({
      where: { id },
      include: [{ model: db.Vehicle, as: "vehicle" }],
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.vehicle.ownerId !== req.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Only pending bookings can be updated" });
    }

    await booking.update({ status });

    return res.status(200).json({ message: "Booking updated", booking });
  } catch (err) {
    next(err);
  }
};
