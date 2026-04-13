const router = require("express").Router();
const isAuth = require("../middlewares/isAuth.js");
const isAdmin = require("../middlewares/isAdmin.js");
const adminController = require("../controllers/admin.controller.js");
const reviewController = require("../controllers/review.controller.js");

// Dashboard
router.get("/dashboard", isAuth, isAdmin, adminController.getAdminDashboard);

// Vehicles
router.get(
  "/vehicles",
  isAuth,
  isAdmin,
  adminController.getAllVehiclesForAdmin,
);
router.patch(
  "/vehicles/:id/approval",
  isAuth,
  isAdmin,
  adminController.updateVehicleApprovalStatus,
);

// Users
router.get("/users", isAuth, isAdmin, adminController.getAllUsersForAdmin);
router.get("/users/:id", isAuth, isAdmin, adminController.getUserByIdForAdmin);
router.patch(
  "/users/:id/status",
  isAuth,
  isAdmin,
  adminController.updateUserStatusForAdmin,
);

router.delete(
  "/users/:id",
  isAuth,
  isAdmin,
  adminController.deleteUserForAdmin,
);

router.get("/reviews", isAuth, isAdmin, reviewController.getAllReviewsForAdmin);
router.patch(
  "/reviews/:id/moderation",
  isAuth,
  isAdmin,
  reviewController.moderateReview,
);

// Admin Settings
router.get("/profile", isAuth, isAdmin, adminController.getAdminProfile);
router.put("/profile", isAuth, isAdmin, adminController.updateAdminProfile);
router.put(
  "/change-password",
  isAuth,
  isAdmin,
  adminController.changeAdminPassword,
);

module.exports = router;
