const router = require("express").Router();
const authRoute = require("./auth.routes.js");
const ownerRoute = require("./owner.routes.js");
const bookingRoute = require("./booking.routes.js");
const vehicleRoute = require("./vehicle.routes.js");
const paymentRoutes = require("./payment.routes.js");
const invoiceRoutes = require("./invoice.routes.js");
const adminRoutes = require("./admin.routes.js");
const reviewRoutes = require("./review.routes.js");
const customerRoutes = require("./customer.routes.js");
const favoriteRoutes = require("./favorite.routes.js");
const contactRoutes = require("./contact.routes.js");
const notificationRoutes = require("./notification.routes.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);
router.use("/bookings", bookingRoute);
router.use("/vehicles", vehicleRoute);
router.use("/payments", paymentRoutes);
router.use("/invoices", invoiceRoutes);
router.use("/admin", adminRoutes);
router.use("/reviews", reviewRoutes);
router.use("/customer", customerRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/contact", contactRoutes);
router.use("/notifications", notificationRoutes);

module.exports = router;
