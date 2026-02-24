module.exports = (sequelize, DataTypes) => {
  const Vehicle = sequelize.define("vehicle", {
    title: { type: DataTypes.STRING, allowNull: false },
    brand: { type: DataTypes.STRING, allowNull: false },
    model: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    pricePerDay: { type: DataTypes.FLOAT, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },

    description: { type: DataTypes.TEXT, allowNull: true },
    imageUrl: { type: DataTypes.STRING, allowNull: true },

    availabilityStatus: {
      type: DataTypes.ENUM("available", "unavailable"),
      defaultValue: "available",
    },

    // Foreign Key
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  return Vehicle;
};
