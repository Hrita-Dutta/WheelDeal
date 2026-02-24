const Sequelize = require("sequelize");
const sequelize = require("../config/db");

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

db.User = require("./user.model")(sequelize, Sequelize.DataTypes);
db.Vehicle = require("./vehicle.model")(sequelize, Sequelize.DataTypes);
db.Booking = require("./booking.model")(sequelize, Sequelize.DataTypes);

// Associations
db.User.hasMany(db.Vehicle, {
  foreignKey: "ownerId",
  as: "vehicles",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Vehicle.belongsTo(db.User, {
  foreignKey: "ownerId",
  as: "owner",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

db.User.hasMany(db.Booking, {
  foreignKey: "userId",
  as: "bookings",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Booking.belongsTo(db.User, {
  foreignKey: "userId",
  as: "customer",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

db.Vehicle.hasMany(db.Booking, {
  foreignKey: "vehicleId",
  as: "bookings",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Booking.belongsTo(db.Vehicle, {
  foreignKey: "vehicleId",
  as: "vehicle",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

module.exports = db;
