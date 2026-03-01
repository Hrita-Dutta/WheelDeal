// models/Booking.js

module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define(
    "booking",
    {
      // Booking Dates
      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      dailyRateAtBooking: { type: DataTypes.FLOAT, allowNull: false },
      driverFeePerDayAtBooking: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },
      securityDepositAtBooking: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
      },

      subtotal: { type: DataTypes.FLOAT, allowNull: false }, // dailyRate * days
      driverFeeTotal: { type: DataTypes.FLOAT, allowNull: false }, // driverFeePerDay * days (if with_driver)
      grandTotal: { type: DataTypes.FLOAT, allowNull: false }, // subtotal + driverFeeTotal + deposit

      // Optional driver selection
      driverOption: {
        type: DataTypes.ENUM("with_driver", "self_drive"),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "pending", // customer created, waiting for owner
          "accepted", // owner approved
          "rejected", // owner declined
          "cancelled", // customer cancelled
          "completed", // finished rental
        ),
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
    },
    {
      timestamps: true,
    },
  );

  return Booking;
};
