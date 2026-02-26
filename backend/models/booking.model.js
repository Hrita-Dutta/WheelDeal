module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define("booking", {
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    endDate: { type: DataTypes.DATEONLY, allowNull: false },

    totalPrice: { type: DataTypes.FLOAT, allowNull: false },

    status: {
      type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
      defaultValue: "pending",
    },

    // Foreign Key (Customer)
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    // Foreign Key (Vehicle)
    vehicleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  return Booking;
};
