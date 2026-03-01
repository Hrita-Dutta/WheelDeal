const router = require("express").Router();
const vehicleController = require("../controllers/vehicle.controller");

// Public: list + detail
router.get("/", vehicleController.getAllVehicles);
router.get("/:id", vehicleController.getVehicleByIdPublic);

module.exports = router;
