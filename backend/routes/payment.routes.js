const router = require("express").Router();
const paymentController = require("../controllers/payment.controller.js");
const isAuth = require("../middlewares/isAuth");

router.post(
  "/khalti/initiate",
  isAuth,
  paymentController.initiateKhaltiPaymentForBooking,
);
router.post(
  "/khalti/verify",
  isAuth,
  paymentController.verifyKhaltiPaymentForBooking,
);
router.post(
  "/booking/cash",
  isAuth,
  paymentController.setCashOnPickupForBooking,
);

module.exports = router;
