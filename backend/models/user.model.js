module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "user",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

      firstName: { type: DataTypes.STRING, allowNull: false },
      lastName: { type: DataTypes.STRING, allowNull: false },

      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      phone: { type: DataTypes.STRING, allowNull: false },
      image: { type: DataTypes.STRING, allowNull: true },

      password: { type: DataTypes.STRING, allowNull: false },

      role: {
        type: DataTypes.ENUM("admin", "owner", "customer"),
        allowNull: false,
        defaultValue: "customer",
      },

      // Only for owners
      licenseNumber: { type: DataTypes.STRING, allowNull: true, unique: true },
      address: { type: DataTypes.STRING, allowNull: true },

      status: {
        type: DataTypes.ENUM("active", "pending", "deactivated"),
        allowNull: false,
        defaultValue: "active",
      },
    },
    {
      timestamps: true,
      tableName: "users",
    },
  );

  return User;
};
