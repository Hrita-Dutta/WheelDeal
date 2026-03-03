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

      subtotal: { type: DataTypes.FLOAT, allowNull: false },
      driverFeeTotal: { type: DataTypes.FLOAT, allowNull: false },
      grandTotal: { type: DataTypes.FLOAT, allowNull: false },

      // Optional driver selection
      driverOption: {
        type: DataTypes.ENUM("with_driver", "self_drive"),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          "pending",
          "accepted",
          "rejected",
          "cancelled",
          "completed",
        ),
        defaultValue: "pending",
      },

      acceptedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      rejectedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      rejectedReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // Payment
      paymentMethod: {
        type: DataTypes.ENUM("cash", "online"),
        allowNull: false,
        defaultValue: "cash",
      },

      paymentStatus: {
        type: DataTypes.ENUM(
          "unpaid",
          "initiated",
          "paid",
          "failed",
          "refunded",
        ),
        allowNull: false,
        defaultValue: "unpaid",
      },

      // store amount at booking time
      paymentAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      // store gateway ref
      paymentRef: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      paidAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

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
