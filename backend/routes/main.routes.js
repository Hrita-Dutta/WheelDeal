const router = require("express").Router();
const authRoute = require("./auth.routes.js");
const ownerRoute = require("./owner.routes.js");
const bookingRoute = require("./booking.routes.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);
router.use("/bookings", bookingRoute);

module.exports = router;
