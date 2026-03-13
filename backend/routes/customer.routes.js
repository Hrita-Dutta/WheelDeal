const router = require("express").Router();
const isAuth = require("../middlewares/isAuth");
const customerController = require("../controllers/customer.controller");

// Profile
router.get("/profile", isAuth, customerController.getCustomerProfile);
router.put("/profile", isAuth, customerController.updateCustomerProfile);

// Settings / Password
router.put(
  "/change-password",
  isAuth,
  customerController.changeCustomerPassword,
);

module.exports = router;
