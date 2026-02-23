const router = require("express").Router();

const authController = require("../controllers/auth.controller.js");
const isAuth = require("../middlewares/isAuth.js");
const { registerValidation } = require("../middlewares/register.validation.js");
const validate = require("../middlewares/validate.middleware.js");

router.post("/register", registerValidation, validate, authController.register);

router.post("/login", authController.login);

// router.get("/profile", isAuth, userController.getProfile);

module.exports = router;
