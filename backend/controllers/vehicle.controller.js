const db = require("../models");

exports.getAllVehicles = async (req, res, next) => {
  try {
    const vehicles = await db.Vehicle.findAll({
      where: { availabilityStatus: "available" }, // optional filter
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
