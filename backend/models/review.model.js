module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define(
    "review",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },

      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },

      comment: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      ownerResponse: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      ownerRespondedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      moderationStatus: {
        type: DataTypes.ENUM("visible", "hidden"),
        allowNull: false,
        defaultValue: "visible",
      },

      moderationReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      moderatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      moderatedBy: {
        type: DataTypes.INTEGER,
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

      bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },
    },
    {
      timestamps: true,
      tableName: "reviews",
    },
  );

  return Review;
};
