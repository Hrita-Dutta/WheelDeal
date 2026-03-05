const router = require("express").Router();
const authRoute = require("./auth.routes.js");
const ownerRoute = require("./owner.routes.js");
const bookingRoute = require("./booking.routes.js");
const vehicleRoute = require("./vehicle.routes.js");
const paymentRoutes = require("./payment.routes.js");
const invoiceRoutes = require("./invoice.routes.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);
router.use("/bookings", bookingRoute);
router.use("/vehicles", vehicleRoute);
router.use("/payments", paymentRoutes);
router.use("/invoices", invoiceRoutes);

module.exports = router;
