const Sequelize = require("sequelize");
const sequelize = require("../config/db");

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

db.User = require("./user.model")(sequelize, Sequelize.DataTypes);
db.Vehicle = require("./vehicle.model")(sequelize, Sequelize.DataTypes);
db.Booking = require("./booking.model")(sequelize, Sequelize.DataTypes);
db.Review = require("./review.model")(sequelize, Sequelize.DataTypes);
db.Favorite = require("./favorite.model")(sequelize, Sequelize.DataTypes);
db.Notification = require("./notification.model")(
  sequelize,
  Sequelize.DataTypes,
);

// Associations
// User -> Vehicle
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

// User -> Booking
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

// Vehicle -> Booking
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

// User -> Review
db.User.hasMany(db.Review, {
  foreignKey: "userId",
  as: "reviews",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Review.belongsTo(db.User, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// Vehicle -> Review
db.Vehicle.hasMany(db.Review, {
  foreignKey: "vehicleId",
  as: "reviews",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Review.belongsTo(db.Vehicle, {
  foreignKey: "vehicleId",
  as: "vehicle",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// Booking -> Review
db.Booking.hasOne(db.Review, {
  foreignKey: "bookingId",
  as: "review",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Review.belongsTo(db.Booking, {
  foreignKey: "bookingId",
  as: "booking",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

db.User.hasMany(db.Review, {
  foreignKey: "moderatedBy",
  as: "moderatedReviews",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
db.Review.belongsTo(db.User, {
  foreignKey: "moderatedBy",
  as: "moderator",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

// User -> Favorite
db.User.hasMany(db.Favorite, {
  foreignKey: "userId",
  as: "favorites",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Favorite.belongsTo(db.User, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// Vehicle -> Favorite
db.Vehicle.hasMany(db.Favorite, {
  foreignKey: "vehicleId",
  as: "favorites",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
db.Favorite.belongsTo(db.Vehicle, {
  foreignKey: "vehicleId",
  as: "vehicle",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

db.User.hasMany(db.Notification, {
  foreignKey: "userId",
  as: "notifications",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

db.Notification.belongsTo(db.User, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

module.exports = db;
