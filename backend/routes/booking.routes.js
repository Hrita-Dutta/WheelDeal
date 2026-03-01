const router = require("express").Router();
const isAuth = require("../middlewares/isAuth");
const bookingController = require("../controllers/booking.controller");

router.post("/", isAuth, bookingController.createBooking);
router.get("/me", isAuth, bookingController.getMyBookings);
router.patch("/:id/cancel", isAuth, bookingController.cancelBooking);

module.exports = router;
