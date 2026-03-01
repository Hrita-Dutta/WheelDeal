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

      totalPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },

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

      // Optional note from customer
      note: {
        type: DataTypes.TEXT,
        allowNull: true,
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
