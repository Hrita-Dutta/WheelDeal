const db = require("../models");

exports.toggleFavorite = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { vehicleId } = req.body;

    const existing = await db.Favorite.findOne({
      where: { userId, vehicleId },
    });

    if (existing) {
      await existing.destroy();
      return res.json({ message: "Removed from favorites" });
    }

    await db.Favorite.create({
      userId,
      vehicleId,
    });

    res.json({ message: "Added to favorites" });
  } catch (err) {
    next(err);
  }
};

exports.getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await db.Favorite.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json({ favorites });
  } catch (err) {
    next(err);
  }
};
