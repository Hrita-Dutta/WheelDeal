const router = require("express").Router();
const authRoute = require("./auth.route.js");

router.use("/auth", authRoute);

module.exports = router;
