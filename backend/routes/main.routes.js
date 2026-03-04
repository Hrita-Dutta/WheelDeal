const router = require("express").Router();
const authRoute = require("./auth.routes.js");
const ownerRoute = require("./owner.routes.js");
const bookingRoute = require("./booking.routes.js");
const vehicleRoute = require("./vehicle.routes.js");
const paymentRoutes = require("./payment.routes.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);
router.use("/bookings", bookingRoute);
router.use("/vehicles", vehicleRoute);
router.use("/payments", paymentRoutes);

module.exports = router;
