const router = require("express").Router();
const isAuth = require("../middlewares/isAuth.js");
const ownerController = require("../controllers/owner.controller.js");
const isOwner = require("../middlewares/isOwner.js");

// Profile
router.get("/profile", isAuth, isOwner, ownerController.getOwnerProfile);
router.put("/profile", isAuth, isOwner, ownerController.updateOwnerProfile);

// Profile change password
router.put(
  "/change-password",
  isAuth,
  isOwner,
  ownerController.changeOwnerPassword,
);

// Dashboard
router.get("/dashboard", isAuth, isOwner, ownerController.getOwnerDashboard);

// Create
router.post("/vehicles", isAuth, isOwner, ownerController.addVehicle);

// Get All
router.get("/vehicles", isAuth, isOwner, ownerController.getMyVehicles);

// Get By Id
router.get("/vehicles/:id", isAuth, isOwner, ownerController.getVehicleById);

// Update
router.put("/vehicles/:id", isAuth, isOwner, ownerController.updateVehicle);

// Delete
router.delete("/vehicles/:id", isAuth, isOwner, ownerController.deleteVehicle);

// Booking
router.get("/bookings", isAuth, isOwner, ownerController.getOwnerBookings);
router.patch(
  "/bookings/:id/status",
  isAuth,
  isOwner,
  ownerController.updateBookingStatus,
);

// Review
router.get("/reviews", isAuth, isOwner, ownerController.getOwnerReviews);

module.exports = router;
