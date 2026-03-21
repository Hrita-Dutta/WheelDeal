const db = require("../models");

exports.getMyFavorites = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can access favorites" });
    }

    const favorites = await db.Favorite.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          include: [
            {
              model: db.User,
              as: "owner",
              attributes: ["id", "firstName", "lastName"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ favorites });
  } catch (err) {
    next(err);
  }
};

exports.toggleFavorite = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can use favorites" });
    }

    const { vehicleId } = req.body;

    if (!vehicleId) {
      return res.status(400).json({ message: "vehicleId is required" });
    }

    const vehicle = await db.Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    const existing = await db.Favorite.findOne({
      where: {
        userId: req.userId,
        vehicleId,
      },
    });

    if (existing) {
      await existing.destroy();
      return res.status(200).json({
        message: "Removed from favorites",
        isFavorite: false,
      });
    }

    await db.Favorite.create({
      userId: req.userId,
      vehicleId,
    });

    return res.status(200).json({
      message: "Added to favorites",
      isFavorite: true,
    });
  } catch (err) {
    next(err);
  }
};
