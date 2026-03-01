const router = require("express").Router();
const authRoute = require("./auth.routes.js");
const ownerRoute = require("./owner.routes.js");

router.use("/auth", authRoute);
router.use("/owner", ownerRoute);

module.exports = router;
