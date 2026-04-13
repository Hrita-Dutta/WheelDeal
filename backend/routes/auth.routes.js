const router = require("express").Router();

const authController = require("../controllers/auth.controller.js");
const { registerValidation } = require("../middlewares/register.validation.js");
const validate = require("../middlewares/validate.middleware.js");

router.post("/register", registerValidation, validate, authController.register);

router.post("/login", authController.login);

router.post("/forgot-password", authController.forgotPassword);

router.post("/reset-password/:token", authController.resetPassword);

module.exports = router;
