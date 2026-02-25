const router = require("express").Router();
const authRoute = require("./auth.route.js");
const ownerRoute = require("./owner.route.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);

module.exports = router;
