const router = require("express").Router();
const isAuth = require("../middlewares/isAuth");
const bookingController = require("../controllers/booking.controller");

router.post("/", isAuth, bookingController.createBooking);
router.get("/me", isAuth, bookingController.getMyBookings);
router.get("/:id", isAuth, bookingController.getBookingById);
router.patch("/:id/modify", isAuth, bookingController.modifyBooking);
router.patch("/:id/cancel", isAuth, bookingController.cancelBooking);
router.patch("/:id/payment/cash", isAuth, bookingController.chooseCashPayment);
router.patch(
  "/:id/payment/online",
  isAuth,
  bookingController.startOnlinePayment,
);
router.patch("/:id/accept", isAuth, bookingController.acceptBooking);
router.patch("/:id/reject", isAuth, bookingController.rejectBooking);
router.patch(
  "/:id/payment-method",
  isAuth,
  bookingController.updatePaymentMethod,
);
router.patch(
  "/:id/confirm-cash",
  isAuth,
  bookingController.confirmCashReceived,
);
router.patch("/:id/complete", isAuth, bookingController.completeBooking);

module.exports = router;
