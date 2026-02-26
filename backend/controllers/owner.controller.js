const db = require("../models");

// ADD Vehicle
exports.addVehicle = async (req, res, next) => {
  try {
    const vehicle = await db.Vehicle.create({
      ...req.body,
      ownerId: req.userId, // comes from token via isAuth
    });

    return res.status(201).json({
      message: "Vehicle added successfully",
      vehicle,
    });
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
      where: {
        id,
        ownerId: req.userId, // from isAuth middleware
      },
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    // Update allowed fields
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
      imageUrl, // optional if saving url string (not file upload)
    } = req.body;

    await vehicle.update({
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
      imageUrl,
    });

    return res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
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
