const router = require("express").Router();
const isAuth = require("../middlewares/isAuth");
const invoiceController = require("../controllers/invoice.controller");

router.get(
  "/bookings/:id/pdf",
  isAuth,
  invoiceController.downloadBookingInvoicePdf,
);

module.exports = router;
