module.exports = (sequelize, DataTypes) => {
  const Vehicle = sequelize.define("vehicle", {
    title: { type: DataTypes.STRING, allowNull: false }, // "Toyota Fortuner 2022"
    brand: { type: DataTypes.STRING, allowNull: false },
    model: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.STRING, allowNull: false },
    vehicleType: {
      type: DataTypes.ENUM("car", "suv", "van", "bike"),
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM(
        "tour",
        "wedding",
        "luxury",
        "economy",
        "electric",
        "with_driver",
      ),
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    plateNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    color: { type: DataTypes.STRING, allowNull: true },
    seats: { type: DataTypes.INTEGER, allowNull: true },
    // Specifications
    fuelType: {
      type: DataTypes.ENUM("petrol", "diesel", "electric", "hybrid"),
      allowNull: true,
    },
    transmission: {
      type: DataTypes.ENUM("manual", "automatic"),
      allowNull: true,
    },
    mileageKm: { type: DataTypes.INTEGER, allowNull: true },

    // Pricing
    dailyRate: { type: DataTypes.FLOAT, allowNull: false },
    weeklyRate: { type: DataTypes.FLOAT, allowNull: true },

    driverOption: {
      type: DataTypes.ENUM("with_driver", "self_drive", "both"),
      defaultValue: "self_drive",
    },

    // Pickup Location
    city: { type: DataTypes.STRING, allowNull: false },
    pickupAddress: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },

    // Images
    imageUrl: { type: DataTypes.STRING, allowNull: true },
    imageUrls: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },

    // Fee
    driverFeePerDay: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0,
    },

    availabilityStatus: {
      type: DataTypes.ENUM("available", "unavailable"),
      defaultValue: "available",
    },

    approvalStatus: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      allowNull: false,
      defaultValue: "pending",
    },

    // Foreign Key
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  return Vehicle;
};
