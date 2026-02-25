const db = require("../models");

// ADD Vehicle
exports.addVehicle = async (req, res, next) => {
  try {
    const {
      title,
      brand,
      model,
      year,
      type,
      pricePerDay,
      city,
      description,
      imageUrl,
    } = req.body;

    const vehicle = await db.Vehicle.create({
      title,
      brand,
      model,
      year,
      type,
      pricePerDay,
      city,
      description,
      imageUrl,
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

// UPDATE vehicle
exports.updateVehicle = async (req, res) => {
  try {
    const vehicleId = req.params.id;

    const vehicle = await db.Vehicle.findOne({
      where: { id: vehicleId, ownerId: req.userId },
    });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const allowedFields = [
      "title",
      "brand",
      "model",
      "year",
      "type",
      "pricePerDay",
      "city",
      "description",
      "imageUrl",
      "availabilityStatus",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        vehicle[field] = req.body[field];
      }
    });

    await vehicle.save();

    return res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (err) {
    next(err);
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
