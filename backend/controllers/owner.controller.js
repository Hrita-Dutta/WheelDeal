const db = require("../models");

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

exports.getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await db.Vehicle.findAll({
      where: { ownerId: req.id }, // from isAuth
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ vehicles });
  } catch (err) {
    next(err);
  }
};
